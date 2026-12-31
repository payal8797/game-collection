import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <g transform="rotate(-10 80 90)">
      <rect x="42" y="38" width="72" height="100" rx="9" fill="#fff" />
      <path d="m78 62 22 26-22 26-22-26z" fill="#17213c" />
    </g>
    <g transform="rotate(9 160 90)">
      <rect x="126" y="38" width="72" height="100" rx="9" fill="#fff" />
      <path d="m162 62 22 26-22 26-22-26z" fill="#17213c" />
    </g>
  </svg>
);

export const memoryMatch: GameDefinition = {
  slug: 'memory-match',
  title: 'Memory Match',
  blurb: 'Find every pair in as few moves as you can.',
  color: '#f0433a',
  Cover,
  modes: ['solo'],
  rules: {
    goal: 'Find all six pairs in as few moves as you can.',
    steps: [
      'Flip a card, then flip a second one.',
      'If they match, they stay face up.',
      'If they don’t, they flip back after a second, so remember where they are.',
      'Turning over two cards counts as one move.',
    ],
  },
  Play: lazy(() => import('./MemoryMatch')),
};
