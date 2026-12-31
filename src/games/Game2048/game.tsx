import { lazy } from 'react';
import type { GameDefinition } from '../types';

const TILES = [
  { x: 48, y: 13, value: 2, fill: '#ffffff' },
  { x: 124, y: 13, value: 0, fill: '#ffc531' },
  { x: 48, y: 89, value: 4, fill: '#ff9cc2' },
  { x: 124, y: 89, value: 8, fill: '#ffeab8' },
];

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true" fontFamily="'Lilita One', sans-serif" fontSize="46" textAnchor="middle">
    {TILES.map(({ x, y, value, fill }) => (
      <g key={value}>
        <rect x={x} y={y} width="68" height="68" rx="10" fill={fill} />
        <text x={x + 34} y={y + 50} fill="#17213c">
          {value}
        </text>
      </g>
    ))}
  </svg>
);

export const game2048: GameDefinition = {
  slug: '2048',
  title: '2048',
  blurb: 'Slide, merge, double, repeat.',
  color: '#ff8a3d',
  Cover,
  modes: ['solo'],
  rules: {
    goal: 'Merge tiles until you make one worth 2048.',
    steps: [
      'Swipe, or press an arrow key, to slide every tile that way.',
      'Two tiles with the same number merge into one worth double.',
      'A new tile appears after each move.',
      'Each merge adds the new tile’s number to your score. The game ends when nothing can move.',
    ],
    tips: ['Keep your biggest tile in a corner.'],
  },
  Play: lazy(() => import('./Game2048')),
};
