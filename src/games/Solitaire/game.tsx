import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <g stroke="#17213c" strokeWidth="4">
      <rect x="40" y="18" width="70" height="98" rx="9" fill="#2f55c8" />
      <rect x="85" y="34" width="70" height="98" rx="9" fill="#fff" />
      <rect x="130" y="50" width="70" height="98" rx="9" fill="#fff" />
    </g>
    <g fontFamily="'Lilita One', sans-serif" fontSize="26">
      <text x="94" y="62" fill="#17213c">
        Q
      </text>
      <text x="139" y="79" fill="#d9261c">
        A
      </text>
    </g>
    <path d="M165 136c-13-12-24-20-24-32a12.5 12.5 0 0 1 24-5 12.5 12.5 0 0 1 24 5c0 12-11 20-24 32z" fill="#d9261c" />
  </svg>
);

export const solitaire: GameDefinition = {
  slug: 'solitaire',
  title: 'Solitaire',
  blurb: 'The classic. Ace to king.',
  color: '#4fc49a',
  Cover,
  modes: ['solo'],
  options: [{ id: 'draw', label: 'Draw how many cards at a time?', choices: ['1 card', '3 cards'] }],
  rules: {
    goal: 'Build all four suits from ace to king in the top right.',
    steps: [
      'In the seven piles, place cards in descending order, switching between red and black. A black 6 goes on a red 7.',
      'Drag cards, or pick one and then pick where it goes. You can move several face-up cards together.',
      'Double-click a card to send it straight to its suit.',
      'Only a king can go in an empty pile.',
      'Pick the stock in the top left to turn over new cards. You can go through it as often as you like.',
    ],
    tips: ['Uncover the face-down cards first.', 'Not every deal can be won. Undo is there if you want to try another way.'],
  },
  Play: lazy(() => import('./Solitaire')),
};
