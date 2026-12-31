import { useState, type MouseEvent } from 'react';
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
  // Squares are tiny on phones, so the first tap aims and the second one plays.
  const [aim, setAim] = useState<number | null>(null);
  const aiming = canPlay && aim !== null && stones[aim] === null;
  const pick = (index: number, event: MouseEvent) => {
    const touch = event.nativeEvent instanceof PointerEvent && event.nativeEvent.pointerType === 'touch';
    if (touch && canPlay && stones[index] === null && index !== aim) {
      setAim(index);
      return;
    }
    setAim(null);
    play(index);
  };
  const line = lastMove === null ? null : winningLine(stones, lastMove);

  const status = line
    ? winText(setup.players[stones[line[0]]!])
    : turn === null
      ? 'It’s a draw!'
      : aiming
        ? 'Tap again to place it'
        : `${turnText(setup.players[turn])} (${COLORS[turn]})`;

  return (
    <>
      <Status over={turn === null}>{status}</Status>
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
            data-aim={(aiming && index === aim) || undefined}
            onClick={(event) => pick(index, event)}
          />
        ))}
      </div>
    </>
  );
};

export default Gomoku;
