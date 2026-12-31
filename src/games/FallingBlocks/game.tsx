import { lazy } from 'react';
import type { GameDefinition } from '../types';

const SQUARES: [number, number, string][] = [
  [2, 0, '#a98bff'], [1, 1, '#a98bff'], [2, 1, '#a98bff'], [3, 1, '#a98bff'],
  [0, 3, '#ffc531'], [1, 3, '#ffc531'], [0, 4, '#ffc531'], [1, 4, '#ffc531'],
  [2, 4, '#ff6259'], [3, 4, '#ff6259'], [3, 3, '#ff6259'],
  [5, 2, '#4fd1e8'], [5, 3, '#4fd1e8'], [5, 4, '#4fd1e8'], [6, 4, '#4fd1e8'],
];

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    {SQUARES.map(([x, y, fill]) => (
      <rect key={`${x}-${y}`} x={16 + x * 30} y={12 + y * 30} width="28" height="28" rx="4" fill={fill} />
    ))}
  </svg>
);

export const fallingBlocks: GameDefinition = {
  slug: 'falling-blocks',
  title: 'Falling Blocks',
  blurb: 'Fit the pieces, clear the lines.',
  color: '#2b3a67',
  Cover,
  modes: ['solo'],
  rules: {
    goal: 'Clear as many lines as you can before the stack reaches the top.',
    steps: [
      'Move with the left and right arrows. Press up to rotate and down to go faster.',
      'Press space to drop the piece straight to the outline.',
      'On a touchscreen, use the buttons under the board.',
      'Fill a whole row to clear it. Clearing several at once scores much more.',
      'Every 10 lines you go up a level and the pieces fall faster.',
    ],
  },
  Play: lazy(() => import('./FallingBlocks')),
};
