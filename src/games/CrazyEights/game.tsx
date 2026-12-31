import { lazy } from 'react';
import type { GroupGameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <g stroke="#17213c" strokeWidth="4">
      <rect x="44" y="34" width="74" height="104" rx="9" fill="#fff" transform="rotate(-14 81 86)" />
      <rect x="122" y="34" width="74" height="104" rx="9" fill="#fff" transform="rotate(14 159 86)" />
      <rect x="82" y="26" width="76" height="108" rx="9" fill="#17213c" />
    </g>
    <text x="120" y="108" textAnchor="middle" fontFamily="'Lilita One', sans-serif" fontSize="84" fill="#ffc531">
      8
    </text>
  </svg>
);

export const crazyEights: GroupGameDefinition = {
  slug: 'crazy-eights',
  title: 'Crazy Eights',
  blurb: 'Match the card. Eights are wild.',
  color: '#ff9a62',
  Cover,
  modes: ['bot', 'online'],
  seats: { table: 4, online: 5 },
  rules: {
    goal: 'Be the first to get rid of all your cards.',
    steps: [
      'You start with seven cards each if there are two of you, or five each if there are more.',
      'Play a card with the same suit or the same number as the top card.',
      'Eights are wild. Play one at any time, then choose which suit comes next.',
      'If you can’t play, draw a card. If you can play now, do, or pass. If you still can’t, your turn ends.',
      'When the draw pile runs out, the used cards are shuffled again.',
      'If nobody can play or draw, the lowest hand wins. Eights count 50, pictures 10 and the rest their number.',
    ],
    tips: ['Save your eights for when you’re stuck.'],
  },
  Play: lazy(() => import('./CrazyEights')),
};
