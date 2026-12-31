import { pickRandom } from '../players';
import type { Difficulty } from '../types';
import { isFull, winningLine, type Mark, type Squares } from './logic';

const other = (mark: Mark): Mark => (mark === 'X' ? 'O' : 'X');

const emptyIndexes = (squares: Squares) => squares.flatMap((mark, index) => (mark ? [] : [index]));

const findWin = (squares: Squares, mark: Mark) =>
  emptyIndexes(squares).find((index) => winningLine(squares.with(index, mark)));

/** Result with best play for whoever moves next: positive is a win, and faster wins score higher. */
const score = (squares: Squares, mark: Mark): number => {
  const empty = emptyIndexes(squares);
  if (winningLine(squares)) return -(empty.length + 1);
  if (isFull(squares)) return 0;
  return Math.max(...empty.map((index) => -score(squares.with(index, mark), other(mark))));
};

export const chooseSquare = (squares: Squares, mark: Mark, difficulty: Difficulty): number => {
  const empty = emptyIndexes(squares);
  if (difficulty === 'Easy') return pickRandom(empty);
  if (difficulty === 'Medium') {
    return findWin(squares, mark) ?? findWin(squares, other(mark)) ?? pickRandom(empty);
  }
  // Every opening move leads to a draw with best play, so skip the search.
  if (empty.length === 9) return pickRandom(empty);
  const scores = empty.map((index) => -score(squares.with(index, mark), other(mark)));
  const best = Math.max(...scores);
  return pickRandom(empty.filter((_, i) => scores[i] === best));
};
