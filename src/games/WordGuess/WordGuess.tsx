import { Button } from '@mui/material';
import { useState } from 'react';
import Status from '../../components/Status';
import { pickRandom } from '../players';
import type { GameProps } from '../types';
import { useKeys } from '../useKeys';
import { dailyAnswer, dayNumber, letterMarks, MAX_GUESSES, scoreGuess, shareText, WORD_LENGTH } from './logic';
import { ALLOWED, ANSWERS } from './words';
import styles from './WordGuess.module.css';

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const SAVE_KEY = 'word-guess-daily';

const loadGuesses = (day: number): string[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null');
    return saved?.day === day && Array.isArray(saved.guesses) ? saved.guesses : [];
  } catch {
    return [];
  }
};

const saveGuesses = (day: number, guesses: string[]) => {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ day, guesses }));
  } catch {
    // Without storage, today's game just can't be picked up again later.
  }
};

const WordGuess = ({ setup }: GameProps) => {
  const daily = setup.options.word !== 'Random word';
  const [day] = useState(() => dayNumber(new Date()));
  const [answer] = useState(() => (daily ? dailyAnswer(ANSWERS, day) : pickRandom(ANSWERS)));
  const [guesses, setGuesses] = useState<string[]>(() => (daily ? loadGuesses(day) : []));
  const [draft, setDraft] = useState('');
  const [problem, setProblem] = useState('');
  const [copied, setCopied] = useState(false);

  const won = guesses.at(-1) === answer;
  const over = won || guesses.length === MAX_GUESSES;
  const marks = letterMarks(guesses, answer);

  const submit = () => {
    if (draft.length < WORD_LENGTH) return setProblem('Not enough letters');
    if (!ALLOWED.has(draft)) return setProblem('That’s not in the word list');
    if (guesses.includes(draft)) return setProblem('You’ve tried that one');
    const next = [...guesses, draft];
    setGuesses(next);
    setDraft('');
    if (daily) saveGuesses(day, next);
  };

  const press = (key: string) => {
    if (over) return;
    setProblem('');
    if (key === 'Enter') submit();
    else if (key === 'Backspace') setDraft(draft.slice(0, -1));
    else if (draft.length < WORD_LENGTH) setDraft(draft + key);
  };

  useKeys((key) => {
    const letter = key.toLowerCase();
    if (over || !(key === 'Enter' || key === 'Backspace' || /^[a-z]$/.test(letter))) return false;
    press(letter.length === 1 ? letter : key);
    return true;
  });

  const share = async () => {
    try {
      await navigator.clipboard.writeText(shareText(guesses, answer, window.location.href));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const status = won
    ? `Got it in ${guesses.length}!`
    : over
      ? `It was ${answer.toUpperCase()}`
      : problem || `Guess ${guesses.length + 1} of ${MAX_GUESSES}`;

  return (
    <>
      <Status>{status}</Status>
      <div className={styles.board}>
        {Array.from({ length: MAX_GUESSES }, (_, row) => {
          const guess = guesses[row];
          const letters = guess ?? (row === guesses.length ? draft : '');
          const rowMarks = guess && scoreGuess(guess, answer);
          return (
            <div
              key={row}
              className={styles.row}
              role="img"
              aria-label={
                rowMarks
                  ? `Guess ${row + 1}: ${[...guess].map((letter, i) => `${letter.toUpperCase()} ${rowMarks[i]}`).join(', ')}`
                  : `Guess ${row + 1}: ${letters.toUpperCase() || 'empty'}`
              }
            >
              {Array.from({ length: WORD_LENGTH }, (_, col) => (
                <span key={col} className={styles.tile} data-mark={rowMarks?.[col]} data-filled={Boolean(letters[col]) || undefined}>
                  {letters[col]}
                </span>
              ))}
            </div>
          );
        })}
      </div>

      {over ? (
        <div className={styles.end}>
          {daily ? (
            <>
              <Button variant="contained" color="secondary" size="large" onClick={share}>
                {copied ? 'Copied' : 'Copy result to share'}
              </Button>
              <p>A new word arrives at midnight. For more now, change the setup to a random word.</p>
            </>
          ) : (
            <p>Press Restart for another word.</p>
          )}
        </div>
      ) : (
        <div className={styles.keyboard}>
          {KEY_ROWS.map((letters, index) => (
            <div key={letters}>
              {index === 2 && (
                <button type="button" className={styles.wide} onClick={() => press('Enter')}>
                  Enter
                </button>
              )}
              {[...letters].map((letter) => (
                <button
                  key={letter}
                  type="button"
                  data-mark={marks[letter]}
                  aria-label={marks[letter] ? `${letter.toUpperCase()}, ${marks[letter]}` : letter.toUpperCase()}
                  onClick={() => press(letter)}
                >
                  {letter}
                </button>
              ))}
              {index === 2 && (
                <button type="button" className={styles.wide} onClick={() => press('Backspace')}>
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default WordGuess;
