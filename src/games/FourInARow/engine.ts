import type { Player } from '../types';
import type { Engine } from '../useTurnGame';
import { chooseColumn } from './bot';
import { COLS, dropDisc, emptyBoard, isFull, landingRow, winningCells, type Board, type Cell, type Disc } from './logic';

/** Each player's disc. */
export const DISCS: [Disc, Disc] = ['Red', 'Yellow'];

interface State {
  board: Board;
  turn: Player;
  lastMove: Cell | null;
}

export const engine: Engine<State> = {
  start: ({ first }) => ({ board: emptyBoard(), turn: first, lastMove: null }),
  turn: ({ board, turn, lastMove }) => ((lastMove && winningCells(board, lastMove)) || isFull(board) ? null : turn),
  play: ({ board, turn }, col) => {
    if (!Number.isInteger(col) || col < 0 || col >= COLS) return null;
    const row = landingRow(board, col);
    if (row < 0) return null;
    return { board: dropDisc(board, col, DISCS[turn]), turn: turn === 0 ? 1 : 0, lastMove: [row, col] };
  },
  chooseMove: ({ board, turn }, difficulty) => chooseColumn(board, DISCS[turn], difficulty),
};
