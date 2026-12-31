import { useState } from 'react';
import Status from '../../components/Status';
import type { GameProps } from '../types';
import { emptySquares, isFull, winningLine, type Mark } from './logic';
import styles from './TicTacToe.module.css';

const TicTacToe = ({ setup }: GameProps) => {
  const [squares, setSquares] = useState(emptySquares);
  const [turn, setTurn] = useState<0 | 1>(0);

  const marks: [Mark, Mark] = setup.options.mark === 'O' ? ['O', 'X'] : ['X', 'O'];
  const line = winningLine(squares);
  const over = Boolean(line) || isFull(squares);

  const play = (index: number) => {
    if (over || squares[index]) return;
    setSquares(squares.with(index, marks[turn]));
    setTurn(turn === 0 ? 1 : 0);
  };

  const status = line
    ? `${setup.players[marks.indexOf(squares[line[0]]!)]} wins!`
    : over
      ? 'It’s a draw!'
      : `${setup.players[turn]}’s turn (${marks[turn]})`;

  return (
    <>
      <Status>{status}</Status>
      <div className={styles.board}>
        {squares.map((mark, index) => (
          <button
            key={index}
            type="button"
            className={`${styles.square} ${line?.includes(index) ? styles.winning : ''}`}
            data-mark={mark}
            aria-label={`Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}: ${mark ?? 'empty'}`}
            aria-disabled={over || Boolean(mark)}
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
