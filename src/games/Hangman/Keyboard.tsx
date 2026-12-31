import styles from './Hangman.module.css';

const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

interface KeyboardProps {
  phrase: string;
  guesses: string[];
  disabled: boolean;
  onGuess: (letter: string) => void;
}

const Keyboard = ({ phrase, guesses, disabled, onGuess }: KeyboardProps) => (
  <div className={styles.keyboard}>
    {LETTERS.map((letter) => {
      const guessed = guesses.includes(letter);
      const result = guessed ? (phrase.includes(letter) ? 'correct' : 'wrong') : undefined;
      return (
        <button
          key={letter}
          type="button"
          data-result={result}
          aria-label={result ? `${letter}, ${result}` : letter}
          disabled={disabled || guessed}
          onClick={() => onGuess(letter)}
        >
          {letter}
        </button>
      );
    })}
  </div>
);

export default Keyboard;
