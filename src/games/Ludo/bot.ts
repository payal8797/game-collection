import { pickRandom } from '../players';
import type { Difficulty } from '../types';
import { capturesAt, HOME, movablePieces, ROLL, SAFE, target, TRACK, trackSquare, YARD, type LudoState } from './logic';

/** How many enemy pieces could hit this square with one roll. */
const threats = ({ pieces, corners, turn }: LudoState, steps: number) => {
  const square = trackSquare(corners[turn], steps);
  if (square === null || SAFE.includes(square)) return 0;
  return pieces.flatMap((own, player) =>
    player === turn
      ? []
      : own.filter((other) => {
          const from = trackSquare(corners[player], other);
          const gap = from === null ? 0 : (square - from + TRACK) % TRACK;
          return gap >= 1 && gap <= 6 && other + gap < 51;
        }),
  ).length;
};

const score = (state: LudoState, piece: number, careful: boolean) => {
  const from = state.pieces[state.turn][piece];
  const to = target(from, state.roll!)!;
  const sentBack = capturesAt(state, to).reduce((sum, [player, i]) => sum + 20 + state.pieces[player][i], 0);
  let total = sentBack + (to === HOME ? 25 : 0) + (from === YARD ? 22 : 0);
  if (!careful) return total + to / 100;
  // A piece that has come further has more to lose.
  total += (threats(state, from) * (from + 8) - threats(state, to) * (to + 8)) * 0.35;
  const square = trackSquare(state.corners[state.turn], to);
  if (square === null || SAFE.includes(square)) total += 4;
  return total + to / 20;
};

export const chooseMove = (state: LudoState, difficulty: Difficulty) => {
  if (state.roll === null) return ROLL;
  const choices = movablePieces(state);
  if (difficulty === 'Easy') return pickRandom(choices);
  const scored = choices.map((piece) => ({ piece, value: score(state, piece, difficulty === 'Hard') }));
  return scored.reduce((best, next) => (next.value > best.value ? next : best)).piece;
};
