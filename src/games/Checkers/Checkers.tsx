import { useState } from 'react';
import Status from '../../components/Status';
import { turnText, winText } from '../players';
import type { GameProps } from '../types';
import { useTurnGame } from '../useTurnGame';
import { engine, isDraw } from './engine';
import styles from './Checkers.module.css';

const COLORS = ['red', 'white'];

const Checkers = ({ setup, online }: GameProps) => {
  const { state, turn, canPlay, play, seat } = useTurnGame(engine, setup, online);
  const { board, moves, lastMove } = state;
  /** The squares picked so far: a piece, then each landing of a multiple jump. */
  const [path, setPath] = useState<number[]>([]);

  const squares = Array.from({ length: 64 }, (_, i) => (seat === 1 ? 63 - i : i));
  const matching = canPlay && path.length ? moves.filter((move) => path.every((square, i) => move.path[i] === square)) : [];
  const nextSquares = matching.map((move) => move.path[path.length]);
  const movable = canPlay ? moves.map((move) => move.path[0]) : [];

  const pick = (square: number) => {
    if (!canPlay) return;
    if (!nextSquares.includes(square)) {
      setPath(movable.includes(square) && square !== path[0] ? [square] : []);
      return;
    }
    const next = [...path, square];
    const finished = moves.findIndex((move) => move.path.length === next.length && move.path.every((step, i) => step === next[i]));
    if (finished >= 0) {
      play(finished);
      setPath([]);
    } else setPath(next);
  };

  const mustCapture = canPlay && moves[0]?.captured.length > 0;
  const status =
    turn !== null
      ? `${turnText(setup.players[turn])} (${COLORS[turn]})${mustCapture ? '. You must capture' : ''}`
      : isDraw(state)
        ? 'It’s a draw!'
        : winText(setup.players[state.turn === 0 ? 1 : 0]);

  // While choosing a multiple jump, the piece is shown where it has got to.
  const shown = [...board];
  if (canPlay && path.length > 1) {
    shown[path[path.length - 1]] = board[path[0]];
    shown[path[0]] = 0;
  }

  return (
    <>
      <Status over={turn === null}>{status}</Status>
      <div className={styles.board}>
        {squares.map((square) => {
          const row = square >> 3;
          const col = square & 7;
          const dark = (row + col) % 2 === 1;
          const piece = shown[square];
          const target = nextSquares.includes(square);
          const description = piece ? `${piece > 0 ? 'red' : 'white'} ${Math.abs(piece) === 2 ? 'king' : 'piece'}` : 'empty';
          if (!dark) return <span key={square} className={styles.light} />;
          return (
            <button
              key={square}
              type="button"
              className={styles.square}
              data-last={lastMove?.path.includes(square) || undefined}
              data-target={target || undefined}
              data-movable={(!path.length && movable.includes(square)) || undefined}
              data-selected={(canPlay && path.length > 0 && square === path[path.length - 1]) || undefined}
              aria-label={`Row ${row + 1}, column ${col + 1}: ${description}${target ? ', can move here' : ''}`}
              onClick={() => pick(square)}
            >
              {piece !== 0 && (
                <span className={styles.piece} data-color={piece > 0 ? 'red' : 'white'}>
                  {Math.abs(piece) === 2 && (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M3 7l4.5 5L12 4l4.5 8L21 7l-2 12H5z" fill="currentColor" />
                    </svg>
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
};

export default Checkers;
