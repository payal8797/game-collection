import { Button } from '@mui/material';
import { useEffect, useState, type CSSProperties } from 'react';
import Stats from '../../components/Stats';
import Status from '../../components/Status';
import type { GameProps } from '../types';
import { useBest } from '../useBest';
import { flagCount, LEVELS, newField, open, toggleFlag, type Cell } from './logic';
import styles from './Minesweeper.module.css';

const describe = (cell: Cell, lost: boolean) => {
  if (cell.mine && (cell.state === 'open' || lost)) return 'mine';
  if (cell.state === 'flagged') return 'flagged';
  if (cell.state === 'hidden') return 'hidden';
  return cell.nearby ? `${cell.nearby} nearby` : 'clear';
};

const Minesweeper = ({ setup }: GameProps) => {
  const level = setup.options.level;
  const [field, setField] = useState(() => newField(LEVELS[level]));
  const [flagging, setFlagging] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [best, recordBest] = useBest(`minesweeper-${level}`, 'lower');

  const { status, cells, cols } = field;
  const over = status === 'won' || status === 'lost';

  useEffect(() => {
    if (status !== 'playing') return;
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 250);
    return () => clearInterval(timer);
  }, [status, startedAt]);

  const openCell = (index: number) => {
    const next = open(field, index);
    if (next === field) return;
    const start = status === 'ready' ? Date.now() : startedAt;
    if (status === 'ready') setStartedAt(start);
    if (next.status === 'won') {
      const time = Math.floor((Date.now() - start) / 1000);
      setSeconds(time);
      recordBest(time);
    }
    setField(next);
  };

  const flag = (index: number) => setField(toggleFlag(field, index));

  const message =
    status === 'won'
      ? 'Field cleared!'
      : status === 'lost'
        ? 'Boom! You hit a mine'
        : status === 'ready'
          ? 'Pick any square to start'
          : 'Find every mine';

  return (
    <>
      <Status>{message}</Status>
      <Stats
        items={[
          ['Mines left', field.mines - flagCount(field)],
          ['Time', `${seconds}s`],
          ['Best', best === null ? 'None' : `${best}s`],
        ]}
      />
      <Button
        className={styles.toggle}
        variant={flagging ? 'contained' : 'outlined'}
        color={flagging ? 'secondary' : 'inherit'}
        aria-pressed={flagging}
        disabled={over}
        onClick={() => setFlagging(!flagging)}
      >
        {flagging ? 'Placing flags' : 'Place flags'}
      </Button>
      <div className={styles.field} data-over={over || undefined} style={{ '--cols': cols } as CSSProperties}>
        {cells.map((cell, index) => {
          const description = describe(cell, status === 'lost');
          return (
            <button
              key={index}
              type="button"
              className={styles.cell}
              data-look={description.split(' ').pop()}
              data-nearby={cell.state === 'open' ? cell.nearby : undefined}
              data-hit={(cell.mine && cell.state === 'open') || undefined}
              aria-label={`Row ${Math.floor(index / cols) + 1}, column ${(index % cols) + 1}: ${description}`}
              onClick={() => (flagging && cell.state !== 'open' ? flag(index) : openCell(index))}
              onContextMenu={(event) => {
                event.preventDefault();
                flag(index);
              }}
            >
              {description === 'flagged' && (
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M6 3v15" stroke="#17213c" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M7 3l9 4-9 4z" fill="#d42f27" />
                </svg>
              )}
              {description === 'mine' && (
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M10 2v16M2 10h16M4.5 4.5l11 11m0-11-11 11" stroke="#17213c" strokeWidth="2" />
                  <circle cx="10" cy="10" r="5.5" fill="#17213c" />
                </svg>
              )}
              {cell.state === 'open' && !cell.mine && cell.nearby > 0 && cell.nearby}
            </button>
          );
        })}
      </div>
    </>
  );
};

export default Minesweeper;
