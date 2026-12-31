import type { Engine } from '../useTurnGame';
import { chooseShot } from './bot';
import { newSea, playSea, RESULTS, resolveShot, type SeaState, type Ship } from './logic';

/** `botFleet` is only used when playing the bot, to answer the player's shots. */
export const createEngine = (botFleet: Ship[]): Engine<SeaState> => ({
  start: ({ first }) => newSea(first),
  turn: ({ phase, turn }) => (phase === 'over' ? null : turn),
  play: playSea,
  chooseMove: ({ phase, shots, pending }, difficulty) => {
    if (phase === 'hiding') return 0;
    if (phase === 'answering') return RESULTS.indexOf(resolveShot(botFleet, shots[0], pending!));
    return chooseShot(shots[1], difficulty);
  },
});
