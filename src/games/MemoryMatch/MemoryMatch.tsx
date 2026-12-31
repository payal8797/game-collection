import { useEffect, useState } from 'react';
import Status from '../../components/Status';
import { shuffledDeck } from './logic';
import styles from './MemoryMatch.module.css';

const FLIP_BACK_MS = 1000;

const MemoryMatch = () => {
  const [deck] = useState(() => shuffledDeck());
  const [matched, setMatched] = useState<string[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const isMiss = picked.length === 2;
  const won = matched.length === deck.length / 2;

  useEffect(() => {
    if (!isMiss) return;
    const timer = setTimeout(() => setPicked([]), FLIP_BACK_MS);
    return () => clearTimeout(timer);
  }, [isMiss]);

  const isFaceUp = (index: number) => picked.includes(index) || matched.includes(deck[index]);

  const flip = (index: number) => {
    // Two missed cards stay up until they flip back, so ignore clicks until then.
    if (isMiss || isFaceUp(index)) return;
    if (picked.length === 0) {
      setPicked([index]);
      return;
    }
    setMoves(moves + 1);
    if (deck[picked[0]] === deck[index]) {
      setMatched([...matched, deck[index]]);
      setPicked([]);
    } else {
      setPicked([picked[0], index]);
    }
  };

  return (
    <>
      <Status over={won}>{won ? `All matched in ${moves} moves!` : `Moves: ${moves}`}</Status>
      <div className={styles.grid}>
        {deck.map((letter, index) => {
          const faceUp = isFaceUp(index);
          return (
            <button
              key={index}
              type="button"
              className={styles.card}
              data-state={matched.includes(letter) ? 'matched' : faceUp ? 'up' : 'down'}
              aria-label={`Card ${index + 1}: ${faceUp ? letter : 'face down'}`}
              onClick={() => flip(index)}
            >
              {faceUp ? letter : ''}
            </button>
          );
        })}
      </div>
    </>
  );
};

export default MemoryMatch;
