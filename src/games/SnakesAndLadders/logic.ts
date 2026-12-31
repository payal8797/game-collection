import { dieAt } from '../random';
import type { GroupEngine } from '../useGroupGame';

export const LAST = 100;
export const ROLL = 0;

/** Where each ladder leads, from bottom to top. */
export const LADDERS: Record<number, number> = { 4: 25, 9: 31, 20: 38, 28: 84, 40: 59, 51: 67, 63: 81, 71: 91 };
/** Where each snake leads, from head to tail. */
export const SNAKES: Record<number, number> = { 17: 7, 54: 34, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 79 };

export interface SnakesState {
  seed: number;
  /** Square of each player. Everyone starts on 1. */
  positions: number[];
  turn: number;
  rolls: number;
  last: { player: number; roll: number; from: number; landed: number; to: number } | null;
  winner: number | null;
}

const roll = (state: SnakesState, move: number): SnakesState | null => {
  if (move !== ROLL || state.winner !== null) return null;
  const { seed, positions, turn, rolls } = state;
  const value = dieAt(seed, rolls);
  const from = positions[turn];
  // You need the exact number to finish.
  const landed = from + value > LAST ? from : from + value;
  const to = landed === from ? from : (LADDERS[landed] ?? SNAKES[landed] ?? landed);
  return {
    seed,
    positions: positions.map((position, player) => (player === turn ? to : position)),
    turn: value === 6 ? turn : (turn + 1) % positions.length,
    rolls: rolls + 1,
    last: { player: turn, roll: value, from, landed, to },
    winner: to === LAST ? turn : null,
  };
};

export const engine: GroupEngine<SnakesState> = {
  start: ({ players, first }, seed) => ({ seed, positions: players.map(() => 1), turn: first, rolls: 0, last: null, winner: null }),
  turn: ({ turn, winner }) => (winner === null ? turn : null),
  play: roll,
  chooseMove: () => ROLL,
};

/** Column and row of a square, counted from the bottom left. Rows run in alternating directions. */
export const placeOf = (square: number) => {
  const row = Math.floor((square - 1) / 10);
  const along = (square - 1) % 10;
  return { col: row % 2 === 0 ? along : 9 - along, row };
};
