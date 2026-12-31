import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <path d="M60 0v170M120 0v170M180 0v170M0 55h240M0 115h240" stroke="#17213c" strokeWidth="4" />
    <g fill="#17213c">
      <circle cx="90" cy="85" r="22" />
      <circle cx="150" cy="26" r="22" />
      <circle cx="210" cy="85" r="22" />
    </g>
    <g fill="#fff">
      <circle cx="90" cy="26" r="22" />
      <circle cx="150" cy="85" r="22" />
      <circle cx="90" cy="144" r="22" />
      <circle cx="30" cy="85" r="22" />
    </g>
  </svg>
);

export const reversi: GameDefinition = {
  slug: 'reversi',
  title: 'Reversi',
  blurb: 'Trap a line of discs to flip them.',
  color: '#25c281',
  Cover,
  modes: ['bot', 'online', 'local'],
  rules: {
    goal: 'Have the most discs when nobody can move.',
    steps: [
      'Player 1 has black and goes first. Player 2, or the bot, has white. Against the bot, you choose who starts.',
      'Place a disc so a straight line of the other color sits between it and another of your discs. Those discs become yours.',
      'You have to flip at least one disc. The small dots show where you can play.',
      'If you have no move, your turn is skipped.',
    ],
    tips: ['Corners can never be flipped, so grab them.', 'Avoid the squares next to an empty corner.'],
  },
  Play: lazy(() => import('./Reversi')),
};
