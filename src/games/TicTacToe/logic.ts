export type Mark = 'X' | 'O';
export type Squares = (Mark | null)[];

export const emptySquares = (): Squares => Array(9).fill(null);

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

/** The three winning squares, or null if nobody has won. */
export const winningLine = (squares: Squares): number[] | null =>
  LINES.find(([a, b, c]) => squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) ?? null;

export const isFull = (squares: Squares) => squares.every(Boolean);
