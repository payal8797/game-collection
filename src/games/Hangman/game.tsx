import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true" fill="none" stroke="#17213c" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M40 148h64M60 148V24h62v18" />
    <circle cx="122" cy="58" r="15" />
    <path d="M122 73v34m0-24-18 12m18-12 18 12" />
    <path d="M152 148h18M184 148h18" stroke="#fff" />
  </svg>
);

export const hangman: GameDefinition = {
  slug: 'hangman',
  title: 'Hangman',
  blurb: 'Pick a word. Watch your friend sweat.',
  color: '#ff9cc2',
  Cover,
  modes: ['local'],
  rules: {
    goal: 'Player 1 hides a word. Player 2 guesses it before the drawing is finished.',
    steps: [
      'Player 1 types a secret word or phrase while Player 2 looks away.',
      'Player 2 guesses one letter at a time.',
      'A correct letter appears everywhere it’s used. Spaces and punctuation are shown from the start.',
      'Each wrong letter adds to the drawing. Six wrong guesses and Player 1 wins.',
    ],
  },
  Play: lazy(() => import('./Hangman')),
};
