import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true" fill="none" strokeLinecap="round">
    <path d="M95 14v142M145 14v142M49 60h142M49 110h142" stroke="#fff" strokeWidth="7" />
    {[70, 120, 170].flatMap((x) =>
      [35, 85, 135].map((y) => (
        <path key={`${x}-${y}`} d={`M${x - 5} ${y - 14}v28M${x + 5} ${y - 14}v28M${x - 14} ${y - 5}h28M${x - 14} ${y + 5}h28`} stroke="#17213c" strokeWidth="2.5" />
      )),
    )}
    <path d="M104 69l32 32m0-32l-32 32" stroke="#ffc531" strokeWidth="11" />
  </svg>
);

export const ultimateTicTacToe: GameDefinition = {
  slug: 'ultimate-tic-tac-toe',
  title: 'Ultimate Tic Tac Toe',
  blurb: 'Nine boards. Your move picks theirs.',
  color: '#ff8a3d',
  Cover,
  modes: ['bot', 'online', 'local'],
  rules: {
    goal: 'Win three small boards in a row.',
    steps: [
      'Player 1 is X and player 2, or the bot, is O.',
      'Each big square holds a small Tic Tac Toe board. Win the small board to claim the big square.',
      'The square you pick decides where your opponent plays next. Pick a top-right square, and they must play in the top-right board.',
      'If that board is finished, they can play in any open board. Yellow shows where you can play.',
    ],
    tips: ['Before you win a small board, check where the move sends your opponent.'],
  },
  Play: lazy(() => import('./UltimateTicTacToe')),
};
