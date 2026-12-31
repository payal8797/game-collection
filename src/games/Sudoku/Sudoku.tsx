import { Button } from '@mui/material';
import { useState } from 'react';
import Stats from '../../components/Stats';
import Status from '../../components/Status';
import type { GameProps } from '../types';
import { useArrowKeys } from '../useArrowKeys';
import { useBest } from '../useBest';
import { useKeys } from '../useKeys';
import { formatTime, useStopwatch } from '../useStopwatch';
import { CLUES, conflicts, isSolved, newPuzzle, PEERS, type Grid } from './logic';
import styles from './Sudoku.module.css';

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const Sudoku = ({ setup }: GameProps) => {
  const level = setup.options.level;
  const [puzzle] = useState(() => newPuzzle(CLUES[level]));
  const [grid, setGrid] = useState<Grid>(puzzle);
  const [notes, setNotes] = useState<number[][]>(() => puzzle.map(() => []));
  const [selected, setSelected] = useState(40);
  const [noting, setNoting] = useState(false);
  const [best, recordBest] = useBest(`sudoku-${level}`, 'lower');

  const solved = isSolved(grid);
  const seconds = useStopwatch(!solved);
  const locked = solved || puzzle[selected] !== 0;

  const enter = (digit: number) => {
    if (locked) return;
    if (noting && digit) {
      if (grid[selected]) return;
      const current = notes[selected];
      setNotes(notes.with(selected, current.includes(digit) ? current.filter((note) => note !== digit) : [...current, digit]));
      return;
    }
    // Entering the same number again clears it.
    const value = grid[selected] === digit ? 0 : digit;
    const next = grid.with(selected, value);
    setGrid(next);
    setNotes(
      notes.map((current, index) => {
        if (index === selected) return [];
        return value && PEERS[selected].includes(index) ? current.filter((note) => note !== value) : current;
      }),
    );
    if (isSolved(next)) recordBest(seconds);
  };

  useKeys((key) => {
    if (/^[1-9]$/.test(key)) enter(Number(key));
    else if (key === 'Backspace' || key === 'Delete' || key === '0') enter(0);
    else if (key === 'n' || key === 'N') setNoting(!noting);
    else return false;
    return true;
  });
  useArrowKeys((direction) => {
    const row = Math.floor(selected / 9) + (direction === 'down' ? 1 : direction === 'up' ? -1 : 0);
    const col = (selected % 9) + (direction === 'right' ? 1 : direction === 'left' ? -1 : 0);
    if (row >= 0 && row < 9 && col >= 0 && col < 9) setSelected(row * 9 + col);
  });

  const mistakes = grid.some((_, index) => conflicts(grid, index));
  const status = solved ? 'Solved!' : mistakes ? 'Some numbers clash' : 'Fill in 1 to 9';

  return (
    <>
      <Status over={solved}>{status}</Status>
      <Stats
        items={[
          ['Time', formatTime(seconds)],
          ['Best', best === null ? 'None' : formatTime(best)],
        ]}
      />
      <div className={styles.table}>
        <div className={styles.grid} data-solved={solved || undefined}>
          {grid.map((digit, index) => {
            const clash = conflicts(grid, index);
            const highlight =
              index === selected
                ? 'selected'
                : digit && digit === grid[selected]
                  ? 'match'
                  : PEERS[selected].includes(index)
                    ? 'peer'
                    : undefined;
            return (
              <button
                key={index}
                type="button"
                className={styles.square}
                data-given={puzzle[index] !== 0 || undefined}
                data-highlight={solved ? undefined : highlight}
                data-clash={clash || undefined}
                aria-pressed={index === selected}
                aria-label={`Row ${Math.floor(index / 9) + 1}, column ${(index % 9) + 1}: ${digit || 'empty'}${
                  notes[index].length ? `, notes ${[...notes[index]].sort().join(' ')}` : ''
                }${clash ? ', clashes' : ''}`}
                onClick={() => setSelected(index)}
              >
                {digit ||
                  (notes[index].length > 0 && (
                    <span className={styles.notes}>
                      {DIGITS.map((note) => (
                        <span key={note}>{notes[index].includes(note) && note}</span>
                      ))}
                    </span>
                  ))}
              </button>
            );
          })}
        </div>
        <div className={styles.keys}>
          <div className={styles.pad}>
            {DIGITS.map((digit) => (
              <button
                key={digit}
                type="button"
                aria-label={`Enter ${digit}`}
                // All nine of this number are on the board.
                data-done={grid.filter((value) => value === digit).length >= 9 || undefined}
                disabled={solved}
                onClick={() => enter(digit)}
              >
                {digit}
              </button>
            ))}
          </div>
          <div className={styles.tools}>
            <Button
              variant={noting ? 'contained' : 'outlined'}
              color={noting ? 'secondary' : 'inherit'}
              aria-pressed={noting}
              onClick={() => setNoting(!noting)}
            >
              {noting ? 'Notes on' : 'Notes off'}
            </Button>
            <Button variant="outlined" color="inherit" onClick={() => enter(0)}>
              Erase
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sudoku;
