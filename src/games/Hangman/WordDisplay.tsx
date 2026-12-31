import { isLetter, isRevealed } from './logic';
import styles from './Hangman.module.css';

interface WordDisplayProps {
  phrase: string;
  guesses: string[];
  /** Show the whole phrase, marking the letters that were never guessed. */
  showAll: boolean;
}

const WordDisplay = ({ phrase, guesses, showAll }: WordDisplayProps) => {
  const visible = [...phrase]
    .map((character) => (showAll || isRevealed(character, guesses) ? character : 'blank'))
    .join(' ');

  return (
    <div className={styles.phrase} role="img" aria-label={`Word so far: ${visible}`}>
      {phrase.split(' ').map((word, wordIndex) => (
        <span key={wordIndex} className={styles.word}>
          {[...word].map((character, index) => {
            const revealed = isRevealed(character, guesses);
            return (
              <span
                key={index}
                className={styles.letter}
                data-punctuation={!isLetter(character) || undefined}
                data-missed={(showAll && !revealed) || undefined}
              >
                {revealed || showAll ? character : ''}
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
};

export default WordDisplay;
