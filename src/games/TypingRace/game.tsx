import { lazy } from 'react';
import type { GroupGameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <rect x="26" y="78" width="188" height="76" rx="12" fill="#17213c" />
    <g fill="#fff">
      {[38, 63, 88, 113, 138, 163, 188].map((x) => (
        <rect key={x} x={x} y="89" width="16" height="15" rx="4" />
      ))}
      {[50, 75, 100, 125, 150, 175].map((x) => (
        <rect key={x} x={x} y="109" width="16" height="15" rx="4" />
      ))}
    </g>
    <rect x="75" y="130" width="90" height="13" rx="4" fill="#ffc531" />
    <path d="M26 30h188M26 54h188" stroke="#fff" strokeWidth="12" strokeLinecap="round" />
    <path d="M26 30h142" stroke="#f0433a" strokeWidth="12" strokeLinecap="round" />
    <path d="M26 54h96" stroke="#2f6bff" strokeWidth="12" strokeLinecap="round" />
  </svg>
);

export const typingRace: GroupGameDefinition = {
  slug: 'typing-race',
  title: 'Typing Race',
  blurb: 'Fast fingers win.',
  color: '#ff9cc2',
  Cover,
  modes: ['solo', 'bot', 'online'],
  seats: { table: 4, online: 6 },
  rules: {
    goal: 'Type the text faster than everyone else.',
    steps: [
      'Everyone gets the same text. Wait for the countdown, then type.',
      'Type each word exactly, including capitals and punctuation, then press space.',
      'If you make a mistake the letters turn red. Fix them to go on.',
      'WPM means words a minute, counting every five characters as a word.',
      'The race ends when everyone has finished, or after three minutes.',
    ],
  },
  Play: lazy(() => import('./TypingRace')),
};
