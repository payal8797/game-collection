import { MAX_WRONG } from './logic';
import styles from './Hangman.module.css';

const HangmanDrawing = ({ wrongGuesses }: { wrongGuesses: number }) => (
  <figure className={styles.drawing}>
    <img src={`/images/hangman/Hangman-${wrongGuesses}.png`} alt="" width="200" height="200" />
    <figcaption>
      {wrongGuesses} of {MAX_WRONG} wrong guesses
    </figcaption>
  </figure>
);

export default HangmanDrawing;
