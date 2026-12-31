import { dieAt } from '../random';
import type { GroupSetup } from '../types';

export const TRACK = 52;
export const YARD = -1;
/** Steps from leaving the yard to reaching home. The last five before it are the player's own colored lane. */
export const HOME = 56;
const LANE_START = 51;
/** Moves 0 to 3 pick a piece. This one rolls. */
export const ROLL = 9;

/** Nobody can be captured on these: each color's first square, and the stars. */
export const SAFE = [0, 8, 13, 21, 26, 34, 39, 47];

export interface LudoState {
  seed: number;
  /** Which corner each player has. */
  corners: number[];
  /** Steps taken by each piece of each player, from YARD to HOME. */
  pieces: number[][];
  turn: number;
  /** Waiting to be used, or null when it's time to roll. */
  roll: number | null;
  rolls: number;
  /** Sixes rolled in a row by this player. */
  sixes: number;
  last: { player: number; roll: number; event: 'moved' | 'captured' | 'home' | 'stuck' | 'three sixes' } | null;
  winner: number | null;
}

export const newGame = ({ players, first, options }: GroupSetup, seed: number): LudoState => ({
  seed,
  // Two players sit opposite each other.
  corners: players.length === 2 ? [0, 2] : players.map((_, i) => i),
  pieces: players.map(() => Array<number>(options.pieces === '2 (quicker)' ? 2 : 4).fill(YARD)),
  turn: first,
  roll: null,
  rolls: 0,
  sixes: 0,
  last: null,
  winner: null,
});

/** The shared track square a piece is on, or null in the yard, its own lane or home. */
export const trackSquare = (corner: number, steps: number) =>
  steps === YARD || steps >= LANE_START ? null : (corner * 13 + steps) % TRACK;

export const target = (steps: number, roll: number): number | null => {
  if (steps === YARD) return roll === 6 ? 0 : null;
  return steps < HOME && steps + roll <= HOME ? steps + roll : null;
};

export const movablePieces = ({ pieces, turn, roll }: LudoState) =>
  roll === null ? [] : pieces[turn].flatMap((steps, i) => (target(steps, roll) === null ? [] : [i]));

/** Enemy pieces that landing here would send back. */
export const capturesAt = ({ pieces, corners, turn }: LudoState, steps: number): [player: number, piece: number][] => {
  const square = trackSquare(corners[turn], steps);
  if (square === null || SAFE.includes(square)) return [];
  return pieces.flatMap((own, player) =>
    player === turn ? [] : own.flatMap((other, i): [number, number][] => (trackSquare(corners[player], other) === square ? [[player, i]] : [])),
  );
};

const nextTurn = (state: LudoState): LudoState => ({
  ...state,
  turn: (state.turn + 1) % state.pieces.length,
  roll: null,
  sixes: 0,
});

const movePiece = (state: LudoState, piece: number): LudoState => {
  const { turn, roll, pieces } = state;
  const to = target(pieces[turn][piece], roll!)!;
  const captured = capturesAt(state, to);
  const moved = pieces.map((own, player) =>
    own.map((steps, i) => {
      if (player === turn) return i === piece ? to : steps;
      return captured.some(([p, c]) => p === player && c === i) ? YARD : steps;
    }),
  );
  const next: LudoState = {
    ...state,
    pieces: moved,
    roll: null,
    last: { player: turn, roll: roll!, event: captured.length ? 'captured' : to === HOME ? 'home' : 'moved' },
    winner: moved[turn].every((steps) => steps === HOME) ? turn : null,
  };
  const again = roll === 6 || captured.length > 0 || to === HOME;
  return again || next.winner !== null ? next : nextTurn(next);
};

export const play = (state: LudoState, move: number): LudoState | null => {
  if (state.winner !== null) return null;
  if (state.roll !== null) return movablePieces(state).includes(move) ? movePiece(state, move) : null;
  if (move !== ROLL) return null;

  const roll = dieAt(state.seed, state.rolls);
  const sixes = roll === 6 ? state.sixes + 1 : 0;
  const rolled = { ...state, roll, sixes, rolls: state.rolls + 1 };
  if (sixes === 3) return nextTurn({ ...rolled, last: { player: state.turn, roll, event: 'three sixes' } });

  const choices = movablePieces(rolled);
  if (choices.length === 0) {
    const stuck: LudoState = { ...rolled, last: { player: state.turn, roll, event: 'stuck' } };
    return roll === 6 ? { ...stuck, roll: null } : nextTurn(stuck);
  }
  // With nothing to decide, the piece moves by itself.
  const spots = new Set(choices.map((piece) => rolled.pieces[state.turn][piece]));
  return spots.size === 1 ? movePiece(rolled, choices[0]) : rolled;
};
