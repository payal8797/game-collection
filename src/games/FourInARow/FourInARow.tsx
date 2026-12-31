import type { CSSProperties } from 'react';
import Status from '../../components/Status';
import { turnText, winText } from '../players';
import type { GameProps } from '../types';
import { useTurnGame } from '../useTurnGame';
import { DISCS, engine } from './engine';
import { COLS, landingRow, winningCells } from './logic';
import styles from './FourInARow.module.css';

const FourInARow = ({ setup, online }: GameProps) => {
  const { state, turn, canPlay, play } = useTurnGame(engine, setup, online);
  const { board, lastMove } = state;
  const winners = lastMove && winningCells(board, lastMove);

  const status = winners
    ? winText(setup.players[DISCS.indexOf(board[winners[0][0]][winners[0][1]]!)])
    : turn === null
      ? 'It’s a draw!'
      : `${turnText(setup.players[turn])} (${DISCS[turn].toLowerCase()})`;

  return (
    <>
      <Status over={turn === null}>{status}</Status>
      <div className={styles.board}>
        {Array.from({ length: COLS }, (_, col) => {
          const discs = board.map((row) => row[col]);
          return (
            <button
              key={col}
              type="button"
              className={styles.column}
              aria-label={`Column ${col + 1}, top to bottom: ${discs.map((disc) => disc ?? 'empty').join(', ')}`}
              aria-disabled={!canPlay || landingRow(board, col) < 0}
              onClick={() => play(col)}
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
