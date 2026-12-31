import { describe, expect, test, vi } from 'vitest';
import { DECK, rankOf, suitOf } from './cards';
import { chooseMove as chooseCard } from './CrazyEights/bot';
import { engine as eights } from './CrazyEights/engine';
import { canPlay, DRAW, eightMove, handPoints, newGame as dealEights, PASS, type EightsState } from './CrazyEights/logic';
import { DRAW_MS, hintFor, packStroke, playEvents, simplify, unpackStroke, type Rules } from './DrawAndGuess/logic';
import { WORDS } from './DrawAndGuess/words';
import { chooseMove as chooseLudo } from './Ludo/bot';
import { engine as ludo } from './Ludo/engine';
import { cellOf, TRACK_CELLS } from './Ludo/layout';
import { capturesAt, HOME, movablePieces, play as playLudo, ROLL, target, trackSquare, YARD, type LudoState } from './Ludo/logic';
import { pickRandom } from './players';
import { dieAt, seedFrom, shuffleWith } from './random';
import { engine as snakes, LADDERS, SNAKES, type SnakesState } from './SnakesAndLadders/logic';
import { canFinish, deal, drawCards, finishStep, isWon, moveCards, type SolitaireState } from './Solitaire/logic';
import { botTime, matching, placesOf, plain, textFor, wordAt, wordsPerMinute } from './TypingRace/logic';
import { TEXTS } from './TypingRace/texts';
import type { Difficulty, GroupSetup, GroupTurn, TableEvent } from './types';
import { replayGroup, type GroupEngine } from './useGroupGame';

const setupFor = (count: number, options: Record<string, string> = {}): GroupSetup => ({
  mode: 'online',
  players: Array.from({ length: count }, (_, i) => `P${i}`),
  first: 0,
  difficulty: 'Medium',
  options,
});

describe('luck', () => {
  test('dice are fair, and the same for the same seed', () => {
    const counts = Array(7).fill(0);
    for (let seed = 0; seed < 60; seed++) for (let i = 0; i < 1000; i++) counts[dieAt(seedFrom(`room-${seed}`), i)]++;
    expect(counts[0]).toBe(0);
    for (const count of counts.slice(1)) expect(Math.abs(count - 10_000)).toBeLessThan(500);
    expect(dieAt(5, 9)).toBe(dieAt(5, 9));
  });

  test('a six follows a six as often as it should', () => {
    let sixes = 0;
    let pairs = 0;
    for (let i = 0; i < 60_000; i++) {
      if (dieAt(1234, i) !== 6) continue;
      sixes++;
      if (dieAt(1234, i + 1) === 6) pairs++;
    }
    expect(pairs / sixes).toBeGreaterThan(0.14);
    expect(pairs / sixes).toBeLessThan(0.195);
  });

  test('shuffling keeps every card and reaches every place', () => {
    const firsts = new Set<number>();
    for (let seed = 0; seed < 1000; seed++) {
      const deck = shuffleWith(DECK, seed);
      firsts.add(deck[0]);
      if (seed < 20) expect([...deck].sort((a, b) => a - b)).toEqual(DECK);
    }
    expect(firsts.size).toBe(52);
  });
});

// Plays games to the end, checks that they finish, and that a replay gives the same result.
const playOut = <State>(engine: GroupEngine<State>, setup: GroupSetup, seed: number, levels: Difficulty[], check?: (state: State) => void) => {
  const turns: GroupTurn[] = [];
  let state = engine.start(setup, seed);
  for (let turn = engine.turn(state); turn !== null; turn = engine.turn(state)) {
    const move = engine.chooseMove(state, levels[turn]);
    const next = engine.play(state, move);
    if (!next) throw new Error(`Move ${move} was turned down`);
    turns.push({ player: turn, move });
    state = next;
    check?.(state);
    if (turns.length >= 9999) throw new Error('Never ends');
  }
  expect(replayGroup(engine, setup, seed, turns)).toEqual(state);
  return { state, turns: turns.length };
};

const everyEngine: [string, GroupEngine<unknown>][] = [
  ['Ludo', ludo as GroupEngine<unknown>],
  ['Snakes and Ladders', snakes as GroupEngine<unknown>],
  ['Crazy Eights', eights as GroupEngine<unknown>],
];

