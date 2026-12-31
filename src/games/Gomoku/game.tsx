import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <path d="M40 0v170M80 0v170M120 0v170M160 0v170M200 0v170M0 25h240M0 65h240M0 105h240M0 145h240" stroke="#8a5c22" strokeWidth="3" />
    <g fill="#17213c">
      <circle cx="80" cy="145" r="17" />
      <circle cx="120" cy="105" r="17" />
      <circle cx="160" cy="65" r="17" />
      <circle cx="200" cy="25" r="17" />
    </g>
    <g fill="#fff">
      <circle cx="80" cy="65" r="17" />
      <circle cx="120" cy="65" r="17" />
      <circle cx="160" cy="105" r="17" />
    </g>
  </svg>
);

export const gomoku: GameDefinition = {
  slug: 'gomoku',
  title: 'Gomoku',
  blurb: 'Five in a row on a big board.',
  color: '#e8b46a',
  Cover,
  modes: ['bot', 'online', 'local'],
  rules: {
    goal: 'Be the first to get five of your stones in a row.',
    steps: [
      'Player 1 has black and goes first. Player 2, or the bot, has white. Against the bot, you choose who starts.',
      'Take turns placing a stone where two lines cross.',
      'Five or more in a row wins: across, down or diagonally.',
      'The red dot marks the latest stone.',
    ],
    tips: ['Three in a row with both ends open needs blocking right away.', 'Try to make two threats with one stone.'],
  },
  Play: lazy(() => import('./Gomoku')),
};
