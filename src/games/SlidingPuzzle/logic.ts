/** Tile numbers in reading order. 0 is the gap, which ends in the last space. */
export type Tiles = number[];

export const solvedTiles = (size: number): Tiles => Array.from({ length: size * size }, (_, i) => (i + 1) % (size * size));

export const isSolved = (tiles: Tiles) => tiles.every((tile, index) => tile === (index + 1) % tiles.length);

/** Half of all arrangements can never be solved. This tells which half one is in. */
export const isSolvable = (tiles: Tiles, size: number) => {
  let outOfOrder = 0;
  for (let i = 0; i < tiles.length; i++) {
    for (let j = i + 1; j < tiles.length; j++) if (tiles[i] && tiles[j] && tiles[i] > tiles[j]) outOfOrder++;
  }
  if (size % 2) return outOfOrder % 2 === 0;
  const gapRowFromBottom = size - Math.floor(tiles.indexOf(0) / size);
  return (outOfOrder + gapRowFromBottom) % 2 === 1;
};

export const shuffledTiles = (size: number, random: () => number = Math.random): Tiles => {
  const tiles = solvedTiles(size);
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  if (!isSolvable(tiles, size)) {
    // Swapping any two tiles moves it to the solvable half.
    const [a, b] = tiles.flatMap((tile, index) => (tile ? [index] : []));
    [tiles[a], tiles[b]] = [tiles[b], tiles[a]];
  }
  return isSolved(tiles) ? shuffledTiles(size, random) : tiles;
};

/** Slides the picked tile, and any between it and the gap. Returns null if it can't move. */
export const slideTile = (tiles: Tiles, size: number, index: number): Tiles | null => {
  const gap = tiles.indexOf(0);
  const sameRow = Math.floor(gap / size) === Math.floor(index / size);
  const sameCol = gap % size === index % size;
  if (index === gap || (!sameRow && !sameCol)) return null;
  const step = (sameRow ? 1 : size) * (index > gap ? 1 : -1);
  const next = [...tiles];
  for (let i = gap; i !== index; i += step) next[i] = tiles[i + step];
  next[index] = 0;
  return next;
};
