import { pickRandom } from '../players';
import type { Difficulty, Player } from '../types';
import { DIRECTIONS, SIZE, type Stones } from './logic';

const CELLS = SIZE * SIZE;
const WIN = 1_000_000;
const SEARCH_DEPTH = 4;
/** How many of the most promising points the search tries at each step. */
const SEARCH_WIDTH = 8;

/** Every possible line of five. */
const LINES: number[][] = [];
for (let row = 0; row < SIZE; row++) {
  for (let col = 0; col < SIZE; col++) {
    for (const [r, c] of DIRECTIONS) {
      const endCol = col + c * 4;
      if (row + r * 4 < SIZE && endCol >= 0 && endCol < SIZE) {
        LINES.push([0, 1, 2, 3, 4].map((step) => (row + r * step) * SIZE + col + c * step));
      }
    }
  }
}
const LINES_THROUGH = Array.from({ length: CELLS }, (_, cell) => LINES.filter((line) => line.includes(cell)));

/** Value of a line holding this many stones of one color and none of the other. */
const LINE_VALUE = [0, 1, 10, 100, 1000, WIN];

// Cells hold 1 for the bot, -1 for the opponent and 0 for empty.
type Side = 1 | -1;

/** How much a stone here would build for this side. At least WIN if it makes five. */
const pointValue = (cells: Int8Array, cell: number, side: Side) => {
  let total = 0;
  for (const line of LINES_THROUGH[cell]) {
    let own = 1;
    for (const other of line) {
      if (cells[other] === side) own++;
      else if (cells[other] === -side) {
        own = 0;
        break;
      }
    }
    total += LINE_VALUE[own];
  }
  return total;
};

/** Empty points within two steps of a stone. */
const nearbyPoints = (cells: Int8Array) => {
  const points = [];
  for (let cell = 0; cell < CELLS; cell++) if (!cells[cell] && hasNeighbor(cells, cell)) points.push(cell);
  return points;
};

const hasNeighbor = (cells: Int8Array, cell: number) => {
  const row = Math.floor(cell / SIZE);
  const col = cell % SIZE;
  for (let r = Math.max(0, row - 2); r <= Math.min(SIZE - 1, row + 2); r++) {
    for (let c = Math.max(0, col - 2); c <= Math.min(SIZE - 1, col + 2); c++) if (cells[r * SIZE + c]) return true;
  }
  return false;
};

/** Nearby points, best first, counting both what they build and what they block. */
const rankPoints = (cells: Int8Array, side: Side) =>
  nearbyPoints(cells)
    .map((cell) => {
      const attack = pointValue(cells, cell, side);
      const block = pointValue(cells, cell, -side as Side);
      return { cell, wins: attack >= WIN, mustBlock: block >= WIN, value: attack * 1.2 + block };
    })
    .sort((a, b) => Number(b.wins) - Number(a.wins) || b.value - a.value);

/** How good the board is for the side about to move, whose threes and fours are more urgent. */
const evaluate = (cells: Int8Array, side: Side) => {
  let total = 0;
  for (const line of LINES) {
    let mine = 0;
    let theirs = 0;
    for (const cell of line) {
      if (cells[cell] === side) mine++;
      else if (cells[cell] === -side) theirs++;
    }
    if (!theirs) total += 2 * LINE_VALUE[mine];
    else if (!mine) total -= LINE_VALUE[theirs];
  }
  return total;
};

const search = (cells: Int8Array, side: Side, depth: number, alpha: number, beta: number): number => {
  const ranked = rankPoints(cells, side);
  if (!ranked.length) return 0;
  if (ranked[0].wins) return WIN + depth;

  // Threats have to be answered, so follow them without using up any depth.
  const forced = ranked.filter((point) => point.mustBlock);
  if (forced.length > 1) return -(WIN + depth - 1);
  if (forced.length === 1) return tryPoint(cells, forced[0].cell, side, depth, alpha, beta);

  if (depth === 0) return evaluate(cells, side);
  let best = -Infinity;
  for (const { cell } of ranked.slice(0, SEARCH_WIDTH)) {
    const value = tryPoint(cells, cell, side, depth - 1, alpha, beta);
    if (value > best) best = value;
    if (value > alpha) alpha = value;
    if (alpha >= beta) break;
  }
  return best;
};

const tryPoint = (cells: Int8Array, cell: number, side: Side, depth: number, alpha: number, beta: number) => {
  cells[cell] = side;
  const value = -search(cells, -side as Side, depth, -beta, -alpha);
  cells[cell] = 0;
  return value;
};

export const choosePoint = (stones: Stones, player: Player, difficulty: Difficulty): number => {
  const cells = Int8Array.from(stones, (stone) => (stone === null ? 0 : stone === player ? 1 : -1));
  const ranked = rankPoints(cells, 1);
  if (!ranked.length) {
    // An empty board opens in the center. Otherwise take any point that's left.
    return stones[Math.floor(CELLS / 2)] === null ? Math.floor(CELLS / 2) : stones.indexOf(null);
  }
  if (difficulty === 'Easy') return pickRandom(ranked.slice(0, 8)).cell;
  if (ranked[0].wins || ranked[0].mustBlock || difficulty === 'Medium') return ranked[0].cell;

  let best = -Infinity;
  let choice = ranked[0].cell;
  for (const { cell } of ranked.slice(0, SEARCH_WIDTH)) {
    const value = tryPoint(cells, cell, 1, SEARCH_DEPTH - 1, best, Infinity);
    if (value > best) {
      best = value;
      choice = cell;
    }
  }
  return choice;
};
