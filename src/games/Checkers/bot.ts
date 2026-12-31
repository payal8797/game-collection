import { pickRandom } from '../players';
import type { Difficulty, Player } from '../types';
import { applyMove, legalMoves, signOf, type Board, type CheckersMove } from './logic';

const DEPTH = { Medium: 2, Hard: 7 };
const WIN = 100_000;

const evaluate = (board: Board, player: Player) => {
  let total = 0;
  for (let square = 0; square < 64; square++) {
    const piece = board[square];
    if (!piece) continue;
    const row = square >> 3;
    const col = square & 7;
    const central = col >= 2 && col <= 5 ? 3 : 0;
    if (piece === 1) total += 100 + (7 - row) * 3 + central + (row === 7 ? 8 : 0);
    else if (piece === -1) total -= 100 + row * 3 + central + (row === 0 ? 8 : 0);
    else total += Math.sign(piece) * (165 + central + (row >= 2 && row <= 5 ? 5 : 0));
  }
  return total * signOf(player);
};

const search = (board: Board, player: Player, depth: number, alpha: number, beta: number): number => {
  const moves = legalMoves(board, player);
  if (!moves.length) return -(WIN + depth);
  // Never stop in the middle of a trade.
  if (depth <= 0 && !moves[0].captured.length) return evaluate(board, player);
  let best = -Infinity;
  for (const move of moves) {
    const value = -search(applyMove(board, move), player === 0 ? 1 : 0, depth - 1, -beta, -alpha);
    if (value > best) best = value;
    if (value > alpha) alpha = value;
    if (alpha >= beta) break;
  }
  return best;
};

export const chooseCheckersMove = (board: Board, moves: CheckersMove[], player: Player, difficulty: Difficulty): number => {
  const indexes = moves.map((_, index) => index);
  if (difficulty === 'Easy') return pickRandom(indexes);
  let best = -Infinity;
  let choices: number[] = [];
  for (const index of indexes) {
    // One below the best so far, so moves that tie get their exact value.
    const next = applyMove(board, moves[index]);
    const value = -search(next, player === 0 ? 1 : 0, DEPTH[difficulty] - 1, -Infinity, -(best - 1));
    if (value > best) {
      best = value;
      choices = [index];
    } else if (value === best) choices.push(index);
  }
  return pickRandom(choices);
};