test.each(everyEngine)('%s always finishes with any number of players', { timeout: 30_000 }, (_, engine) => {
  for (const count of [2, 3, 4]) {
    for (let seed = 0; seed < 25; seed++) playOut(engine, setupFor(count), seed, Array(count).fill(seed % 2 ? 'Easy' : 'Hard'));
  }
});

test.each(everyEngine)('%s rejects impossible moves', (_, engine) => {
  for (const move of [-1, 0.5, 777, NaN]) expect(engine.play(engine.start(setupFor(3), 7), move)).toBeNull();
});

test('turns out of order are skipped', () => {
  const setup = setupFor(3);
  const once = replayGroup(snakes, setup, 3, [{ player: 0, move: 0 }]);
  expect(replayGroup(snakes, setup, 3, [{ player: 2, move: 0 }, { player: 0, move: 0 }, { player: once.turn === 0 ? 1 : 0, move: 0 }])).toEqual(once);
});

const winsFor = <State>(engine: GroupEngine<State>, winnerOf: (state: State) => number, a: Difficulty, b: Difficulty, games: number, options = {}) => {
  let wins = 0;
  for (let seed = 0; seed < games; seed++) {
    const first = seed % 2;
    const levels = first === 0 ? [a, b] : [b, a];
    const { state } = playOut(engine, setupFor(2, options), seed, levels);
    if (winnerOf(state) === first) wins++;
  }
  return wins / games;
};

describe('Ludo', () => {
  const start = (changes: Partial<LudoState>): LudoState => ({ ...ludo.start(setupFor(2), 1), ...changes });

  test('the path has 52 different squares, each next to the last', () => {
    expect(new Set(TRACK_CELLS.map(String)).size).toBe(52);
    TRACK_CELLS.forEach(([x, y], i) => {
      const [nx, ny] = TRACK_CELLS[(i + 1) % 52];
      expect(Math.max(Math.abs(nx - x), Math.abs(ny - y))).toBe(1);
    });
  });

  test('every corner walks an unbroken path from start to home', () => {
    for (let corner = 0; corner < 4; corner++) {
      for (let steps = 0; steps < HOME; steps++) {
        const [x, y] = cellOf(corner, 0, steps);
        const [nx, ny] = cellOf(corner, 0, steps + 1);
        expect(Math.max(Math.abs(nx - x), Math.abs(ny - y))).toBe(1);
      }
    }
  });

  test('a piece needs a six to leave and the exact number to get home', () => {
    expect(target(YARD, 5)).toBeNull();
    expect(target(YARD, 6)).toBe(0);
    expect(target(53, 3)).toBe(HOME);
    expect(target(53, 4)).toBeNull();
    expect(target(HOME, 1)).toBeNull();
  });

  test('landing on an enemy sends it back and gives another roll, except on a star', () => {
    // Player 2 sits in corner 2, so 30 steps for player 1 is 4 steps for them.
    const state = start({ pieces: [[27, 5, YARD, YARD], [4, YARD, YARD, YARD]], roll: 3 });
    expect(trackSquare(2, 4)).toBe(trackSquare(0, 30));
    const next = playLudo(state, 0)!;
    expect(next.pieces).toEqual([[30, 5, YARD, YARD], [YARD, YARD, YARD, YARD]]);
    expect(next.turn).toBe(0);
    expect(capturesAt(start({ pieces: [[YARD], [8]] }), 34)).toEqual([]);
  });

  test('only offers a choice when there is one', () => {
    let choices = 0;
    playOut(ludo, setupFor(4), 11, Array(4).fill('Hard'), (state) => {
      if (state.roll === null) return;
      choices++;
      const spots = new Set(movablePieces(state).map((piece) => state.pieces[state.turn][piece]));
      expect(spots.size).toBeGreaterThan(1);
      expect(state.pieces.flat().every((steps) => steps >= YARD && steps <= HOME)).toBe(true);
    });
    expect(choices).toBeGreaterThan(10);
    expect(playLudo(start({ roll: 3, pieces: [[1, 9, YARD, YARD], [YARD]] }), 2)).toBeNull();
    expect(playLudo(start({ roll: 3, pieces: [[1, 9, YARD, YARD], [YARD]] }), ROLL)).toBeNull();
  });

  test('harder bots win more', () => {
    const rate = (a: Difficulty, b: Difficulty) => winsFor(ludo, (state) => state.winner!, a, b, 600);
    expect(rate('Medium', 'Easy')).toBeGreaterThan(0.53);
    expect(rate('Hard', 'Medium')).toBeGreaterThan(0.53);
    expect(chooseLudo(ludo.start(setupFor(2), 1), 'Hard')).toBe(ROLL);
  });
});

