import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <circle cx="120" cy="85" r="76" fill="#17213c" />
    <path d="M115 80V18a67 67 0 0 0-62 62z" fill="#3fd08c" />
    <path d="M125 80h62a67 67 0 0 0-62-62z" fill="#ff6259" />
    <path d="M115 90H53a67 67 0 0 0 62 62z" fill="#ffc531" />
    <path d="M125 90v62a67 67 0 0 0 62-62z" fill="#ffffff" />
  </svg>
);

export const colorEcho: GameDefinition = {
  slug: 'color-echo',
  title: 'Color Echo',
  blurb: 'Watch the lights. Play them back.',
  color: '#8f6bff',
  Cover,
  modes: ['solo'],
  rules: {
    goal: 'Repeat the pattern for as many rounds as you can.',
    steps: [
      'Watch which colors light up, and in what order.',
      'Press the colors in the same order.',
      'Each round adds one more color and goes a little faster.',
      'One wrong press ends the game.',
    ],
    tips: ['Say the colors in your head as they light up.'],
  },
  Play: lazy(() => import('./ColorEcho')),
};
