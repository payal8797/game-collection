import { createContext } from 'react';

interface Round {
  /** Starts another game with the same setup. */
  restart?: () => void;
  onOverChange?: (over: boolean) => void;
}

/** Lets a game's result offer another round, wherever the game is being played. */
export const RoundContext = createContext<Round>({});
