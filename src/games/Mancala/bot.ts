import { pickRandom } from '../players';
import type { Difficulty, Player } from '../types';
import { PITS, sow, storeOf, type MancalaState } from './logic';

const DEPTH = { Medium: 2, Hard: 9 };

/** How far ahead `player` is with best play from both sides. */
const search = (state: MancalaState, player: Player, depth: number, alpha: number, beta: number): number => {
  if (state.over || depth === 0) {
    return state.seeds[storeOf(player)] - state.seeds[storeOf(player === 0 ? 1 : 0)];
  }
  // The same player can move twice in a row, so each side is handled in turn.
  const mine = state.turn === player;
  let best = mine ? -Infinity : Infinity;
  for (let pit = PITS - 1; pit >= 0; pit--) {
    const next = sow(state, pit);
    if (!next) continue;
    const value = search(next, player, depth - 1, alpha, beta);
    if (mine) {
      best = Math.max(best, value);
      alpha = Math.max(alpha, value);
    } else {
      best = Math.min(best, value);
      beta = Math.min(beta, value);
    }
    if (alpha >= beta) break;
  }
  return best;
};

export const choosePit = (state: MancalaState, difficulty: Difficulty): number => {
  const options = Array.from({ length: PITS }, (_, pit) => ({ pit, next: sow(state, pit) })).filter(({ next }) => next);
  if (difficulty === 'Easy') return pickRandom(options).pit;
  const values = options.map(({ next }) => search(next!, state.turn, DEPTH[difficulty] - 1, -Infinity, Infinity));
  const best = Math.max(...values);
  return pickRandom(options.filter((_, i) => values[i] === best)).pit;
};
