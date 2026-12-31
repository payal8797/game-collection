/** 81 numbers in reading order. 0 is empty. */
export type Grid = number[];

/** How many squares are filled in at the start. */
export const CLUES: Record<string, number> = { Easy: 42, Medium: 33, Hard: 27 };

const shuffled = <T>(items: T[]): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const boxOf = (index: number) => Math.floor(index / 27) * 3 + Math.floor((index % 9) / 3);

/** The 20 squares that share a row, column or box with each square. */
export const PEERS: number[][] = Array.from({ length: 81 }, (_, a) =>
  Array.from({ length: 81 }, (_, b) => b).filter(
    (b) => a !== b && (Math.floor(a / 9) === Math.floor(b / 9) || a % 9 === b % 9 || boxOf(a) === boxOf(b)),
  ),
);

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const candidates = (grid: Grid, index: number) => {
  let used = 0;
  for (const peer of PEERS[index]) used |= 1 << grid[peer];
  return DIGITS.filter((digit) => !(used & (1 << digit)));
};

/** Fills the grid in place, stopping at `limit` solutions. Returns how many it found. */
const solve = (grid: Grid, limit: number, order: (digits: number[]) => number[] = (digits) => digits): number => {
  // Always work on the square with the fewest options, which keeps this fast.
  let target = -1;
  let options: number[] = [];
  for (let index = 0; index < 81; index++) {
    if (grid[index]) continue;
    const found = candidates(grid, index);
    if (target < 0 || found.length < options.length) [target, options] = [index, found];
    if (found.length <= 1) break;
  }
  if (target < 0) return 1;

  let total = 0;
  for (const digit of order(options)) {
    grid[target] = digit;
    total += solve(grid, limit - total, order);
    if (total >= limit) return total;
  }
  grid[target] = 0;
  return total;
};

export const countSolutions = (grid: Grid, limit = 2) => solve([...grid], limit);

/** A random puzzle with exactly one solution. */
export const newPuzzle = (clues: number): Grid => {
  const grid: Grid = Array(81).fill(0);
  solve(grid, 1, shuffled);
  let left = 81;
  for (const index of shuffled(grid.map((_, i) => i))) {
    if (left === clues) break;
    const digit = grid[index];
    grid[index] = 0;
    if (countSolutions(grid) === 1) left--;
    else grid[index] = digit;
  }
  return grid;
};

/** True if the same number is already in this square's row, column or box. */
export const conflicts = (grid: Grid, index: number) =>
  grid[index] !== 0 && PEERS[index].some((peer) => grid[peer] === grid[index]);

export const isSolved = (grid: Grid) => grid.every((digit, index) => digit && !conflicts(grid, index));
