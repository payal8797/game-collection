import Status from '../../components/Status';
import { turnText, winText } from '../players';
import type { GameProps } from '../types';
import { useTurnGame } from '../useTurnGame';
import { engine } from './engine';
import { canPlayAt } from './logic';
import styles from './UltimateTicTacToe.module.css';

const MARKS = ['X', 'O'];

const UltimateTicTacToe = ({ setup, online }: GameProps) => {
  const { state, turn, canPlay, play } = useTurnGame(engine, setup, online);
  const { squares, boards, target, winner, lastMove } = state;

  const status =
    turn !== null
      ? `${turnText(setup.players[turn])} (${MARKS[turn]})${target === null && lastMove !== null ? ': any board' : ''}`
      : winner === 'draw'
        ? 'It’s a draw!'
        : winText(setup.players[winner!]);

  return (
    <>
      <Status over={turn === null}>{status}</Status>
      <div className={styles.board}>
        {boards.map((result, board) => (
          <div
            key={board}
            className={styles.small}
            data-open={(turn !== null && result === null && (target === null || target === board)) || undefined}
            data-result={result === null ? undefined : result === 'draw' ? 'draw' : MARKS[result]}
          >
            {squares.slice(board * 9, board * 9 + 9).map((owner, index) => {
              const move = board * 9 + index;
              const playable = canPlay && canPlayAt(state, move);
              return (
                <button
                  key={move}
                  type="button"
                  data-mark={owner === null ? undefined : MARKS[owner]}
                  data-last={move === lastMove || undefined}
                  aria-label={`Board ${board + 1}, square ${index + 1}: ${owner === null ? 'empty' : MARKS[owner]}`}
                  aria-disabled={!playable}
                  onClick={() => play(move)}
                >
                  {owner !== null && MARKS[owner]}
                </button>
              );
            })}
            {result !== null && result !== 'draw' && (
              <span className={styles.winner} role="img" aria-label={`Board ${board + 1} won by ${MARKS[result]}`}>
                {MARKS[result]}
              </span>
            )}
          </div>
        ))}
      </div>
    </>
  );
};

export default UltimateTicTacToe;
