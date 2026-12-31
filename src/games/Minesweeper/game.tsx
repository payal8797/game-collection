import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <path d="M120 22v126M57 85h126M75 40l90 90m0-90-90 90" stroke="#17213c" strokeWidth="10" strokeLinecap="round" />
    <circle cx="120" cy="85" r="44" fill="#17213c" />
    <circle cx="105" cy="70" r="10" fill="#fff" />
  </svg>
);

export const minesweeper: GameDefinition = {
  slug: 'minesweeper',
  title: 'Minesweeper',
  blurb: 'Clear the field. Trust the numbers.',
  color: '#9cc9ff',
  Cover,
  modes: ['solo'],
  options: [{ id: 'level', label: 'Level', choices: ['Easy', 'Medium', 'Hard'] }],
  rules: {
    goal: 'Open every square that doesn’t hide a mine.',
    steps: [
      'Pick a square to open it. Your first pick is always safe.',
      'A number tells you how many of the squares around it hide mines.',
      'Mark mines with a flag: right-click, or turn on “Place flags” and tap.',
      'Once a number has all its flags, pick it to open the other squares around it.',
    ],
  },
  Play: lazy(() => import('./Minesweeper')),
};
