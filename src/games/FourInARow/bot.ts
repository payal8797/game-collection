import { pickRandom } from '../players';
import type { Difficulty } from '../types';
import { COLS, ROWS, type Board, type Disc } from './logic';

/** How many moves ahead each level searches. Easy doesn't search. */
const DEPTH = { Medium: 3, Hard: 8 };

const WIN = 10_000;
// Center columns first: they are usually best, which lets the search skip more.
const COLUMN_ORDER = [3, 2, 4, 1, 5, 0, 6];

const cellIndex = (row: number, col: number) => row * COLS + col;

/** Every possible line of four, as cell indexes. */
const LINES: number[][] = [];
for (let row = 0; row < ROWS; row++) {
  for (let col = 0; col < COLS; col++) {
    for (const [r, c] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const endRow = row + r * 3;
      const endCol = col + c * 3;
      if (endRow < ROWS && endCol >= 0 && endCol < COLS) {
        LINES.push([0, 1, 2, 3].map((step) => cellIndex(row + r * step, col + c * step)));
      }
    }
  }
}
const LINES_THROUGH = Array.from({ length: ROWS * COLS }, (_, cell) => LINES.filter((line) => line.includes(cell)));

/** Value of a line holding this many discs of one color and none of the other. */
const LINE_VALUE = [0, 1, 4, 16];

// The search changes one flat array in place, because copying boards is too slow.
// Cells hold 1 for the bot, -1 for the opponent and 0 for empty.
type Side = 1 | -1;

const wins = (cells: Int8Array, cell: number, side: Side) =>
  LINES_THROUGH[cell].some(([a, b, c, d]) => cells[a] === side && cells[b] === side && cells[c] === side && cells[d] === side);

const evaluate = (cells: Int8Array) => {
  let total = 0;
  for (const line of LINES) {
    let mine = 0;
    let theirs = 0;
    for (const cell of line) {
      if (cells[cell] === 1) mine++;
      else if (cells[cell] === -1) theirs++;
    }
    if (!theirs) total += LINE_VALUE[mine];
    else if (!mine) total -= LINE_VALUE[theirs];
  }
  return total;
};

/** The column where this side can complete a line right now, if any. */
const winningColumn = (cells: Int8Array, next: number[], side: Side) =>
  COLUMN_ORDER.find((col) => {
    if (next[col] < 0) return false;
    const cell = cellIndex(next[col], col);
    cells[cell] = side;
    const won = wins(cells, cell, side);
    cells[cell] = 0;
    return won;
  });

/** Alpha-beta search. `next[col]` is the row the next disc lands on, or -1 if full. */
const search = (cells: Int8Array, next: number[], side: Side, depth: number, alpha: number, beta: number): number => {
  if (depth === 0) return side * evaluate(cells);
  // Adding the depth left makes quicker wins score higher.
  // Checking for a win first avoids searching every other move before finding it.
  if (winningColumn(cells, next, side) !== undefined) return WIN + depth;
  let best = -Infinity;
  for (const col of COLUMN_ORDER) {
    if (next[col] < 0) continue;
    const value = tryColumn(cells, next, col, side, depth, alpha, beta);
    if (value > best) best = value;
    if (value > alpha) alpha = value;
    if (alpha >= beta) break;
  }
  return best === -Infinity ? 0 : best; // No moves left is a draw.
};

const tryColumn = (cells: Int8Array, next: number[], col: number, side: Side, depth: number, alpha: number, beta: number) => {
  const cell = cellIndex(next[col], col);
  cells[cell] = side;
  next[col]--;
  const value = -search(cells, next, -side as Side, depth - 1, -beta, -alpha);
  next[col]++;
  cells[cell] = 0;
  return value;
};

export const chooseColumn = (board: Board, disc: Disc, difficulty: Difficulty): number => {
  const cells = Int8Array.from(board.flat(), (value) => (value === null ? 0 : value === disc ? 1 : -1));
  const next = Array.from({ length: COLS }, (_, col) => board.findLastIndex((row) => !row[col]));
  const open = COLUMN_ORDER.filter((col) => next[col] >= 0);

  const win = winningColumn(cells, next, 1);
  if (win !== undefined) return win;
  // Easy never looks at what you're about to do.
  if (difficulty === 'Easy') return pickRandom(open);
  const block = winningColumn(cells, next, -1);
  if (block !== undefined) return block;

  const depth = DEPTH[difficulty];

  let best = -Infinity;
  let choices: number[] = [];
  for (const col of open) {
    // One below the best so far, so columns that tie get their exact value.
    const value = tryColumn(cells, next, col, 1, depth, best - 1, Infinity);
    if (value > best) {
      best = value;
      choices = [col];
    } else if (value === best) choices.push(col);
  }
  return pickRandom(choices);
};
