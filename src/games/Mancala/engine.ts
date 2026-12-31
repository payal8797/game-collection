import type { Engine } from '../useTurnGame';
import { choosePit } from './bot';
import { newGame, sow, type MancalaState } from './logic';

export const engine: Engine<MancalaState> = {
  start: ({ first }) => newGame(first),
  turn: ({ turn, over }) => (over ? null : turn),
  play: sow,
  chooseMove: choosePit,
};
