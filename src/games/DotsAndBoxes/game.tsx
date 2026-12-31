import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <path d="M70 35h50v50H70z" fill="#ffc531" />
    <path d="M70 35h50v50H70zM120 85h50v50M70 85v50" fill="none" stroke="#fff" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" />
    <g fill="#17213c">
      {[35, 85, 135].flatMap((y) => [70, 120, 170].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="9" />))}
    </g>
  </svg>
);

export const dotsAndBoxes: GameDefinition = {
  slug: 'dots-and-boxes',
  title: 'Dots and Boxes',
  blurb: 'Draw lines, close boxes, go again.',
  color: '#8f6bff',
  Cover,
  modes: ['bot', 'online', 'local'],
  options: [{ id: 'size', label: 'Board size', choices: ['3 × 3', '4 × 4', '5 × 5'] }],
  rules: {
    goal: 'Close more boxes than your opponent.',
    steps: [
      'Take turns drawing a line between two neighboring dots.',
      'Draw the fourth side of a box and it’s yours.',
      'Each time you close a box, you go again.',
      'When every line is drawn, whoever has the most boxes wins.',
    ],
    tips: ['Avoid drawing the third side of a box: it hands that box to your opponent.'],
  },
  Play: lazy(() => import('./DotsAndBoxes')),
};
