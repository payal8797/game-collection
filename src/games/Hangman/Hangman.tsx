import { Button, TextField } from '@mui/material';
import { useState, type FormEvent } from 'react';
import Status from '../../components/Status';
import type { GameProps } from '../types';
import HangmanDrawing from './HangmanDrawing';
import Keyboard from './Keyboard';
import WordDisplay from './WordDisplay';
import { isPlayable, isSolved, MAX_LENGTH, MAX_WRONG, normalizePhrase, wrongCount } from './logic';
import styles from './Hangman.module.css';

const Hangman = ({ setup }: GameProps) => {
  const [setter, guesser] = setup.players;
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [phrase, setPhrase] = useState('');
  const [guesses, setGuesses] = useState<string[]>([]);

  const submitPhrase = (event: FormEvent) => {
    event.preventDefault();
    const next = normalizePhrase(draft);
    if (isPlayable(next)) setPhrase(next);
    else setError('Enter a word with at least one letter from A to Z.');
  };

  if (!phrase) {
    return (
      <form className={styles.form} onSubmit={submitPhrase}>
        <p className={styles.prompt}>
          {setter}, pick a word or phrase. {guesser}, look away!
        </p>
        <TextField
          label="Secret word or phrase"
          type="password"
          autoComplete="off"
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setError('');
          }}
          error={Boolean(error)}
          helperText={error || 'It stays hidden while you type.'}
          slotProps={{ htmlInput: { maxLength: MAX_LENGTH } }}
        />
        <Button type="submit" variant="contained" size="large">
          Start guessing
        </Button>
      </form>
    );
  }

  const wrong = wrongCount(phrase, guesses);
  const solved = isSolved(phrase, guesses);
  const lost = wrong >= MAX_WRONG;

  return (
    <>
      <Status over={solved || lost}>{solved ? `${guesser} wins!` : lost ? `${setter} wins!` : `${guesser}, guess a letter`}</Status>
      <HangmanDrawing wrongGuesses={wrong} />
      <WordDisplay phrase={phrase} guesses={guesses} showAll={lost} />
      <Keyboard
        phrase={phrase}
        guesses={guesses}
        disabled={solved || lost}
        onGuess={(letter) => setGuesses([...guesses, letter])}
      />
    </>
  );
};

export default Hangman;
