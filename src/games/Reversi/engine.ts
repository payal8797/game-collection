import type { Engine } from '../useTurnGame';
import { chooseMove } from './bot';
import { flips, newGame, playMove, type ReversiState } from './logic';

export const engine: Engine<ReversiState> = {
  start: ({ first }) => newGame(first),
  turn: ({ turn, over }) => (over ? null : turn),
  play: (state, move) => (flips(state.discs, move, state.turn).length ? playMove(state, move) : null),
  chooseMove: ({ discs, turn }, difficulty) => chooseMove(discs, turn, difficulty),
};
