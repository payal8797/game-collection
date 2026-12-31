import { lazy } from 'react';
import type { GameDefinition } from '../types';

const ROWS = [
  { y: 26, letters: 'WORD', fills: ['#17213c', '#5fe0a1', '#17213c', '#ffffff'] },
  { y: 90, letters: 'GAME', fills: ['#5fe0a1', '#5fe0a1', '#5fe0a1', '#5fe0a1'] },
];

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true" fontFamily="'Lilita One', sans-serif" fontSize="34" textAnchor="middle">
    {ROWS.flatMap(({ y, letters, fills }) =>
      [...letters].map((letter, i) => (
        <g key={`${y}-${letter}`}>
          <rect x={13 + i * 55} y={y} width="49" height="54" rx="8" fill={fills[i]} />
          <text x={37.5 + i * 55} y={y + 39} fill={fills[i] === '#17213c' ? '#fff' : '#17213c'}>
            {letter}
          </text>
        </g>
      )),
    )}
  </svg>
);

export const wordGuess: GameDefinition = {
  slug: 'word-guess',
  title: 'Word Guess',
  blurb: 'One five-letter word. Six tries.',
  color: '#ffc531',
  Cover,
  modes: ['solo'],
  options: [{ id: 'word', label: 'Which word?', choices: ['Today’s word', 'Random word'] }],
  rules: {
    goal: 'Find the five-letter word in six guesses.',
    steps: [
      'Type a real five-letter word and press Enter.',
      'Green means the letter is in the right place.',
      'Yellow means the letter is in the word, but somewhere else.',
      'Dark means the letter isn’t in the word, or not as many times as you used it.',
      'Today’s word is the same for everyone, so you can compare results with friends.',
    ],
  },
  Play: lazy(() => import('./WordGuess')),
};
