import { useState } from 'react';
import Status from '../../components/Status';
import { turnText, winText } from '../players';
import type { GameProps, Player } from '../types';
import { useBotTurn } from '../useBotTurn';
import { choosePoint } from './bot';
import { emptyStones, isFull, SIZE, winningLine } from './logic';
import styles from './Gomoku.module.css';

const COLORS = ['black', 'white'];

const Gomoku = ({ setup }: GameProps) => {
  const [stones, setStones] = useState(emptyStones);
  const [turn, setTurn] = useState<Player>(setup.first);
  const [lastMove, setLastMove] = useState<number | null>(null);

  const line = lastMove === null ? null : winningLine(stones, lastMove);
  const over = Boolean(line) || isFull(stones);

  const play = (index: number) => {
    if (over || stones[index] !== null) return;
    setStones(stones.with(index, turn));
    setLastMove(index);
    setTurn(turn === 0 ? 1 : 0);
  };

  const botTurn = setup.mode === 'bot' && turn === 1 && !over;
  useBotTurn(botTurn, () => play(choosePoint(stones, 1, setup.difficulty)));

  const status = line
    ? winText(setup.players[stones[line[0]]!])
    : over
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
            aria-disabled={over || botTurn || stone !== null}
            onClick={() => !botTurn && play(index)}
          />
        ))}
      </div>
    </>
  );
};

export default Gomoku;
