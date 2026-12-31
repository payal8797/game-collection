import type { Engine } from '../useTurnGame';
import { chooseLine } from './bot';
import { drawLine, isOver, newGame, type DotsState } from './logic';

export const engine: Engine<DotsState> = {
  start: ({ options, first }) => newGame(Number(options.size[0]), first),
  turn: (state) => (isOver(state) ? null : state.turn),
  play: (state, move) => (state.lines[move] === null ? drawLine(state, move) : null),
  chooseMove: chooseLine,
};
