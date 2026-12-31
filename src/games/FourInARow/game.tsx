import { lazy } from 'react';
import type { GameDefinition } from '../types';

const DISCS = ['', '', '....r..', '...ry..', '..ryr..', '.ryyry.'];
const FILL: Record<string, string> = { r: '#f0433a', y: '#ffffff' };

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    {DISCS.flatMap((_, row) =>
      Array.from({ length: 7 }, (_, col) => (
        <circle key={`${row}-${col}`} cx={36 + col * 28} cy={16 + row * 28} r="11" fill={FILL[DISCS[row][col]] ?? '#d99a00'} />
      )),
    )}
  </svg>
);

export const fourInARow: GameDefinition = {
  slug: 'four-in-a-row',
  title: 'Four in a Row',
  blurb: 'Drop discs and line up four first.',
  color: '#ffc531',
  Cover,
  modes: ['bot', 'online', 'local'],
  rules: {
    goal: 'Be the first to line up four of your discs.',
    steps: [
      'Player 1 is red and goes first. Player 2, or the bot, is yellow. Against the bot, you choose who starts.',
      'Take turns choosing a column. Your disc falls to the lowest empty space.',
      'Four in a row wins: across, down or diagonally.',
      'If the board fills up with no winner, it’s a draw.',
    ],
    tips: ['The center column is part of the most possible lines.', 'Check what your move opens up directly above it.'],
  },
  Play: lazy(() => import('./FourInARow')),
};
