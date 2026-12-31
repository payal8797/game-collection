import { pickRandom } from '../players';
import type { Difficulty, Player } from '../types';
import { canPlayAt, LINES, playSquare, type BoardResult, type UltimateState } from './logic';

const DEPTH = { Medium: 1, Hard: 5 };
const WIN = 100_000;
/** Center first, then corners: they're part of the most lines. */
const PLACE = [3, 2, 3, 2, 4, 2, 3, 2, 3];

/** Lines still open to one side, worth more the fuller they are. */
const lineScore = (cells: BoardResult[], offset: number, player: Player) => {
  let total = 0;
  for (const line of LINES) {
    let mine = 0;
    let theirs = 0;
    for (const index of line) {
      const cell = cells[offset + index];
      if (cell === player) mine++;
      else if (cell !== null) {
        theirs++;
        if (cell === 'draw') mine = -9;
      }
    }
    if (mine > 0 && !theirs) total += mine * mine;
    else if (mine === 0 && theirs) total -= theirs * theirs;
  }
  return total;
};

const evaluate = ({ squares, boards }: UltimateState, player: Player) => {
  let total = 60 * lineScore(boards, 0, player);
  for (let board = 0; board < 9; board++) {
    const owner = boards[board];
    if (owner === null) total += PLACE[board] * lineScore(squares, board * 9, player);
    else if (owner !== 'draw') total += (owner === player ? 1 : -1) * 40 * PLACE[board];
  }
  return total;
};

const movesFor = (state: UltimateState) => {
  const moves = [];
  const start = state.target === null ? 0 : state.target * 9;
  const end = state.target === null ? 81 : start + 9;
  for (let move = start; move < end; move++) if (canPlayAt(state, move)) moves.push(move);
  return moves;
};

const search = (state: UltimateState, depth: number, alpha: number, beta: number): number => {
  if (state.winner === 'draw') return 0;
  if (state.winner !== null) return -(WIN + depth); // The other player just won.
  if (depth === 0) return evaluate(state, state.turn);
  let best = -Infinity;
  for (const move of movesFor(state)) {
    const value = -search(playSquare(state, move)!, depth - 1, -beta, -alpha);
    if (value > best) best = value;
    if (value > alpha) alpha = value;
    if (alpha >= beta) break;
  }
  return best;
};

export const chooseSquare = (state: UltimateState, difficulty: Difficulty): number => {
  const moves = movesFor(state);
  if (difficulty === 'Easy') return pickRandom(moves);
  let best = -Infinity;
  let choices: number[] = [];
  for (const move of moves) {
    const value = -search(playSquare(state, move)!, DEPTH[difficulty] - 1, -Infinity, -(best - 1));
    if (value > best) {
      best = value;
      choices = [move];
    } else if (value === best) choices.push(move);
  }
  return pickRandom(choices);
};
