import type { Player } from '../games/types';
import styles from './Scores.module.css';

interface ScoresProps {
  players: [string, string];
  scores: [number, number];
  colors: [string, string];
  /** Whose turn it is, or null when the game is over. */
  turn: Player | null;
}

const Scores = ({ players, scores, colors, turn }: ScoresProps) => (
  <div className={styles.scores}>
    {players.map((name, index) => (
      <div key={index} className={styles.player} data-active={turn === index || undefined}>
        <span className={styles.swatch} style={{ backgroundColor: colors[index] }} />
        <span className={styles.name}>{name}</span>
        <span className={styles.score}>{scores[index]}</span>
      </div>
    ))}
  </div>
);

export default Scores;
