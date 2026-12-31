export const ROWS = 6;
export const COLS = 7;

export type Disc = 'Red' | 'Yellow';
export type Board = (Disc | null)[][];
export type Cell = [row: number, col: number];

export const emptyBoard = (): Board => Array.from({ length: ROWS }, () => Array(COLS).fill(null));

/** The row a disc dropped in this column lands on, or -1 if the column is full. */
export const landingRow = (board: Board, col: number) => board.findLastIndex((row) => !row[col]);

export const dropDisc = (board: Board, col: number, disc: Disc): Board => {
  const target = landingRow(board, col);
  return board.map((row, index) => (index === target ? row.with(col, disc) : row));
};

/** Every cell in the winning line through this cell, or null if there isn't one. */
export const winningCells = (board: Board, [row, col]: Cell): Cell[] | null => {
  const disc = board[row][col];
  if (!disc) return null;

  const walk = (rowStep: number, colStep: number) => {
    const cells: Cell[] = [];
    for (let r = row + rowStep, c = col + colStep; board[r]?.[c] === disc; r += rowStep, c += colStep) {
      cells.push([r, c]);
    }
    return cells;
  };

  for (const [r, c] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const cells: Cell[] = [[row, col], ...walk(r, c), ...walk(-r, -c)];
    if (cells.length >= 4) return cells;
  }
  return null;
};

export const isFull = (board: Board) => board[0].every(Boolean);
