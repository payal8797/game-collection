import { describe, expect, test } from 'vitest';
import * as g2048 from './Game2048/logic';
import * as mines from './Minesweeper/logic';
import * as sliding from './SlidingPuzzle/logic';

describe('2048', () => {
  const row = (values: number[]): g2048.Tile[] =>
    values.flatMap((value, col) => (value ? [{ id: col + 1, value, row: 0, col }] : []));
  const read = (tiles: g2048.Tile[]) => [0, 1, 2, 3].map((col) => tiles.find((t) => t.col === col)?.value ?? 0);

  test.each([
    ['left', [2, 2, 2, 2], [4, 4, 0, 0], 8],
    ['left', [4, 2, 2, 0], [4, 4, 0, 0], 4],
    ['right', [2, 2, 2, 0], [0, 0, 2, 4], 4],
    ['right', [0, 2, 0, 4], [0, 0, 2, 4], 0],
  ] as const)('slides %s: %j', (direction, before, after, gained) => {
    const result = g2048.slide(row([...before]), direction);
    expect(read(result.tiles)).toEqual(after);
    expect(result).toMatchObject({ gained, moved: true });
  });

  test('knows when nothing can move', () => {
    expect(g2048.slide(row([2, 4, 2, 4]), 'left').moved).toBe(false);
    const full = Array.from({ length: 16 }, (_, i) => {
      const r = Math.floor(i / 4);
      return { id: i, value: (r + i) % 2 ? 2 : 4, row: r, col: i % 4 };
    });
    expect(g2048.canMove(full)).toBe(false);
    expect(g2048.canMove(full.slice(1))).toBe(true);
  });
});

describe('Minesweeper', () => {
  test.each(Object.keys(mines.LEVELS))('%s: first pick is safe, and clearing the field wins', (level) => {
    for (let start = 0; start < 80; start += 7) {
      let field = mines.open(mines.newField(mines.LEVELS[level]), start);
      expect(field.cells[start].nearby).toBe(0);
      expect(field.cells.filter((cell) => cell.mine)).toHaveLength(field.mines);
      field.cells.forEach((cell, i) => {
        if (!cell.mine) field = mines.open(field, i, () => 0);
      });
      expect(field.status).toBe('won');
    }
  });

  test('flags protect a cell, and a satisfied number opens the rest', () => {
    let field = mines.open(mines.newField(mines.LEVELS.Easy), 0);
    const mine = field.cells.findIndex((cell) => cell.mine);
    field = mines.toggleFlag(field, mine);
    expect(mines.open(field, mine)).toBe(field);

    for (const [i, cell] of field.cells.entries()) if (cell.mine && i !== mine) field = mines.toggleFlag(field, i);
    for (const [i, cell] of field.cells.entries()) if (cell.state === 'open') field = mines.open(field, i);
    expect(field.status).not.toBe('lost');

    const other = field.cells.findIndex((cell) => cell.mine);
    if (field.status === 'playing') expect(mines.open(mines.toggleFlag(field, other), other).status).toBe('lost');
  });
});

describe('Sliding Puzzle', () => {
  test('sliding keeps a puzzle solvable, and shuffles always are', () => {
    for (const size of [3, 4, 5]) {
      let tiles = sliding.solvedTiles(size);
      for (let i = 0; i < 200; i++) {
        tiles = sliding.slideTile(tiles, size, Math.floor(Math.random() * size * size)) ?? tiles;
        expect(sliding.isSolvable(tiles, size)).toBe(true);
      }
      const shuffled = sliding.shuffledTiles(size);
      expect(sliding.isSolvable(shuffled, size)).toBe(true);
      expect(sliding.isSolved(shuffled)).toBe(false);
    }
  });

  test('slides a whole run of tiles, but not diagonally', () => {
    expect(sliding.slideTile([1, 2, 3, 4, 5, 6, 7, 8, 0], 3, 6)).toEqual([1, 2, 3, 4, 5, 6, 0, 7, 8]);
    expect(sliding.slideTile([1, 2, 3, 4, 5, 6, 7, 8, 0], 3, 2)).toEqual([1, 2, 0, 4, 5, 3, 7, 8, 6]);
    expect(sliding.slideTile([1, 2, 3, 4, 5, 6, 7, 8, 0], 3, 4)).toBeNull();
  });
});
