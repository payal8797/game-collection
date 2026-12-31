import type { Engine } from '../useTurnGame';
import { chooseSquare } from './bot';
import { newGame, playSquare, type UltimateState } from './logic';

export const engine: Engine<UltimateState> = {
  start: ({ first }) => newGame(first),
  turn: ({ turn, winner }) => (winner === null ? turn : null),
  play: playSquare,
  chooseMove: chooseSquare,
};
