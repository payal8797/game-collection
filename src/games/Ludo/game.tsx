import { lazy } from 'react';
import type { GroupGameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <rect x="50" y="15" width="140" height="140" rx="14" fill="#fff" />
    <rect x="50" y="15" width="56" height="56" rx="14" fill="#f0433a" />
    <rect x="134" y="15" width="56" height="56" rx="14" fill="#2fb872" />
    <rect x="134" y="99" width="56" height="56" rx="14" fill="#ffc531" />
    <rect x="50" y="99" width="56" height="56" rx="14" fill="#2f6bff" />
    <path d="M106 71v28l14-14z" fill="#f0433a" />
    <path d="M106 71h28l-14 14z" fill="#2fb872" />
    <path d="M134 71v28l-14-14z" fill="#ffc531" />
    <path d="M106 99h28l-14-14z" fill="#2f6bff" />
    <g stroke="#17213c" strokeWidth="4">
      <circle cx="78" cy="43" r="13" fill="#fff" />
      <circle cx="162" cy="43" r="13" fill="#fff" />
      <circle cx="162" cy="127" r="13" fill="#fff" />
      <circle cx="78" cy="127" r="13" fill="#fff" />
      <circle cx="120" cy="36" r="10" fill="#f0433a" />
    </g>
  </svg>
);

export const ludo: GroupGameDefinition = {
  slug: 'ludo',
  title: 'Ludo',
  blurb: 'Race home. Send others back.',
  color: '#7fc4ff',
  Cover,
  modes: ['bot', 'online', 'local'],
  seats: { table: 4, online: 4 },
  options: [{ id: 'pieces', label: 'Pieces each', choices: ['4', '2 (quicker)'] }],
  rules: {
    goal: 'Be the first to bring all your pieces home.',
    steps: [
      'Roll the die, then pick a piece to move. If only one move is possible, it’s made for you.',
      'You need a six to bring a piece out of the yard.',
      'Pieces go around the board clockwise, then up their own colored lane. You need the exact number to get home.',
      'Land on another player’s piece to send it back to its yard. Pieces on a star or a colored starting square are safe.',
      'You roll again after a six, after sending a piece back, and after getting a piece home. Three sixes in a row ends your turn.',
      'Online, if someone leaves, their pieces are played for them until they come back.',
    ],
  },
  Play: lazy(() => import('./Ludo')),
};
