import type { ReactNode } from 'react';
import { BISHOP, KING, KNIGHT, PAWN, QUEEN, ROOK } from './logic';

const SHAPES: Record<number, ReactNode> = {
  [PAWN]: (
    <>
      <path d="M18 19h9l-2 3c0 5 3 8 5 12H15c2-4 5-7 5-12z" />
      <circle cx="22.5" cy="14" r="5.8" />
    </>
  ),
  [KNIGHT]: (
    <>
      <path d="M14 34c0-8 7-10 7.5-16l-6.5 4c-2.5 1.5-5-1-3.5-3.5L17 10l1.5-4.5 3.5 3c8.5 0 12.5 7 12.5 15V34z" />
      <circle cx="20" cy="14" r="1.3" className="detail" />
    </>
  ),
  [BISHOP]: (
    <>
      <circle cx="22.5" cy="7.5" r="2.5" />
      <path d="M22.5 10c6 5 8 9 8 13.5 0 4-3 5.5-4 6.5l2.5 4H16l2.5-4c-1-1-4-2.5-4-6.5 0-4.5 2-8.5 8-13.5z" />
      <path d="M22.5 16v8m-3.5-4h7" className="line" />
    </>
  ),
  [ROOK]: <path d="M12 9h5v3.5h3V9h5v3.5h3V9h5v8l-3.5 3v10l3 4h-19l3-4V20L12 17z" />,
  [QUEEN]: (
    <>
      <path d="M9 14l5.5 9L16 11l6.5 11L29 11l1.5 12L36 14l-3.5 16 1.5 4H11l1.5-4z" />
      {[[9, 12.5], [16, 9.5], [22.5, 8.5], [29, 9.5], [36, 12.5]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.3" />
      ))}
    </>
  ),
  [KING]: (
    <>
      <path d="M22.5 4.5v9M18.5 8h8" className="line heavy" />
      <path d="M22.5 15c3-4 12-4 12 3.5 0 5-4 7.5-5 11.5l1.5 4H14l1.5-4c-1-4-5-6.5-5-11.5C10.5 11 19.5 11 22.5 15z" />
      <path d="M22.5 16v13" className="line" />
    </>
  ),
};

/** `piece` is positive for white and negative for black. */
const PieceIcon = ({ piece, className }: { piece: number; className?: string }) => (
  <svg viewBox="0 0 45 45" aria-hidden="true" className={className} data-color={piece > 0 ? 'white' : 'black'}>
    {SHAPES[Math.abs(piece)]}
    <rect x="10.5" y="34" width="24" height="5" rx="2" />
  </svg>
);

export default PieceIcon;
