import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true" fontFamily="'Lilita One', sans-serif" fontSize="36" textAnchor="middle" fill="#17213c">
    <rect x="48" y="13" width="144" height="144" rx="8" fill="#fff" />
    <rect x="96" y="61" width="48" height="48" fill="#ffc531" />
    <path d="M96 13v144M144 13v144M48 61h144M48 109h144" stroke="#17213c" strokeWidth="4" />
    <text x="72" y="50">5</text>
    <text x="168" y="50">9</text>
    <text x="120" y="98">7</text>
    <text x="72" y="146">1</text>
    <text x="120" y="146">3</text>
  </svg>
);

export const sudoku: GameDefinition = {
  slug: 'sudoku',
  title: 'Sudoku',
  blurb: 'Nine numbers, no repeats, one answer.',
  color: '#ff6f61',
  Cover,
  modes: ['solo'],
  options: [{ id: 'level', label: 'Level', choices: ['Easy', 'Medium', 'Hard'] }],
  rules: {
    goal: 'Fill the grid so every row, column and 3 × 3 box has each number from 1 to 9.',
    steps: [
      'Pick a square, then a number. The arrow and number keys work too.',
      'Numbers that repeat in a row, column or box turn red.',
      'Turn on Notes, or press N, to pencil in small numbers you’re considering.',
      'Pick the same number again, or Erase, to clear a square.',
    ],
    tips: ['Every puzzle has exactly one solution, so you never have to guess.'],
  },
  Play: lazy(() => import('./Sudoku')),
};
