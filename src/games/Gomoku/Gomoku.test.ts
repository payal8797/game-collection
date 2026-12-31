import { expect, test } from 'vitest';
import type { Difficulty, Player } from '../types';
import { choosePoint } from './bot';
import { emptyStones, isFull, SIZE, winningLine, type Stones } from './logic';

const at = (row: number, col: number) => row * SIZE + col;
const board = (black: number[], white: number[]): Stones =>
  emptyStones().map((_, i) => (black.includes(i) ? 0 : white.includes(i) ? 1 : null));

test('five in a row wins, and lines do not wrap around the edge', () => {
  const diagonal = [0, 1, 2, 3, 4].map((i) => at(2 + i, 8 - i));
  expect(winningLine(board(diagonal, []), diagonal[2])).toHaveLength(5);
  expect(winningLine(board(diagonal.slice(1), []), diagonal[2])).toBeNull();
  const wrapped = [at(3, 11), at(3, 12), at(4, 0), at(4, 1), at(4, 2)];
  expect(winningLine(board(wrapped, []), wrapped[0])).toBeNull();
});

test.each<Difficulty>(['Medium', 'Hard'])('%s wins when it can, and blocks otherwise', (level) => {
  const black = [at(5, 3), at(5, 4), at(5, 5), at(5, 6)];
  expect(choosePoint(board(black, [at(5, 2), at(8, 8)]), 1, level)).toBe(at(5, 7));
  const white = [at(9, 3), at(9, 4), at(9, 5), at(9, 6)];
  expect([at(9, 2), at(9, 7)]).toContain(choosePoint(board(black, white), 1, level));
});

const playOut = (levels: [Difficulty, Difficulty], opening = emptyStones()) => {
  let stones = opening;
  for (let turn: Player = 0; !isFull(stones); turn = turn === 0 ? 1 : 0) {
    const point = choosePoint(stones, turn, levels[turn]);
    expect(stones[point]).toBeNull();
    stones = stones.with(point, turn);
    if (winningLine(stones, point)) return turn;
  }
  return null;
};

test('Medium beats Easy, even going second', () => {
  const wins = Array.from({ length: 20 }, () => playOut(['Easy', 'Medium'])).filter((winner) => winner === 1).length;
  expect(wins).toBeGreaterThan(14);
});

test('Hard beats Medium from a range of openings', { timeout: 60_000 }, () => {
  let lead = 0;
  for (const reply of [at(5, 5), at(5, 6), at(4, 6), at(6, 8), at(8, 8), at(3, 3)]) {
    const opening = board([at(6, 6)], [reply]);
    lead += playOut(['Hard', 'Medium'], opening) === 0 ? 1 : -1;
    lead += playOut(['Medium', 'Hard'], opening) === 1 ? 1 : -1;
  }
  expect(lead).toBeGreaterThan(4);
});
