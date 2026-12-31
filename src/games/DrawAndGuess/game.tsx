import { lazy } from 'react';
import type { GroupGameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <rect x="34" y="20" width="172" height="126" rx="10" fill="#fff" />
    <path d="M62 122V84l34-28 34 28v38z" fill="none" stroke="#f0433a" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M88 122v-20h16v20" fill="none" stroke="#2f6bff" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
    <circle cx="168" cy="50" r="13" fill="none" stroke="#ffb700" strokeWidth="7" />
    <path d="M146 134l8-22 46-46 14 14-46 46z" fill="#ffc531" stroke="#17213c" strokeWidth="5" strokeLinejoin="round" />
    <path d="M146 134l4-11 7 7z" fill="#17213c" />
  </svg>
);

export const drawAndGuess: GroupGameDefinition = {
  slug: 'draw-and-guess',
  title: 'Draw and Guess',
  blurb: 'One draws. Everyone else shouts.',
  color: '#c9a6ff',
  Cover,
  modes: ['online', 'local'],
  seats: { table: 6, online: 8 },
  options: [{ id: 'rounds', label: 'How many turns does each player draw?', choices: ['1', '2', '3'] }],
  rules: {
    goal: 'Guess what the others draw, and draw things they can guess.',
    steps: [
      'When it’s your turn, pick one of three words. You have 80 seconds to draw it. No letters or numbers!',
      'Everyone else types guesses. Capitals and spaces don’t matter.',
      'The first to guess gets 3 points, the second 2, and everyone after that 1. The drawer gets 2 if anyone guesses it.',
      'The first letter appears when half the time is gone.',
      'On one device, people shout out their guesses. Press the name of whoever gets it first.',
      'Online, if someone takes too long to pick a word, the others can skip them.',
    ],
  },
  Play: lazy(() => import('./DrawAndGuess')),
};
