import { brickBreaker } from './BrickBreaker/game';
import { checkers } from './Checkers/game';
import { chess } from './Chess/game';
import { colorEcho } from './ColorEcho/game';
import { crazyEights } from './CrazyEights/game';
import { dotsAndBoxes } from './DotsAndBoxes/game';
import { drawAndGuess } from './DrawAndGuess/game';
import { fallingBlocks } from './FallingBlocks/game';
import { fourInARow } from './FourInARow/game';
import { game2048 } from './Game2048/game';
import { gomoku } from './Gomoku/game';
import { hangman } from './Hangman/game';
import { ludo } from './Ludo/game';
import { mancala } from './Mancala/game';
import { memoryMatch } from './MemoryMatch/game';
import { minesweeper } from './Minesweeper/game';
import { reversi } from './Reversi/game';
import { rockPaperScissors } from './RockPaperScissors/game';
import { seaBattle } from './SeaBattle/game';
import { slidingPuzzle } from './SlidingPuzzle/game';
import { snake } from './Snake/game';
import { snakesAndLadders } from './SnakesAndLadders/game';
import { solitaire } from './Solitaire/game';
import { sudoku } from './Sudoku/game';
import { ticTacToe } from './TicTacToe/game';
import type { AnyGame } from './types';
import { typingRace } from './TypingRace/game';
import { ultimateTicTacToe } from './UltimateTicTacToe/game';
import { wordGuess } from './WordGuess/game';

/** Every game on the site, in home page order. Add new games here. */
export const games: AnyGame[] = [
  ticTacToe,
  fourInARow,
  ludo,
  chess,
  checkers,
  drawAndGuess,
  seaBattle,
  crazyEights,
  snakesAndLadders,
  typingRace,
  dotsAndBoxes,
  reversi,
  gomoku,
  mancala,
  ultimateTicTacToe,
  rockPaperScissors,
  solitaire,
  hangman,
  wordGuess,
  snake,
  fallingBlocks,
  brickBreaker,
  minesweeper,
  game2048,
  sudoku,
  colorEcho,
  memoryMatch,
  slidingPuzzle,
];

export const findGame = (slug?: string) => games.find((game) => game.slug === slug);
