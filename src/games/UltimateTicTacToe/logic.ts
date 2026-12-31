import type { Player } from '../types';

/** Who owns a square or a small board. A full small board nobody won is a 'draw'. */
export type Owner = Player | null;
export type BoardResult = Player | 'draw' | null;

export interface UltimateState {
  /** 81 squares: small board times 9, plus the square in it. */
  squares: Owner[];
  boards: BoardResult[];
  turn: Player;
  /** The small board that must be played in, or null for any. */
  target: number | null;
  winner: BoardResult;
  lastMove: number | null;
}

export const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const resultOf = (cells: BoardResult[]): BoardResult => {
  for (const [a, b, c] of LINES) {
    if (cells[a] !== null && cells[a] !== 'draw' && cells[a] === cells[b] && cells[a] === cells[c]) return cells[a];
  }
  return cells.every((cell) => cell !== null) ? 'draw' : null;
};

export const newGame = (first: Player): UltimateState => ({
  squares: Array(81).fill(null),
  boards: Array(9).fill(null),
  turn: first,
  target: null,
  winner: null,
  lastMove: null,
});

export const canPlayAt = ({ squares, boards, target, winner }: UltimateState, move: number) => {
  const board = Math.floor(move / 9);
  return winner === null && squares[move] === null && boards[board] === null && (target === null || target === board);
};

export const playSquare = (state: UltimateState, move: number): UltimateState | null => {
  if (!canPlayAt(state, move)) return null;
  const board = Math.floor(move / 9);
  const squares = [...state.squares];
  squares[move] = state.turn;
  const boards = [...state.boards];
  boards[board] = resultOf(squares.slice(board * 9, board * 9 + 9));
  const next = move % 9;
  return {
    squares,
    boards,
    turn: state.turn === 0 ? 1 : 0,
    // A finished board can't be played in, so the next player may go anywhere.
    target: boards[next] === null ? next : null,
    winner: resultOf(boards),
    lastMove: move,
  };
};
