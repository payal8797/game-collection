import { describe, expect, test } from 'vitest';
import { engine as checkers } from './Checkers/engine';
import { applyMove, legalMoves } from './Checkers/logic';
import { engine as chess } from './Chess/engine';
import { engine as mancala } from './Mancala/engine';
import { newGame, sow } from './Mancala/logic';
import { engine as throws, newPick, nextMessage, seal, winnerOf, type Choice, type ThrowState } from './RockPaperScissors/logic';
import { chooseShot } from './SeaBattle/bot';
import { createEngine } from './SeaBattle/engine';
import { addShot, allSunk, canPlace, randomFleet, resolveShot, SHIP_LENGTHS, type Shots } from './SeaBattle/logic';
import type { Difficulty, Player, Setup } from './types';
import { engine as ultimate } from './UltimateTicTacToe/engine';
import type { Engine } from './useTurnGame';

const setup: Setup = { mode: 'bot', players: ['A', 'B'], first: 0, difficulty: 'Easy', options: { target: '3 wins' } };

const cast = (engine: unknown) => engine as Engine<unknown>;
test.each<[string, Engine<unknown>]>([
  ['Chess', cast(chess)],
  ['Checkers', cast(checkers)],
  ['Mancala', cast(mancala)],
  ['Ultimate Tic Tac Toe', cast(ultimate)],
])('%s: random games always finish, and impossible moves are rejected', (_, engine) => {
  for (let game = 0; game < 5; game++) {
    let state = engine.start({ ...setup, first: (game % 2) as Player });
    let turns = 0;
    for (const move of [-1, 0.5, 999, NaN]) expect(engine.play(state, move)).toBeNull();
    while (engine.turn(state) !== null) {
      state = engine.play(state, engine.chooseMove(state, 'Easy'));
      expect(state).not.toBeNull();
      // Online games keep at most 1,000 turns.
      expect(++turns).toBeLessThan(1000);
    }
  }
});

describe('Checkers', () => {
  const board = (pieces: Record<number, number>) => Array.from({ length: 64 }, (_, i) => pieces[i] ?? 0);

  test('captures are forced, and continue as far as they can', () => {
    const start = board({ 42: 1, 33: -1, 17: -1, 62: 1 });
    expect(legalMoves(start, 0)).toEqual([{ path: [42, 24, 10], captured: [33, 17] }]);
    expect(applyMove(start, legalMoves(start, 0)[0]).filter(Boolean)).toEqual([1, 1]);
  });

  test('a man becomes a king on the last row, and stops there', () => {
    const start = board({ 17: 1, 10: -1, 12: -1 });
    const [move] = legalMoves(start, 0);
    expect(move.path).toEqual([17, 3]);
    expect(applyMove(start, move)[3]).toBe(2);
  });
});

describe('Mancala', () => {
  test('ending in your store gives another turn', () => {
    expect(sow(newGame(0), 2)).toMatchObject({ turn: 0, event: 'again' });
    expect(sow(newGame(1), 2)).toMatchObject({ turn: 1, event: 'again' });
  });

  test('ending in your own empty pit captures the seeds opposite', () => {
    const seeds = [1, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 5, 1, 0];
    const next = sow({ ...newGame(0), seeds }, 0)!;
    expect(next.event).toBe('capture');
    expect(next.seeds[6]).toBe(6);
  });

  test('no seeds are ever lost, and the other store is skipped', () => {
    const seeds = [0, 0, 0, 0, 0, 13, 0, 1, 0, 0, 0, 0, 0, 0];
    const next = sow({ ...newGame(0), seeds }, 5)!;
    expect(next.seeds[13]).toBe(0);
    expect(next.seeds.reduce((a, b) => a + b)).toBe(14);
  });
});

describe('Sea Battle', () => {
  test('random fleets follow the placement rules', () => {
    for (let i = 0; i < 200; i++) {
      const fleet = randomFleet();
      expect(fleet.map((ship) => ship.length)).toEqual(SHIP_LENGTHS);
      fleet.forEach((ship, index) => expect(canPlace(ship, fleet.filter((_, other) => other !== index))).toBe(true));
    }
  });

  const shotsNeeded = (level: Difficulty) => {
    const fleet = randomFleet();
    let shots: Shots = {};
    let count = 0;
    while (!allSunk(shots)) {
      const cell = chooseShot(shots, level);
      expect(shots[cell]).toBeUndefined();
      shots = addShot(shots, cell, resolveShot(fleet, shots, cell));
      count++;
    }
    return count;
  };

  test('better bots need fewer shots', () => {
    const average = (level: Difficulty) => Array.from({ length: 60 }, () => shotsNeeded(level)).reduce((a, b) => a + b) / 60;
    const [easy, medium, hard] = [average('Easy'), average('Medium'), average('Hard')];
    expect(medium).toBeLessThan(easy - 10);
    expect(hard).toBeLessThan(medium - 10);
  });

  test('the shared state never says where unhit ships are', () => {
    const engine = createEngine(randomFleet());
    let state = engine.start(setup);
    for (const move of [0, 0, 55]) state = engine.play(state, move)!;
    state = engine.play(state, engine.chooseMove(state, 'Easy'))!;
    expect(Object.keys(state.shots[0])).toEqual(['55']);
    expect(Object.keys(state).sort()).toEqual(['first', 'pending', 'phase', 'shots', 'turn']);
  });
});

describe('Rock Paper Scissors', () => {
  test('knows what beats what', () => {
    expect([[0, 2], [1, 0], [2, 1]].map((pair) => winnerOf(pair as [Choice, Choice]))).toEqual([0, 0, 0]);
    expect(winnerOf([0, 1])).toBe(1);
    expect(winnerOf([2, 2])).toBeNull();
  });

  const playRound = (state: ThrowState, a: Choice, b: Choice) => {
    const picks = [newPick(a), newPick(b)];
    for (let i = 0; i < 6; i++) {
      const seat = throws.turn(state)!;
      state = throws.play(state, nextMessage(state, seat, picks[seat])!)!;
    }
    return state;
  };

  test('a round plays out and scores', () => {
    let state = playRound(throws.start(setup), 1, 0);
    expect(state).toMatchObject({ scores: [1, 0], throws: [{ choices: [1, 0], winner: 0 }] });
    state = playRound(playRound(state, 1, 1), 0, 1);
    expect(state.scores).toEqual([1, 1]);
  });

  test('changing a pick after sealing it loses the round', () => {
    const pick = newPick(0);
    let state = throws.start(setup);
    for (const move of [...seal(pick, 0), 1, 2, ...pick.salt]) state = throws.play(state, move)!;
    expect(state.throws[0].winner).toBe(1);
  });
});
