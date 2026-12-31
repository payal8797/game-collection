import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <path d="M24 112l8-34 24-16 26 8 8 30-16 22H40z" fill="#17213c" />
    <path d="M94 40h48v78H94z" fill="#fff" />
    <path d="M103 58h30M103 72h30M103 86h20" stroke="#17213c" strokeWidth="4" strokeLinecap="round" />
    <path d="M166 40l34 62M210 40l-34 62" stroke="#17213c" strokeWidth="9" strokeLinecap="round" />
    <g fill="none" stroke="#ffc531" strokeWidth="8">
      <circle cx="170" cy="115" r="12" />
      <circle cx="206" cy="115" r="12" />
    </g>
  </svg>
);

export const rockPaperScissors: GameDefinition = {
  slug: 'rock-paper-scissors',
  title: 'Rock Paper Scissors',
  blurb: 'Settle it once and for all.',
  color: '#6fd3b0',
  Cover,
  modes: ['bot', 'online'],
  options: [{ id: 'target', label: 'First to', choices: ['3 wins', '5 wins', '10 wins'] }],
  skipSetup: ['difficulty', 'first'],
  rules: {
    goal: 'Be the first to win the number of rounds you chose.',
    steps: [
      'Pick rock, paper or scissors. Your opponent can’t see it until they’ve picked too.',
      'Rock beats scissors, scissors beats paper, and paper beats rock.',
      'If you both pick the same, nobody scores.',
    ],
  },
  Play: lazy(() => import('./RockPaperScissors')),
};
