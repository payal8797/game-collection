import { lazy } from 'react';
import type { GameDefinition } from '../types';

const ROWS = [
  { y: 18, fill: '#f0433a', xs: [16, 69, 122, 175] },
  { y: 42, fill: '#17213c', xs: [16, 69, 175] },
  { y: 66, fill: '#ffffff', xs: [16, 69] },
];

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    {ROWS.flatMap(({ y, fill, xs }) => xs.map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="49" height="20" rx="4" fill={fill} />))}
    <path d="M110 138l36-62" stroke="#17213c" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />
    <circle cx="149" cy="71" r="9" fill="#17213c" />
    <rect x="72" y="144" width="76" height="12" rx="6" fill="#17213c" />
  </svg>
);

export const brickBreaker: GameDefinition = {
  slug: 'brick-breaker',
  title: 'Brick Breaker',
  blurb: 'Keep the ball up. Smash everything.',
  color: '#4fd1e8',
  Cover,
  modes: ['solo'],
  rules: {
    goal: 'Break every brick without losing all three balls.',
    steps: [
      'Move the paddle with your mouse or finger, or with the left and right arrows.',
      'Click, tap or press space to launch the ball.',
      'Where the ball lands on the paddle decides its angle.',
      'Each level is faster and has more bricks, which are worth more.',
    ],
  },
  Play: lazy(() => import('./BrickBreaker')),
};
