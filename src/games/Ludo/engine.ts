import type { GroupEngine } from '../useGroupGame';
import { chooseMove } from './bot';
import { newGame, play, type LudoState } from './logic';

export const engine: GroupEngine<LudoState> = {
  start: newGame,
  turn: ({ turn, winner }) => (winner === null ? turn : null),
  play,
  chooseMove,
};
