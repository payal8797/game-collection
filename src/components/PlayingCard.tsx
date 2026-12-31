import { isRed, rankOf, RANKS, suitOf } from '../games/cards';
import styles from './PlayingCard.module.css';

const SUIT_PATHS = [
  'M12 2C9 7 3 9.5 3 14.5a4.5 4.5 0 0 0 7.7 3.2L9.5 22h5l-1.2-4.3A4.5 4.5 0 0 0 21 14.5C21 9.5 15 7 12 2z',
  'M12 21.5C7 16.5 2 13 2 8.2A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 10 2.2c0 4.8-5 8.3-10 13.3z',
  'M12 2a4.6 4.6 0 0 0-4 6.9 4.6 4.6 0 1 0 2.8 7.4L9.5 22h5l-1.3-5.7A4.6 4.6 0 1 0 16 8.9 4.6 4.6 0 0 0 12 2z',
  'M12 1.5L20.5 12 12 22.5 3.5 12z',
];
const SUIT_COLORS = ['#17213c', '#d9261c', '#17213c', '#d9261c'];

/** Drawn rather than typed, because phones turn suit characters into emoji. */
export const SuitIcon = ({ suit }: { suit: number }) => (
  <svg viewBox="0 0 24 24" className={styles.suit} aria-hidden="true">
    <path d={SUIT_PATHS[suit]} fill={SUIT_COLORS[suit]} />
  </svg>
);

/** The look of a card. Pass null for one that's face down. Wrap it in something with a label. */
const PlayingCard = ({ card }: { card: number | null }) =>
  card === null ? (
    <span className={styles.back} aria-hidden="true" />
  ) : (
    <span className={styles.card} data-red={isRed(card) || undefined} aria-hidden="true">
      <span className={styles.corner}>
        {RANKS[rankOf(card)]}
        <SuitIcon suit={suitOf(card)} />
      </span>
      <span className={styles.middle}>
        <SuitIcon suit={suitOf(card)} />
      </span>
    </span>
  );

export default PlayingCard;
