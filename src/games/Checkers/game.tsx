import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <path d="M0 0h60v57H0zM120 0h60v57h-60zM60 57h60v57H60zM180 57h60v57h-60zM0 114h60v56H0zM120 114h60v56h-60z" fill="#17213c" />
    <circle cx="150" cy="28" r="21" fill="#fff" />
    <circle cx="90" cy="85" r="21" fill="#fff" />
    <circle cx="30" cy="142" r="21" fill="#ffc531" />
    <circle cx="150" cy="142" r="21" fill="#ffc531" />
    <path d="M139 137l5 5 6-9 6 9 5-5-3 14h-16z" fill="#17213c" />
  </svg>
);

export const checkers: GameDefinition = {
  slug: 'checkers',
  title: 'Checkers',
  blurb: 'Jump their pieces. Crown your own.',
  color: '#f0433a',
  Cover,
  modes: ['bot', 'online', 'local'],
  rules: {
    goal: 'Capture every enemy piece, or leave them with no move.',
    steps: [
      'Player 1 has red and player 2, or the bot, has white.',
      'Pieces move one square diagonally forward. Pick a piece, then a yellow dot.',
      'Jump over an enemy piece to capture it. If you can jump again from there, you must keep going.',
      'If you can capture, you have to. Outlined pieces are the ones that can move.',
      'A piece that reaches the far side becomes a king, which can also move backward. That ends the turn.',
      'It’s a draw after 40 king moves each without a capture.',
    ],
    tips: ['Keep pieces on your back row to stop your opponent from getting kings.'],
  },
  Play: lazy(() => import('./Checkers')),
};
