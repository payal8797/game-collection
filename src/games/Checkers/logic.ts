import type { Player } from '../types';

/** Positive for player 1 and negative for player 2. A man is 1 and a king is 2. */
export type Board = number[];

export interface CheckersMove {
  /** The starting square, then every square it lands on. */
  path: number[];
  captured: number[];
}

export const signOf = (player: Player) => (player === 0 ? 1 : -1);

export const startBoard = (): Board =>
  Array.from({ length: 64 }, (_, square) => {
    const row = square >> 3;
    const dark = (row + square) % 2 === 1;
    return !dark || row === 3 || row === 4 ? 0 : row < 3 ? -1 : 1;
  });

/** Player 1 moves up the board and player 2 moves down. Kings go both ways. */
const directions = (piece: number) => (Math.abs(piece) === 2 ? [-1, 1] : [piece > 0 ? -1 : 1]);

const step = (square: number, rows: number, cols: number) => {
  const row = (square >> 3) + rows;
  const col = (square & 7) + cols;
  return row >= 0 && row < 8 && col >= 0 && col < 8 ? row * 8 + col : -1;
};

const jumps = (board: Board, piece: number, path: number[], captured: number[]): CheckersMove[] => {
  const from = path[path.length - 1];
  const found: CheckersMove[] = [];
  for (const rows of directions(piece)) {
    for (const cols of [-1, 1]) {
      const over = step(from, rows, cols);
      const to = step(from, rows * 2, cols * 2);
      // The piece has left its first square, so it may land there again.
      if (to < 0 || board[over] * piece >= 0 || captured.includes(over) || (board[to] && to !== path[0])) continue;
      const next = { path: [...path, to], captured: [...captured, over] };
      // Becoming a king ends the turn.
      const crowned = Math.abs(piece) === 1 && (to < 8 || to >= 56);
      const longer = crowned ? [] : jumps(board, piece, next.path, next.captured);
      found.push(...(longer.length ? longer : [next]));
    }
  }
  return found;
};

export const legalMoves = (board: Board, player: Player): CheckersMove[] => {
  const sign = signOf(player);
  const own = board.flatMap((piece, square) => (piece * sign > 0 ? [square] : []));
  const captures = own.flatMap((square) => jumps(board, board[square], [square], []));
  // If you can capture, you must.
  if (captures.length) return captures;
  return own.flatMap((square) =>
    directions(board[square]).flatMap((rows) =>
      [-1, 1].flatMap((cols) => {
        const to = step(square, rows, cols);
        return to >= 0 && !board[to] ? [{ path: [square, to], captured: [] }] : [];
      }),
    ),
  );
};

export const applyMove = (board: Board, { path, captured }: CheckersMove): Board => {
  const next = [...board];
  const to = path[path.length - 1];
  const piece = next[path[0]];
  next[path[0]] = 0;
  for (const square of captured) next[square] = 0;
  next[to] = Math.abs(piece) === 1 && (to < 8 || to >= 56) ? piece * 2 : piece;
  return next;
};
