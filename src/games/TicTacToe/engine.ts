import type { Player } from '../types';
import type { Engine } from '../useTurnGame';
import { chooseSquare } from './bot';
import { emptySquares, isFull, winningLine, type Mark, type Squares } from './logic';

interface State {
  squares: Squares;
  /** Each player's mark. */
  marks: [Mark, Mark];
  turn: Player;
}

export const engine: Engine<State> = {
  start: ({ options, first }) => ({
    squares: emptySquares(),
    marks: options.mark === 'O' ? ['O', 'X'] : ['X', 'O'],
    turn: first,
  }),
  turn: ({ squares, turn }) => (winningLine(squares) || isFull(squares) ? null : turn),
  play: ({ squares, marks, turn }, move) =>
    squares[move] === null ? { squares: squares.with(move, marks[turn]), marks, turn: turn === 0 ? 1 : 0 } : null,
  chooseMove: ({ squares, marks, turn }, difficulty) => chooseSquare(squares, marks[turn], difficulty),
};
