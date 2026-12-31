import Status from '../../components/Status';
import { turnText, winText } from '../players';
import type { GameProps } from '../types';
import { useTurnGame } from '../useTurnGame';
import { engine } from './engine';
import { winningLine } from './logic';
import styles from './TicTacToe.module.css';

const TicTacToe = ({ setup, online }: GameProps) => {
  const { state, turn, canPlay, play } = useTurnGame(engine, setup, online);
  const { squares, marks } = state;
  const line = winningLine(squares);

  const status = line
    ? winText(setup.players[marks.indexOf(squares[line[0]]!)])
    : turn === null
      ? 'It’s a draw!'
      : `${turnText(setup.players[turn])} (${marks[turn]})`;

  return (
    <>
      <Status over={turn === null}>{status}</Status>
      <div className={styles.board}>
        {squares.map((mark, index) => (
          <button
            key={index}
            type="button"
            className={`${styles.square} ${line?.includes(index) ? styles.winning : ''}`}
            data-mark={mark}
            aria-label={`Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}: ${mark ?? 'empty'}`}
            aria-disabled={!canPlay || Boolean(mark)}
            onClick={() => play(index)}
          >
            {mark}
          </button>
        ))}
      </div>
    </>
  );
};

export default TicTacToe;
