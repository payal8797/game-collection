import { pickRandom } from '../players';
import type { Difficulty, Player } from '../types';
import { countDiscs, legalMoves, opponent, placeDisc, type Discs } from './logic';

/** Corners can never be turned over; the squares next to them give corners away. */
const SQUARE_VALUE = [
  120, -20, 20, 5, 5, 20, -20, 120,
  -20, -40, -5, -5, -5, -5, -40, -20,
  20, -5, 15, 3, 3, 15, -5, 20,
  5, -5, 3, 3, 3, 3, -5, 5,
  5, -5, 3, 3, 3, 3, -5, 5,
  20, -5, 15, 3, 3, 15, -5, 20,
  -20, -40, -5, -5, -5, -5, -40, -20,
  120, -20, 20, 5, 5, 20, -20, 120,
];

const HARD_DEPTH = 4;
/** With this many empty squares or fewer, Hard plays the rest out exactly. */
const SOLVE_BELOW = 8;

const evaluate = (discs: Discs, player: Player, moves: number) => {
  let total = 0;
  discs.forEach((disc, index) => {
    if (disc !== null) total += disc === player ? SQUARE_VALUE[index] : -SQUARE_VALUE[index];
  });
  return total + 8 * (moves - legalMoves(discs, opponent(player)).length);
};

const search = (discs: Discs, player: Player, depth: number, alpha: number, beta: number): number => {
  const moves = legalMoves(discs, player);
  const other = opponent(player);
  if (!moves.length) {
    if (legalMoves(discs, other).length) return -search(discs, other, depth, -beta, -alpha);
    const counts = countDiscs(discs);
    return 1000 * (counts[player] - counts[other]);
  }
  if (depth <= 0) return evaluate(discs, player, moves.length);
  let best = -Infinity;
  for (const move of moves.sort((a, b) => SQUARE_VALUE[b] - SQUARE_VALUE[a])) {
    const value = -search(placeDisc(discs, move, player), other, depth - 1, -beta, -alpha);
    if (value > best) best = value;
    if (value > alpha) alpha = value;
    if (alpha >= beta) break;
  }
  return best;
};

export const chooseMove = (discs: Discs, player: Player, difficulty: Difficulty): number => {
  const moves = legalMoves(discs, player);
  if (difficulty === 'Easy') return pickRandom(moves);

  const empty = discs.filter((disc) => disc === null).length;
  const depth = difficulty === 'Medium' ? 1 : empty <= SOLVE_BELOW ? empty : HARD_DEPTH;

  let best = -Infinity;
  let choices: number[] = [];
  for (const move of moves) {
    // One below the best so far, so moves that tie get their exact value.
    const value = -search(placeDisc(discs, move, player), opponent(player), depth - 1, -Infinity, -(best - 1));
    if (value > best) {
      best = value;
      choices = [move];
    } else if (value === best) choices.push(move);
  }
  return pickRandom(choices);
};
