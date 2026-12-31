import Status from '../../components/Status';
import { turnText, winText } from '../players';
import type { GameProps } from '../types';
import { useTurnGame } from '../useTurnGame';
import { engine } from './engine';
import { SIZE, winningLine } from './logic';
import styles from './Gomoku.module.css';

const COLORS = ['black', 'white'];

const Gomoku = ({ setup, online }: GameProps) => {
  const { state, turn, canPlay, play } = useTurnGame(engine, setup, online);
  const { stones, lastMove } = state;
  const line = lastMove === null ? null : winningLine(stones, lastMove);

  const status = line
    ? winText(setup.players[stones[line[0]]!])
    : turn === null
      ? 'It’s a draw!'
      : `${turnText(setup.players[turn])} (${COLORS[turn]})`;

  return (
    <>
      <Status>{status}</Status>
      <div className={styles.board}>
        {stones.map((stone, index) => (
          <button
            key={index}
            type="button"
            className={styles.point}
            data-stone={stone === null ? undefined : COLORS[stone]}
            data-last={index === lastMove || undefined}
            data-winning={line?.includes(index) || undefined}
            aria-label={`Row ${Math.floor(index / SIZE) + 1}, column ${(index % SIZE) + 1}: ${
              stone === null ? 'empty' : COLORS[stone]
            }`}
            aria-disabled={!canPlay || stone !== null}
            onClick={() => play(index)}
          />
        ))}
      </div>
    </>
  );
};

export default Gomoku;