describe('Snakes and Ladders', () => {
  test('ladders go up, snakes go down, and none lead into another', () => {
    for (const [from, to] of Object.entries(LADDERS)) expect(to).toBeGreaterThan(Number(from));
    for (const [from, to] of Object.entries(SNAKES)) expect(to).toBeLessThan(Number(from));
    const starts = [...Object.keys(LADDERS), ...Object.keys(SNAKES)].map(Number);
    expect(new Set(starts).size).toBe(starts.length);
    for (const to of [...Object.values(LADDERS), ...Object.values(SNAKES)]) expect(starts).not.toContain(to);
  });

  test('you need the exact number to finish', () => {
    const at = (square: number): SnakesState => ({ ...snakes.start(setupFor(2), 1), positions: [square, 1] });
    const value = dieAt(1, 0);
    expect(snakes.play(at(100 - value), 0)!.winner).toBe(0);
    expect(value).toBeGreaterThan(1);
    expect(snakes.play(at(100 - value + 1), 0)!.positions[0]).toBe(100 - value + 1);
  });
});

describe('Crazy Eights', () => {
  test('every card is always somewhere, exactly once', () => {
    for (let seed = 0; seed < 20; seed++) {
      playOut(eights, setupFor(4), seed, Array(4).fill('Medium'), ({ hands, stock, pile }: EightsState) =>
        expect([...hands.flat(), ...stock, ...pile].sort((a, b) => a - b)).toEqual(DECK),
      );
    }
  });

  test('cards must match the suit or number, and eights choose the suit', () => {
    const state: EightsState = { ...dealEights(setupFor(2), 1), hands: [[1, 14, 28, 7], [3, 4]], pile: [5], suit: 0 };
    expect(canPlay(state, 1)).toBe(true);
    expect(canPlay(state, 14)).toBe(false);
    expect(eights.play(state, 14)).toBeNull();
    expect(eights.play(state, 7)).toBeNull(); // An eight has to name a suit.
    const wild = eights.play(state, eightMove(7, 2))!;
    expect(wild.suit).toBe(2);
    expect(wild.pile.at(-1)).toBe(7);
    // Only clubs follow now, not other cards that match the old suit.
    expect(canPlay(wild, 3)).toBe(false);
    expect(canPlay(wild, 26 + 3)).toBe(true);
  });

  test('you can only pass after drawing, and draw only once', () => {
    const state: EightsState = { ...dealEights(setupFor(2), 1), hands: [[1, 14], [3, 4]], pile: [5], suit: 0 };
    expect(eights.play(state, PASS)).toBeNull();
    const drawn = eights.play(state, DRAW)!;
    expect(drawn.turn).toBe(0);
    expect(eights.play(drawn, DRAW)).toBeNull();
    expect(eights.play(drawn, PASS)!.turn).toBe(1);
  });

  test('a blocked game goes to the lowest hand', () => {
    let state: EightsState = { ...dealEights(setupFor(2), 1), hands: [[14, 25], [15]], pile: [5], stock: [], suit: 0 };
    state = eights.play(state, PASS)!;
    state = eights.play(state, PASS)!;
    expect(state.winners).toEqual([1]);
    expect(handPoints([7, 12, 0])).toBe(61);
  });

  test('harder bots win more, and never peek', { timeout: 60_000 }, () => {
    const rate = (a: Difficulty, b: Difficulty) => winsFor(eights, (state) => state.winners![0], a, b, 1500);
    expect(rate('Medium', 'Easy')).toBeGreaterThan(0.53);
    // Luck matters a lot here, so Hard against Medium would take thousands of slow games to show.
    expect(winsFor(eights, (state) => state.winners![0], 'Hard', 'Easy', 200)).toBeGreaterThan(0.52);

    // With the same luck, swapping the cards it can't see must not change its choice.
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    vi.spyOn(crypto, 'getRandomValues').mockImplementation((array) => array);
    const state = dealEights(setupFor(2), 4);
    const other = { ...state, hands: [state.hands[0], state.stock.slice(0, 7)], stock: [...state.hands[1], ...state.stock.slice(7)] };
    expect(chooseCard(state, 'Hard')).toBe(chooseCard(other, 'Hard'));
    vi.restoreAllMocks();
  });
});

