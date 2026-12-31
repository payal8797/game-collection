import type { Direction } from '../useArrowKeys';

export const SIZE = 4;

export interface Tile {
  id: number;
  value: number;
  row: number;
  col: number;
  /** Set on the turn a tile appears or merges, to animate it. */
  effect?: 'new' | 'merged';
}

export const slide = (tiles: Tile[], direction: Direction) => {
  const axis = direction === 'left' || direction === 'right' ? 'col' : 'row';
  const lane = axis === 'col' ? 'row' : 'col';
  const toStart = direction === 'left' || direction === 'up';

  const result: Tile[] = [];
  let gained = 0;
  let moved = false;

  for (let index = 0; index < SIZE; index++) {
    const line = tiles
      .filter((tile) => tile[lane] === index)
      .sort((a, b) => (toStart ? a[axis] - b[axis] : b[axis] - a[axis]));
    let last: Tile | undefined;
    let slot = 0;
    for (const tile of line) {
      if (last && last.value === tile.value && last.effect !== 'merged') {
        last.value *= 2;
        last.effect = 'merged';
        gained += last.value;
        moved = true;
        continue;
      }
      const position = toStart ? slot : SIZE - 1 - slot;
      if (tile[axis] !== position) moved = true;
      last = { ...tile, [axis]: position, effect: undefined };
      result.push(last);
      slot++;
    }
  }
  return { tiles: result, gained, moved };
};

/** Adds a 2, or sometimes a 4, in a random empty space. */
export const addTile = (tiles: Tile[], random: () => number = Math.random): Tile[] => {
  const spaces = Array.from({ length: SIZE * SIZE }, (_, i) => ({ row: Math.floor(i / SIZE), col: i % SIZE })).filter(
    ({ row, col }) => !tiles.some((tile) => tile.row === row && tile.col === col),
  );
  const space = spaces[Math.floor(random() * spaces.length)];
  const id = Math.max(0, ...tiles.map((tile) => tile.id)) + 1;
  return [...tiles, { id, value: random() < 0.9 ? 2 : 4, ...space, effect: 'new' }];
};

export const canMove = (tiles: Tile[]) =>
  (['up', 'down', 'left', 'right'] as const).some((direction) => slide(tiles, direction).moved);
