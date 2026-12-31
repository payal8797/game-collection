import type { Player } from '../types';

export const SIZE = 13;

export type Stones = (Player | null)[];

export const emptyStones = (): Stones => Array(SIZE * SIZE).fill(null);

export const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];

/** Every stone in a line of five or more through this one, or null. */
export const winningLine = (stones: Stones, index: number): number[] | null => {
  const player = stones[index];
  if (player === null) return null;

  const walk = (rowStep: number, colStep: number) => {
    const found: number[] = [];
    let row = Math.floor(index / SIZE) + rowStep;
    let col = (index % SIZE) + colStep;
    while (row >= 0 && row < SIZE && col >= 0 && col < SIZE && stones[row * SIZE + col] === player) {
      found.push(row * SIZE + col);
      row += rowStep;
      col += colStep;
    }
    return found;
  };

  for (const [r, c] of DIRECTIONS) {
    const line = [index, ...walk(r, c), ...walk(-r, -c)];
    if (line.length >= 5) return line;
  }
  return null;
};

export const isFull = (stones: Stones) => stones.every((stone) => stone !== null);
