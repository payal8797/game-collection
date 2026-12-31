import { dotsAndBoxes } from './DotsAndBoxes/game';
import { fourInARow } from './FourInARow/game';
import { game2048 } from './Game2048/game';
import { gomoku } from './Gomoku/game';
import { hangman } from './Hangman/game';
import { memoryMatch } from './MemoryMatch/game';
import { minesweeper } from './Minesweeper/game';
import { reversi } from './Reversi/game';
import { slidingPuzzle } from './SlidingPuzzle/game';
import { ticTacToe } from './TicTacToe/game';
import type { GameDefinition } from './types';

/** Every game on the site, in home page order. Add new games here. */
export const games: GameDefinition[] = [
  ticTacToe,
  fourInARow,
  dotsAndBoxes,
  gomoku,
  reversi,
  hangman,
  memoryMatch,
  minesweeper,
  game2048,
  slidingPuzzle,
];

export const findGame = (slug?: string) => games.find((game) => game.slug === slug);
