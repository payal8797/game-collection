import { fourInARow } from './FourInARow/game';
import { hangman } from './Hangman/game';
import { memoryMatch } from './MemoryMatch/game';
import { ticTacToe } from './TicTacToe/game';
import type { GameDefinition } from './types';

/** Every game on the site, in home page order. Add new games here. */
export const games: GameDefinition[] = [ticTacToe, fourInARow, memoryMatch, hangman];

export const findGame = (slug?: string) => games.find((game) => game.slug === slug);
