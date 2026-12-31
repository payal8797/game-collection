import { DECK, rankOf, suitOf } from '../cards';
import { shuffleWith } from '../random';
import type { GroupSetup } from '../types';

const EIGHT = 7;
/** Moves 0 to 51 play a card. An eight also says which suit comes next, so it gets a number of its own. */
export const DRAW = 200;
export const PASS = 201;
export const isEight = (card: number) => rankOf(card) === EIGHT;
export const eightMove = (card: number, suit: number) => 100 + suitOf(card) * 4 + suit;

export interface EightsState {
  seed: number;
  hands: number[][];
  stock: number[];
  /** The last card is on top. */
  pile: number[];
  /** The suit to follow. An eight can change it. */
  suit: number;
  turn: number;
  /** Whether this player has already drawn and must now play that card or pass. */
  drawn: boolean;
  passes: number;
  /** Suits each player has shown they don't have, by drawing and still not playing. Everyone can see this. */
  missing: number[][];
  shuffles: number;
  last: { player: number; action: 'played' | 'drew' | 'passed' } | null;
  /** Usually one player. More if the game is blocked and the lowest hands tie. */
  winners: number[] | null;
}

export const newGame = ({ players, first }: GroupSetup, seed: number): EightsState => {
  const deck = shuffleWith(DECK, seed);
  const size = players.length === 2 ? 7 : 5;
  const hands = players.map((_, i) => deck.slice(i * size, (i + 1) * size));
  const rest = deck.slice(players.length * size);
  // The first card can't be an eight.
  const start = rest.find((card) => !isEight(card))!;
  return {
    seed,
    hands,
    stock: rest.filter((card) => card !== start),
    pile: [start],
    suit: suitOf(start),
    turn: first,
    drawn: false,
    passes: 0,
    missing: players.map(() => []),
    shuffles: 0,
    last: null,
    winners: null,
  };
};

export const canPlay = ({ pile, suit }: EightsState, card: number) =>
  isEight(card) || suitOf(card) === suit || (rankOf(card) === rankOf(pile.at(-1)!) && !isEight(pile.at(-1)!));

/** Points left in a hand: eights 50, pictures 10, the rest their number. */
export const handPoints = (hand: number[]) =>
  hand.reduce((sum, card) => sum + (isEight(card) ? 50 : Math.min(rankOf(card) + 1, 10)), 0);

/** Whether there's anything left to draw, counting used cards that can be shuffled again. */
export const canDraw = ({ stock, pile }: EightsState) => stock.length > 0 || pile.length > 1;

const endTurn = (state: EightsState): EightsState => ({ ...state, turn: (state.turn + 1) % state.hands.length, drawn: false });

/** Ends a turn in which the player couldn't, or wouldn't, follow. */
const endWithoutPlaying = (state: EightsState): EightsState =>
  endTurn({
    ...state,
    missing: state.missing.map((suits, player) => (player === state.turn && !suits.includes(state.suit) ? [...suits, state.suit] : suits)),
  });

const pass = (state: EightsState): EightsState => {
  const passes = state.passes + 1;
  const next: EightsState = { ...endWithoutPlaying(state), passes, last: { player: state.turn, action: 'passed' } };
  // Nobody can play or draw, so the lowest hand wins.
  if (passes < state.hands.length || canDraw(state)) return next;
  const points = state.hands.map(handPoints);
  const lowest = Math.min(...points);
  return { ...next, winners: points.flatMap((value, player) => (value === lowest ? [player] : [])) };
};

const draw = (state: EightsState): EightsState => {
  let { stock, pile, shuffles } = state;
  if (stock.length === 0) {
    shuffles++;
    stock = shuffleWith(pile.slice(0, -1), state.seed + shuffles);
    pile = pile.slice(-1);
  }
  const card = stock[0];
  const next: EightsState = {
    ...state,
    stock: stock.slice(1),
    pile,
    shuffles,
    hands: state.hands.map((hand, player) => (player === state.turn ? [...hand, card] : hand)),
    drawn: true,
    passes: 0,
    last: { player: state.turn, action: 'drew' },
  };
  return state.hands[state.turn].concat(card).some((held) => canPlay(next, held)) ? next : endWithoutPlaying(next);
};

export const play = (state: EightsState, move: number): EightsState | null => {
  if (state.winners) return null;
  if (move === DRAW) return !state.drawn && canDraw(state) ? draw(state) : null;
  if (move === PASS) return state.drawn || !canDraw(state) ? pass(state) : null;

  const wild = move >= 100;
  const card = wild ? Math.floor((move - 100) / 4) * 13 + EIGHT : move;
  const hand = state.hands[state.turn];
  if (!hand.includes(card) || isEight(card) !== wild || !canPlay(state, card)) return null;
  const left = hand.filter((held) => held !== card);
  return {
    ...endTurn(state),
    hands: state.hands.map((other, player) => (player === state.turn ? left : other)),
    pile: [...state.pile, card],
    suit: wild ? (move - 100) % 4 : suitOf(card),
    passes: 0,
    missing: state.missing.map((suits, player) => (player === state.turn && !wild ? suits.filter((suit) => suit !== suitOf(card)) : suits)),
    last: { player: state.turn, action: 'played' },
    winners: left.length === 0 ? [state.turn] : null,
  };
};
