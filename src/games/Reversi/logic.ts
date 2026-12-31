import type { Player } from '../types';

export const SIZE = 8;

export type Discs = (Player | null)[];

export interface ReversiState {
  discs: Discs;
  turn: Player;
  /** True when the other player had no move and was skipped. */
  skipped: boolean;
  over: boolean;
}

export const opponent = (player: Player): Player => (player === 0 ? 1 : 0);

export const newGame = (first: Player): ReversiState => {
  const discs: Discs = Array(SIZE * SIZE).fill(null);
  discs[27] = discs[36] = 1;
  discs[28] = discs[35] = 0;
  return { discs, turn: first, skipped: false, over: false };
};

const STEPS = [-1, 0, 1].flatMap((row) => [-1, 0, 1].map((col) => [row, col])).filter(([row, col]) => row || col);

/** The discs that would turn over. A move is legal only if there is at least one. */
export const flips = (discs: Discs, index: number, player: Player): number[] => {
  if (discs[index] !== null) return [];
  const turned: number[] = [];
  for (const [rowStep, colStep] of STEPS) {
    const run: number[] = [];
    let row = (index >> 3) + rowStep;
    let col = (index & 7) + colStep;
    while (row >= 0 && row < SIZE && col >= 0 && col < SIZE) {
      const disc = discs[row * SIZE + col];
      if (disc === null) break;
      if (disc === player) {
        turned.push(...run);
        break;
      }
      run.push(row * SIZE + col);
      row += rowStep;
      col += colStep;
    }
  }
  return turned;
};

export const legalMoves = (discs: Discs, player: Player) =>
  discs.flatMap((disc, index) => (disc === null && flips(discs, index, player).length ? [index] : []));

export const placeDisc = (discs: Discs, index: number, player: Player): Discs => {
  const next = [...discs];
  next[index] = player;
  for (const turned of flips(discs, index, player)) next[turned] = player;
  return next;
};

export const playMove = (state: ReversiState, index: number): ReversiState => {
  const discs = placeDisc(state.discs, index, state.turn);
  const other = opponent(state.turn);
  if (legalMoves(discs, other).length) return { discs, turn: other, skipped: false, over: false };
  const canContinue = legalMoves(discs, state.turn).length > 0;
  return { discs, turn: state.turn, skipped: canContinue, over: !canContinue };
};

export const countDiscs = (discs: Discs): [number, number] => [
  discs.filter((disc) => disc === 0).length,
  discs.filter((disc) => disc === 1).length,
];
