import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <path d="M95 20v130M145 20v130M55 60h130M55 110h130" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
    <path d="m63 28 22 22m0-22L63 50m46 23 22 22m0-22-22 22m46 27 22 22m0-22-22 22" stroke="#17213c" strokeWidth="9" strokeLinecap="round" />
    <g fill="none" stroke="#ffc531" strokeWidth="9">
      <circle cx="166" cy="38" r="12" />
      <circle cx="74" cy="132" r="12" />
    </g>
  </svg>
);

export const ticTacToe: GameDefinition = {
  slug: 'tic-tac-toe',
  title: 'Tic Tac Toe',
  blurb: 'Three in a row, over in a minute.',
  color: '#2f6bff',
  Cover,
  modes: ['bot', 'online', 'local'],
  options: [{ id: 'mark', label: 'Player 1 plays as', ownLabel: 'You play as', choices: ['X', 'O'] }],
  rules: {
    goal: 'Be the first to get three of your marks in a row.',
    steps: [
      'Pick X or O. Player 1 goes first, or choose who starts when you play the bot.',
      'Take turns placing a mark in an empty square.',
      'Three in a row wins: across, down or diagonally.',
      'If every square is filled and nobody has three in a row, it’s a draw.',
    ],
    tips: ['Start in the center or a corner.', 'Block your opponent when they have two in a row.'],
  },
  Play: lazy(() => import('./TicTacToe')),
};
