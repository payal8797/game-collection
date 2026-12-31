import type { GroupEngine } from '../useGroupGame';
import { chooseMove } from './bot';
import { newGame, play, type EightsState } from './logic';

export const engine: GroupEngine<EightsState> = {
  start: newGame,
  turn: ({ turn, winners }) => (winners ? null : turn),
  play,
  chooseMove,
};
