import { useState } from 'react';
import Status from '../../components/Status';
import { turnText, winText } from '../players';
import type { GameProps } from '../types';
import { useTurnGame } from '../useTurnGame';
import { engine, playerToMove } from './engine';
import { BISHOP, fromSquare, inCheck, KNIGHT, promotion, QUEEN, ROOK, toSquare } from './logic';
import PieceIcon from './PieceIcon';
import styles from './Chess.module.css';

const PIECE_NAMES = ['', 'pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];
const DRAWS = {
  stalemate: 'Stalemate. It’s a draw!',
  repetition: 'Same position three times. It’s a draw!',
  fifty: 'Fifty quiet moves. It’s a draw!',
  material: 'Too few pieces to win. It’s a draw!',
};

const Chess = ({ setup, online }: GameProps) => {
  const { state, turn, canPlay, play, seat } = useTurnGame(engine, setup, online);
  const { position, moves, lastMove, white, result } = state;
  const { board, side } = position;
  const [selected, setSelected] = useState<number | null>(null);
  const [promoting, setPromoting] = useState<number | null>(null);

  // Each player sees their own pieces at the bottom.
  const flipped = seat !== null && seat !== white;
  const squares = Array.from({ length: 64 }, (_, i) => (flipped ? 63 - i : i));
  const targets = canPlay && selected !== null ? moves.filter((move) => fromSquare(move) === selected) : [];
  const check = inCheck(position);

  const move = (to: number, promoted = 0) => {
    play(moves.findIndex((m) => fromSquare(m) === selected && toSquare(m) === to && promotion(m) === promoted));
    setSelected(null);
    setPromoting(null);
  };

  const pick = (square: number) => {
    if (!canPlay) return;
    setPromoting(null);
    const options = targets.filter((m) => toSquare(m) === square);
    if (options.length > 1) setPromoting(square);
    else if (options.length) move(square);
    else setSelected(board[square] * side > 0 && square !== selected ? square : null);
  };

  const color = side === 1 ? 'white' : 'black';
  const status =
    turn !== null
      ? `${turnText(setup.players[turn])} (${color})${check ? '. Check!' : ''}`
      : result === 'checkmate'
        ? `Checkmate. ${winText(setup.players[playerToMove(state) === 0 ? 1 : 0])}`
        : DRAWS[result!];

  return (
    <>
      <Status over={turn === null}>{status}</Status>
      <div className={styles.board}>
        {squares.map((square) => {
          const piece = board[square];
          const name = `${'abcdefgh'[square & 7]}${8 - (square >> 3)}`;
          const target = targets.some((m) => toSquare(m) === square);
          return (
            <button
              key={square}
              type="button"
              className={styles.square}
              data-dark={((square >> 3) + square) % 2 === 1 || undefined}
              data-selected={canPlay && (square === selected || square === promoting) ? true : undefined}
              data-last={lastMove !== null && (fromSquare(lastMove) === square || toSquare(lastMove) === square) ? true : undefined}
              data-check={(check && piece === side * 6) || undefined}
              data-target={target ? (piece ? 'capture' : 'move') : undefined}
              aria-label={`${name}: ${piece ? `${piece > 0 ? 'white' : 'black'} ${PIECE_NAMES[Math.abs(piece)]}` : 'empty'}${
                target ? ', can move here' : ''
              }`}
              aria-pressed={canPlay && square === selected}
              onClick={() => pick(square)}
            >
              {piece !== 0 && <PieceIcon piece={piece} className={styles.piece} />}
            </button>
          );
        })}
      </div>
      {promoting !== null && canPlay && (
        <div className={styles.promotion} role="group" aria-label="Turn the pawn into">
          <span>Turn the pawn into:</span>
          {[QUEEN, ROOK, BISHOP, KNIGHT].map((kind) => (
            <button key={kind} type="button" aria-label={PIECE_NAMES[kind]} onClick={() => move(promoting, kind)}>
              <PieceIcon piece={kind * side} className={styles.piece} />
            </button>
          ))}
        </div>
      )}
    </>
  );
};

export default Chess;
