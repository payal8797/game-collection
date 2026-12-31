import type { Player } from '../types';
import type { Engine } from '../useTurnGame';
import { chooseCheckersMove } from './bot';
import { applyMove, legalMoves, startBoard, type Board, type CheckersMove } from './logic';

/** Forty moves each without a capture or a man moving is a draw. */
const QUIET_LIMIT = 80;

export interface CheckersState {
  board: Board;
  turn: Player;
  /** Every legal move. A turn is sent as its place in this list. */
  moves: CheckersMove[];
  quietMoves: number;
  lastMove: CheckersMove | null;
}

export const isDraw = (state: CheckersState) => state.moves.length > 0 && state.quietMoves >= QUIET_LIMIT;

export const engine: Engine<CheckersState> = {
  start: ({ first }) => {
    const board = startBoard();
    return { board, turn: first, moves: legalMoves(board, first), quietMoves: 0, lastMove: null };
  },
  turn: ({ moves, turn, quietMoves }) => (!moves.length || quietMoves >= QUIET_LIMIT ? null : turn),
  play: (state, index) => {
    const move = state.moves[index];
    if (!move) return null;
    const board = applyMove(state.board, move);
    const turn = state.turn === 0 ? 1 : 0;
    const quiet = !move.captured.length && Math.abs(state.board[move.path[0]]) === 2;
    return { board, turn, moves: legalMoves(board, turn), quietMoves: quiet ? state.quietMoves + 1 : 0, lastMove: move };
  },
  chooseMove: ({ board, moves, turn }, difficulty) => chooseCheckersMove(board, moves, turn, difficulty),
};
