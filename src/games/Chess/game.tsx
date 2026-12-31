import { lazy } from 'react';
import type { GameDefinition } from '../types';

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    {Array.from({ length: 12 }, (_, i) => (
      <rect key={i} x={((i * 2) % 6) * 40 + (Math.floor(i / 3) % 2) * 40} y={Math.floor(i / 3) * 43} width="40" height="43" fill="#7fa98f" />
    ))}
    <g transform="translate(47 4) scale(3.5)" fill="#17213c">
      <path d="M14 34c0-8 7-10 7.5-16l-6.5 4c-2.5 1.5-5-1-3.5-3.5L17 10l1.5-4.5 3.5 3c8.5 0 12.5 7 12.5 15V34z" />
      <rect x="10.5" y="34" width="26" height="7" rx="2" />
      <circle cx="20" cy="14" r="1.5" fill="#fff" />
    </g>
  </svg>
);

export const chess: GameDefinition = {
  slug: 'chess',
  title: 'Chess',
  blurb: 'Corner the king. Mind your queen.',
  color: '#f3ecd8',
  Cover,
  modes: ['bot', 'online', 'local'],
  rules: {
    goal: 'Checkmate the other king: attack it so it has no way to escape.',
    steps: [
      'Whoever goes first has the white pieces.',
      'Pick a piece to see where it can go, then pick a square.',
      'Pawns move forward and capture diagonally. Rooks move straight, bishops diagonally, and queens both ways. Knights jump in an L. Kings move one square.',
      'To castle, move your king two squares toward a rook. Neither may have moved, and the king can’t be in, pass through or land in check.',
      'A pawn that reaches the far side becomes a queen, rook, bishop or knight.',
      'It’s a draw if a player has no legal move but isn’t in check, if a position comes up three times, after 50 moves each without a capture or pawn move, or if too few pieces are left to win.',
    ],
    tips: ['Bring out your knights and bishops early, and castle to keep your king safe.'],
  },
  Play: lazy(() => import('./Chess')),
};
