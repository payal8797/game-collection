import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <path d="M35 135h70V85H60V38h85v55h30" fill="none" stroke="#128052" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="176" cy="87" r="4" fill="#fff" />
    <circle cx="176" cy="99" r="4" fill="#fff" />
    <circle cx="212" cy="93" r="12" fill="#f0433a" />
  </svg>
);

export const snake: GameDefinition = {
  slug: 'snake',
  title: 'Snake',
  blurb: 'Eat, grow, don’t bite yourself.',
  color: '#a8e6c1',
  Cover,
  modes: ['solo'],
  options: [{ id: 'speed', label: 'Speed', choices: ['Slow', 'Normal', 'Fast'], initial: 'Normal' }],
  rules: {
    goal: 'Eat as much as you can without crashing.',
    steps: [
      'Swipe, or press an arrow key, to turn. The snake never stops.',
      'Each bite makes it one square longer.',
      'Hitting a wall or your own body ends the game.',
      'Each speed keeps its own best score.',
    ],
  },
  Play: lazy(() => import('./Snake')),
};
