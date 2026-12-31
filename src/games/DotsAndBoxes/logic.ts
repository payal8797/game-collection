import type { Player } from '../types';

export interface DotsState {
  /** Boxes along each side. */
  size: number;
  /** Who drew each line: all horizontal lines first, then all vertical ones. */
  lines: (Player | null)[];
  boxes: (Player | null)[];
  turn: Player;
}

export const horizontal = (size: number, row: number, col: number) => row * size + col;
export const vertical = (size: number, row: number, col: number) => size * (size + 1) + row * (size + 1) + col;

export const newGame = (size: number, first: Player): DotsState => ({
  size,
  lines: Array(2 * size * (size + 1)).fill(null),
  boxes: Array(size * size).fill(null),
  turn: first,
});

/** The four lines around a box. */
export const boxLines = (size: number, box: number) => {
  const row = Math.floor(box / size);
  const col = box % size;
  return [horizontal(size, row, col), horizontal(size, row + 1, col), vertical(size, row, col), vertical(size, row, col + 1)];
};

/** The one or two boxes next to a line. */
export const lineBoxes = (size: number, line: number) => {
  const boxes = [];
  for (let box = 0; box < size * size; box++) if (boxLines(size, box).includes(line)) boxes.push(box);
  return boxes;
};

/** Draws a line for the current player, who goes again if it completes a box. */
export const drawLine = (state: DotsState, line: number): DotsState => {
  const { size, turn } = state;
  const lines = state.lines.with(line, turn);
  const completed = lineBoxes(size, line).filter((box) => boxLines(size, box).every((side) => lines[side] !== null));
  return {
    size,
    lines,
    boxes: state.boxes.map((owner, box) => (completed.includes(box) ? turn : owner)),
    turn: completed.length ? turn : turn === 0 ? 1 : 0,
  };
};

export const isOver = (state: DotsState) => state.boxes.every((owner) => owner !== null);

export const countBoxes = (state: DotsState): [number, number] => [
  state.boxes.filter((owner) => owner === 0).length,
  state.boxes.filter((owner) => owner === 1).length,
];
