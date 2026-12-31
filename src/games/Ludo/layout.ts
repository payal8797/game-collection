import { HOME, trackSquare, YARD } from './logic';

type Cell = [col: number, row: number];

const run = (from: Cell, step: Cell, length: number): Cell[] =>
  Array.from({ length }, (_, i) => [from[0] + step[0] * i, from[1] + step[1] * i]);

/** The 52 shared squares on a 15 by 15 grid, clockwise from the first corner's starting square. */
export const TRACK_CELLS: Cell[] = [
  ...run([1, 6], [1, 0], 5),
  ...run([6, 5], [0, -1], 6),
  [7, 0],
  ...run([8, 0], [0, 1], 6),
  ...run([9, 6], [1, 0], 6),
  [14, 7],
  ...run([14, 8], [-1, 0], 6),
  ...run([8, 9], [0, 1], 6),
  [7, 14],
  ...run([6, 14], [0, -1], 6),
  ...run([5, 8], [-1, 0], 6),
  [0, 7],
  [0, 6],
];

/** Each corner's own lane to the middle. */
export const LANES: Cell[][] = [run([1, 7], [1, 0], 5), run([7, 1], [0, 1], 5), run([13, 7], [-1, 0], 5), run([7, 13], [0, -1], 5)];

/** Top-left square of each corner's 6 by 6 yard. */
export const YARDS: Cell[] = [[0, 0], [9, 0], [9, 9], [0, 9]];
const YARD_SPOTS: Cell[] = [[1.5, 1.5], [3.5, 1.5], [1.5, 3.5], [3.5, 3.5]];
const HOME_SPOTS: Cell[] = [[6, 7], [7, 6], [8, 7], [7, 8]];

/** The grid square to draw a piece on. */
export const cellOf = (corner: number, piece: number, steps: number): Cell => {
  if (steps === YARD) return [YARDS[corner][0] + YARD_SPOTS[piece][0], YARDS[corner][1] + YARD_SPOTS[piece][1]];
  if (steps === HOME) return HOME_SPOTS[corner];
  const square = trackSquare(corner, steps);
  return square === null ? LANES[corner][steps - 51] : TRACK_CELLS[square];
};
