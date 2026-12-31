import { lazy } from 'react';
import type { GroupGameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <g fill="#fff">
      <path d="M40 15h50v47H40zM140 15h50v47h-50zM90 62h50v47H90zM40 109h50v47H40zM140 109h50v47h-50z" />
    </g>
    <g stroke="#a2602a" strokeWidth="6" strokeLinecap="round">
      <path d="M62 148l40-122M84 154l40-122" />
      <path d="M69 128l22 7M77 104l22 7M85 80l22 7M93 56l22 7" />
    </g>
    <path d="M168 32c-34 14 24 34-4 54s26 34 0 62" fill="none" stroke="#17213c" strokeWidth="19" strokeLinecap="round" />
    <path d="M168 32c-34 14 24 34-4 54s26 34 0 62" fill="none" stroke="#f0433a" strokeWidth="12" strokeLinecap="round" />
    <ellipse cx="170" cy="31" rx="17" ry="13" fill="#f0433a" stroke="#17213c" strokeWidth="4" />
    <circle cx="165" cy="27" r="3.5" fill="#fff" />
    <circle cx="177" cy="27" r="3.5" fill="#fff" />
  </svg>
);

export const snakesAndLadders: GroupGameDefinition = {
  slug: 'snakes-and-ladders',
  title: 'Snakes and Ladders',
  blurb: 'Up the ladders, down the snakes.',
  color: '#b9e769',
  Cover,
  modes: ['bot', 'online', 'local'],
  seats: { table: 4, online: 6 },
  skipSetup: ['difficulty'],
  rules: {
    goal: 'Be the first to reach square 100.',
    steps: [
      'Everyone starts on square 1. Roll the die to move forward.',
      'Land at the bottom of a ladder to climb it. Land on a snake’s head to slide down to its tail.',
      'Roll a six to go again.',
      'You need the exact number to land on 100. If you roll too much, you stay where you are.',
      'Online, if someone leaves, the die is rolled for them until they come back.',
    ],
  },
  Play: lazy(() => import('./SnakesAndLadders')),
};
