import { useState, type CSSProperties } from 'react';
import Status from '../../components/Status';
import { turnText, winText } from '../players';
import type { GameProps } from '../types';
import { useBotTurn } from '../useBotTurn';
import { chooseColumn } from './bot';
import { COLS, dropDisc, emptyBoard, isFull, landingRow, winningCells, type Cell, type Disc } from './logic';
import styles from './FourInARow.module.css';

const DISCS: [Disc, Disc] = ['Red', 'Yellow'];

const FourInARow = ({ setup }: GameProps) => {
  const [board, setBoard] = useState(emptyBoard);
  const [turn, setTurn] = useState(setup.first);
  const [lastMove, setLastMove] = useState<Cell | null>(null);

  const winners = lastMove && winningCells(board, lastMove);
  const over = Boolean(winners) || isFull(board);

  const play = (col: number) => {
    const row = landingRow(board, col);
    if (over || row < 0) return;
    setBoard(dropDisc(board, col, DISCS[turn]));
    setLastMove([row, col]);
    setTurn(turn === 0 ? 1 : 0);
  };

  const botTurn = setup.mode === 'bot' && turn === 1 && !over;
  useBotTurn(botTurn, () => play(chooseColumn(board, DISCS[1], setup.difficulty)));

  const status = winners
    ? winText(setup.players[DISCS.indexOf(board[winners[0][0]][winners[0][1]]!)])
    : over
      ? 'It’s a draw!'
      : `${turnText(setup.players[turn])} (${DISCS[turn].toLowerCase()})`;

  return (
    <>
      <Status>{status}</Status>
      <div className={styles.board}>
        {Array.from({ length: COLS }, (_, col) => {
          const discs = board.map((row) => row[col]);
          return (
            <button
              key={col}
              type="button"
              className={styles.column}
              aria-label={`Column ${col + 1}, top to bottom: ${discs.map((disc) => disc ?? 'empty').join(', ')}`}
              aria-disabled={over || botTurn || landingRow(board, col) < 0}
              onClick={() => !botTurn && play(col)}
            >
              {discs.map((disc, row) => (
                <span key={row} className={styles.hole}>
                  {disc && (
                    <span
                      className={styles.disc}
                      data-disc={disc}
                      data-winning={winners?.some(([r, c]) => r === row && c === col) || undefined}
                      style={{ '--fall': row + 1 } as CSSProperties}
                    />
                  )}
                </span>
              ))}
            </button>
          );
        })}
      </div>
    </>
  );
};

export default FourInARow;