describe('Solitaire', () => {
  const cardsIn = ({ stock, waste, foundations, piles }: SolitaireState) =>
    [...stock, ...waste, ...foundations.flat(), ...piles.flatMap(({ down, up }) => [...down, ...up])].sort((a, b) => a - b);

  test('deals seven piles and keeps every card through random play', () => {
    for (let seed = 0; seed < 20; seed++) {
      let state = deal(seed);
      expect(state.piles.map(({ down, up }) => down.length + up.length)).toEqual([1, 2, 3, 4, 5, 6, 7]);
      expect(state.stock).toHaveLength(24);
      for (let i = 0; i < 400; i++) {
        const index = pickRandom([0, 1, 2, 3, 4, 5, 6]);
        const at = pickRandom([0, 1, 2]);
        const source = pickRandom([{ area: 'waste' as const }, { area: 'pile' as const, index, at }, { area: 'foundation' as const, index: at }]);
        const to = pickRandom([{ area: 'foundation' as const }, { area: 'pile' as const, index: pickRandom([0, 1, 2, 3, 4, 5, 6]) }]);
        state = moveCards(state, source, to) ?? (i % 3 ? state : drawCards(state, 3)!);
        expect(state.piles.every(({ down, up }) => up.length > 0 || down.length === 0)).toBe(true);
      }
      expect(cardsIn(state)).toEqual(DECK);
    }
  });

  test('piles go down in alternating colors, and only kings fill gaps', () => {
    const state: SolitaireState = {
      stock: [],
      waste: [12],
      foundations: [[], [], [], []],
      piles: [{ down: [40], up: [6] }, { down: [], up: [13 + 5] }, { down: [], up: [26 + 5] }, { down: [], up: [] }, ...Array(3).fill({ down: [], up: [] })],
    };
    const from = (index: number) => ({ area: 'pile' as const, index, at: 0 });
    expect(moveCards(state, from(1), { area: 'pile', index: 0 })!.piles[0].up).toEqual([6, 18]);
    expect(moveCards(state, from(2), { area: 'pile', index: 0 })).toBeNull();
    expect(moveCards(state, from(0), { area: 'pile', index: 3 })).toBeNull();
    expect(moveCards(state, { area: 'waste' }, { area: 'pile', index: 3 })!.piles[3].up).toEqual([12]);
    expect(moveCards(state, from(0), { area: 'pile', index: 0 })).toBeNull();
    expect(moveCards(state, from(0), { area: 'foundation' })).toBeNull();
  });

  test('going through the stock three at a time keeps the order', () => {
    let state = deal(1);
    const before = state.stock;
    for (let i = 0; i < 8; i++) state = drawCards(state, 3)!;
    expect(state.stock).toHaveLength(0);
    expect(drawCards(state, 3)!.stock).toEqual(before);
  });

  test('finishing puts everything away', () => {
    const run = (start: number) => Array.from({ length: 13 }, (_, i) => 12 - i).map((rank, i) => rank + 13 * ((i + start) % 2 ? 1 : 0));
    const run2 = (start: number) => run(start).map((card) => card + 26);
    let state: SolitaireState = {
      stock: [],
      waste: [],
      foundations: [[], [], [], []],
      piles: [run(0), run(1), run2(0), run2(1), [], [], []].map((up) => ({ down: [], up })),
    };
    expect(canFinish(state)).toBe(true);
    for (let i = 0; i < 52; i++) state = finishStep(state)!;
    expect(isWon(state)).toBe(true);
    expect(state.foundations.every((done, suit) => done.every((card, rank) => suitOf(card) === suit && rankOf(card) === rank))).toBe(true);
  });
});

describe('Typing Race', () => {
  test('texts can be typed on any keyboard', () => {
    for (const text of TEXTS) expect(text).toMatch(/^[A-Za-z,.]+( [A-Za-z,.]+)*$/);
    expect(new Set(TEXTS).size).toBe(TEXTS.length);
    expect(TEXTS).toContain(textFor(seedFrom('ABCDE-0-1')));
  });

  test('moves through the text word by word', () => {
    const text = 'One two three.';
    expect(wordAt(text, 0)).toEqual({ start: 0, word: 'One', last: false });
    expect(wordAt(text, 4)).toEqual({ start: 4, word: 'two', last: false });
    expect(wordAt(text, 6).word).toBe('two');
    expect(wordAt(text, 8)).toEqual({ start: 8, word: 'three.', last: true });
    expect(matching('three', 'thx')).toBe(2);
    expect(plain('don’t')).toBe("don't");
  });

  test('speed and places', () => {
    expect(wordsPerMinute(250, 60_000)).toBe(50);
    expect(wordsPerMinute(10, 0)).toBe(0);
    expect(placesOf([{ typed: 5, finished: null }, { typed: 9, finished: 20 }, { typed: 9, finished: 10 }, { typed: 7, finished: null }])).toEqual([4, 2, 1, 3]);
    expect(botTime(130, 'Hard', 1, 1)).toBeLessThan(botTime(130, 'Easy', 1, 1));
  });
});

