import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true" fontFamily="'Lilita One', sans-serif" fontSize="46" textAnchor="middle" fill="#17213c">
    <rect x="42" y="7" width="156" height="156" rx="14" fill="#17213c" />
    <g fill="#fff">
      <rect x="50" y="15" width="67" height="67" rx="8" />
      <rect x="123" y="15" width="67" height="67" rx="8" />
      <rect x="65" y="88" width="67" height="67" rx="8" />
    </g>
    <text x="83" y="65">1</text>
    <text x="156" y="65">2</text>
    <text x="98" y="138">3</text>
  </svg>
);

export const slidingPuzzle: GameDefinition = {
  slug: 'sliding-puzzle',
  title: 'Sliding Puzzle',
  blurb: 'One gap. Get the numbers in order.',
  color: '#ff9cc2',
  Cover,
  modes: ['solo'],
  options: [{ id: 'size', label: 'Puzzle size', choices: ['3 × 3', '4 × 4', '5 × 5'] }],
  rules: {
    goal: 'Put the numbers in order, with the gap at the bottom right.',
    steps: [
      'Pick a tile in the same row or column as the gap to slide it over.',
      'Tiles between it and the gap slide too. That counts as one move.',
      'You can also use the arrow keys.',
    ],
    tips: ['Finish the top row first, then leave it alone.'],
  },
  Play: lazy(() => import('./SlidingPuzzle')),
};
