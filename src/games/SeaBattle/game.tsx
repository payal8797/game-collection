import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <path d="M0 122c20-12 40-12 60 0s40 12 60 0 40-12 60 0 40 12 60 0v48H0z" fill="#17213c" />
    <path d="M38 88h164l-22 36c-16-8-36-10-60-2s-46 6-62-2z" fill="#fff" />
    <path d="M84 62h64v26H84zM104 38h26v24h-26z" fill="#ffc531" />
    <path d="M148 72h40M130 48h26" stroke="#17213c" strokeWidth="7" strokeLinecap="round" />
    <g fill="#17213c">
      <circle cx="98" cy="75" r="5" />
      <circle cx="116" cy="75" r="5" />
      <circle cx="134" cy="75" r="5" />
    </g>
  </svg>
);

export const seaBattle: GameDefinition = {
  slug: 'sea-battle',
  title: 'Sea Battle',
  blurb: 'Hide your fleet. Hunt down theirs.',
  color: '#4aa8d8',
  Cover,
  modes: ['bot', 'online'],
  rules: {
    goal: 'Sink all five enemy ships before yours are sunk.',
    steps: [
      'Arrange your ships, or shuffle them, then press Ready. Ships are 5, 4, 3, 3 and 2 squares long and can’t touch, even at corners.',
      'Take turns picking a square in the enemy’s waters.',
      'White dots are misses and orange squares are hits. A ship turns red when all its squares are hit.',
    ],
    tips: ['Once a ship sinks, skip the squares around it: no other ship can be there.'],
  },
  Play: lazy(() => import('./SeaBattle')),
};