describe('Draw and Guess', () => {
  const rules: Rules = { players: 3, first: 0, rounds: 1, seed: 5, firstGuessEnds: false };
  const choices = playEvents(rules, [], 0).choices;
  const event = (player: number, at: number, kind: string, text = ''): TableEvent => ({ player, at, kind, text });
  const pick = event(0, 1000, 'pick', choices[0]);

  test('words are unique, and a game never offers the same one twice', () => {
    expect(new Set(WORDS).size).toBe(WORDS.length);
    expect(WORDS.length).toBeGreaterThanOrEqual(3 * 3 * 7);
    for (const word of WORDS) expect(word).toMatch(/^[a-z]+( [a-z]+)*$/);
  });

  test('points go to the fastest, and the turn ends once everyone has it', () => {
    const word = choices[0];
    let state = playEvents(rules, [pick, event(2, 2000, 'guess', 'nope'), event(2, 3000, 'guess', ` ${word.toUpperCase()} `)], 4000);
    expect(state.messages).toEqual([{ player: 2, text: 'nope' }, { player: 2, text: null }]);
    expect(state.drawer).toBe(0);
    state = playEvents(rules, [pick, event(2, 3000, 'guess', word), event(1, 4000, 'guess', word)], 5000);
    expect(state.scores).toEqual([2, 2, 3]);
    expect(state.drawer).toBe(1);
    expect(state.previous).toEqual({ word, guessed: [2, 1], drawer: 0 });
  });

  test('time running out ends the turn, and late guesses don’t count', () => {
    const late = event(1, 1000 + DRAW_MS + 5, 'guess', choices[0]);
    expect(playEvents(rules, [pick], 1000 + DRAW_MS - 1).drawer).toBe(0);
    expect(playEvents(rules, [pick], 1000 + DRAW_MS).drawer).toBe(1);
    expect(playEvents(rules, [pick, late], 1000 + DRAW_MS + 10).scores).toEqual([0, 0, 0]);
  });

  test('ignores cheating', () => {
    expect(playEvents(rules, [event(1, 1, 'pick', choices[0])], 2).word).toBeNull();
    expect(playEvents(rules, [event(0, 1, 'pick', 'made up')], 2).word).toBeNull();
    const state = playEvents(rules, [pick, event(0, 2000, 'guess', choices[0]), event(1, 2000, 'draw', '0;1,1'), event(1, 2000, 'stop', '0')], 3000);
    expect(state).toMatchObject({ drawer: 0, guessed: [], strokes: [] });
    // A second person skipping the same player must not skip the next one too.
    expect(playEvents(rules, [event(1, 1, 'stop', '0'), event(2, 2, 'stop', '0')], 3).drawer).toBe(1);
  });

  test('ends after everyone has drawn', () => {
    const state = playEvents(rules, [event(0, 1, 'stop', '0'), event(1, 2, 'stop', '1'), event(2, 3, 'stop', '2')], 4);
    expect(state.drawer).toBeNull();
  });

  test('hints, spelling and strokes', () => {
    expect(hintFor('hot dog', DRAW_MS).join('')).toBe('___ ___');
    expect(hintFor('hot dog', 1000).join('')).toBe('h__ ___');
    expect(simplify('Hot-Dog!')).toBe('hotdog');
    const stroke = { ink: 3, points: [[1, 2], [30, 40]] as [number, number][] };
    expect(unpackStroke(packStroke(stroke))).toEqual(stroke);
    for (const bad of ['', '9;1,1', '1;', '1;a,b', '1;1,1 x', '<b>']) expect(unpackStroke(bad)).toBeNull();
    const longest = packStroke({ ink: 7, points: Array.from({ length: 121 }, () => [-9999, -9999]) });
    expect(longest.length).toBeLessThanOrEqual(1500);
  });
});
