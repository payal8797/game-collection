export interface Level {
  cols: number;
  rows: number;
  mines: number;
}

export const LEVELS: Record<string, Level> = {
  Easy: { cols: 9, rows: 9, mines: 10 },
  Medium: { cols: 12, rows: 16, mines: 30 },
  Hard: { cols: 12, rows: 25, mines: 60 },
};

export interface Cell {
  mine: boolean;
  /** Mines in the surrounding cells. */
  nearby: number;
  state: 'hidden' | 'flagged' | 'open';
}

export interface Field extends Level {
  cells: Cell[];
  status: 'ready' | 'playing' | 'won' | 'lost';
}

export const newField = (level: Level): Field => ({
  ...level,
  cells: Array.from({ length: level.cols * level.rows }, () => ({ mine: false, nearby: 0, state: 'hidden' })),
  status: 'ready',
});

export const neighbors = ({ cols, rows }: Level, index: number): number[] => {
  const row = Math.floor(index / cols);
  const col = index % cols;
  const found = [];
  for (let r = Math.max(0, row - 1); r <= Math.min(rows - 1, row + 1); r++) {
    for (let c = Math.max(0, col - 1); c <= Math.min(cols - 1, col + 1); c++) {
      if (r !== row || c !== col) found.push(r * cols + c);
    }
  }
  return found;
};

/** Mines are placed after the first pick, so it and the cells around it are always clear. */
const layMines = (field: Field, start: number, random: () => number): Cell[] => {
  const clear = new Set([start, ...neighbors(field, start)]);
  const spots = field.cells.map((_, index) => index).filter((index) => !clear.has(index));
  const mined = new Set<number>();
  while (mined.size < field.mines) mined.add(spots.splice(Math.floor(random() * spots.length), 1)[0]);
  return field.cells.map((cell, index) => ({
    ...cell,
    mine: mined.has(index),
    nearby: neighbors(field, index).filter((other) => mined.has(other)).length,
  }));
};

/**
 * Opens a hidden cell. Picking an open number that already has all its flags
 * opens the rest of the cells around it.
 */
export const open = (field: Field, index: number, random: () => number = Math.random): Field => {
  if (field.status === 'won' || field.status === 'lost' || field.cells[index].state === 'flagged') return field;
  const cells = field.status === 'ready' ? layMines(field, index, random) : field.cells.map((cell) => ({ ...cell }));

  let queue = [index];
  if (cells[index].state === 'open') {
    const around = neighbors(field, index);
    if (around.filter((other) => cells[other].state === 'flagged').length !== cells[index].nearby) return field;
    queue = around;
  }

  let hitMine = false;
  while (queue.length) {
    const next = queue.pop()!;
    const cell = cells[next];
    if (cell.state !== 'hidden') continue;
    cell.state = 'open';
    if (cell.mine) hitMine = true;
    else if (cell.nearby === 0) queue.push(...neighbors(field, next));
  }

  const cleared = cells.every((cell) => cell.mine || cell.state === 'open');
  return { ...field, cells, status: hitMine ? 'lost' : cleared ? 'won' : 'playing' };
};

export const toggleFlag = (field: Field, index: number): Field => {
  const cell = field.cells[index];
  if (field.status === 'won' || field.status === 'lost' || cell.state === 'open') return field;
  return {
    ...field,
    cells: field.cells.with(index, { ...cell, state: cell.state === 'flagged' ? 'hidden' : 'flagged' }),
  };
};

export const flagCount = (field: Field) => field.cells.filter((cell) => cell.state === 'flagged').length;
