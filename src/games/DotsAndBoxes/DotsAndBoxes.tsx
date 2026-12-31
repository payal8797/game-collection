import { useState, type CSSProperties } from 'react';
import Scores from '../../components/Scores';
import Status from '../../components/Status';
import { turnText, winText } from '../players';
import type { GameProps } from '../types';
import { useBotTurn } from '../useBotTurn';
import { chooseLine } from './bot';
import { countBoxes, drawLine, horizontal, isOver, newGame, vertical } from './logic';
import styles from './DotsAndBoxes.module.css';

const COLORS: [string, string] = ['#2f6bff', '#f0433a'];

const DotsAndBoxes = ({ setup }: GameProps) => {
  const [game, setGame] = useState(() => newGame(Number(setup.options.size[0]), setup.first));
  const { size, lines, boxes, turn } = game;

  const over = isOver(game);
  const scores = countBoxes(game);
  const botTurn = setup.mode === 'bot' && turn === 1 && !over;
  const drawnCount = lines.filter((owner) => owner !== null).length;
  useBotTurn(botTurn, () => setGame(drawLine(game, chooseLine(game, setup.difficulty))), drawnCount);

  const status = !over
    ? turnText(setup.players[turn])
    : scores[0] === scores[1]
      ? 'It’s a draw!'
      : winText(setup.players[scores[0] > scores[1] ? 0 : 1]);

  const line = (index: number, kind: 'horizontal' | 'vertical', row: number, col: number) => (
    <button
      key={`${kind}-${row}-${col}`}
      type="button"
      className={styles[kind]}
      data-owner={lines[index] ?? undefined}
      aria-label={`${kind === 'horizontal' ? 'Horizontal' : 'Vertical'} line, row ${row + 1}, column ${col + 1}${
        lines[index] === null ? '' : ', drawn'
      }`}
      aria-disabled={botTurn || lines[index] !== null}
      onClick={() => !botTurn && lines[index] === null && setGame(drawLine(game, index))}
    />
  );

  const range = Array.from({ length: size + 1 }, (_, i) => i);

  return (
    <>
      <Status>{status}</Status>
      <Scores players={setup.players} scores={scores} colors={COLORS} turn={over ? null : turn} />
      <div className={styles.board} style={{ '--size': size } as CSSProperties}>
        {range.flatMap((row) => [
          ...range.flatMap((col) => [
            <span key={`dot-${row}-${col}`} className={styles.dot} />,
            col < size && line(horizontal(size, row, col), 'horizontal', row, col),
          ]),
          ...(row < size
            ? range.flatMap((col) => [
                line(vertical(size, row, col), 'vertical', row, col),
                col < size && (
                  <span key={`box-${row}-${col}`} className={styles.box} data-owner={boxes[row * size + col] ?? undefined} />
                ),
              ])
            : []),
        ])}
      </div>
    </>
  );
};

export default DotsAndBoxes;
