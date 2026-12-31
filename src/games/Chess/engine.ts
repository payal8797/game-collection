import type { Player } from '../types';
import type { Engine } from '../useTurnGame';
import { chooseChessMove } from './bot';
import {
  copyPosition, inCheck, legalMoves, makeMove, positionKey, startPosition, tooFewPieces, type Move, type Position,
} from './logic';

export interface ChessState {
  position: Position;
  /** Every legal move. A turn is sent as its place in this list. */
  moves: Move[];
  history: string[];
  lastMove: Move | null;
  /** Who has the white pieces. White always starts. */
  white: Player;
  result: 'checkmate' | 'stalemate' | 'repetition' | 'fifty' | 'material' | null;
}

const describe = (position: Position, history: string[], lastMove: Move | null, white: Player): ChessState => {
  const moves = legalMoves(position);
  const key = history[history.length - 1];
  const result = !moves.length
    ? inCheck(position)
      ? 'checkmate'
      : 'stalemate'
    : position.quietMoves >= 100
      ? 'fifty'
      : tooFewPieces(position)
        ? 'material'
        : history.filter((seen) => seen === key).length >= 3
          ? 'repetition'
          : null;
  return { position, moves, history, lastMove, white, result };
};

/** The player whose turn it is by color, even once the game is over. */
export const playerToMove = ({ position, white }: ChessState): Player =>
  position.side === 1 ? white : white === 0 ? 1 : 0;

export const engine: Engine<ChessState> = {
  start: ({ first }) => {
    const position = startPosition();
    return describe(position, [positionKey(position)], null, first);
  },
  turn: (state) => (state.result ? null : playerToMove(state)),
  play: ({ position, moves, history, white }, index) => {
    const move = moves[index];
    if (move === undefined) return null;
    const next = copyPosition(position);
    makeMove(next, move);
    return describe(next, [...history, positionKey(next)], move, white);
  },
  chooseMove: ({ position, moves, history }, difficulty) => moves.indexOf(chooseChessMove(position, history, difficulty)),
};
