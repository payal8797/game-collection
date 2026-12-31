import type { ReactNode } from 'react';
import { SEAT_COLORS } from '../games/seats';
import styles from './Players.module.css';

interface PlayersProps {
  players: string[];
  /** Whose turn it is, or null when it's nobody's. */
  turn: number | null;
  colors?: string[];
  /** A score or count shown next to each name. */
  details?: ReactNode[];
  away?: boolean[];
}

/** Everyone in a group game, with whoever's turn it is outlined. */
const Players = ({ players, turn, colors = SEAT_COLORS, details, away }: PlayersProps) => (
  <ul className={styles.players} aria-label="Players">
    {players.map((name, seat) => (
      <li key={seat} data-active={turn === seat || undefined} data-away={away?.[seat] || undefined}>
        <span className={styles.swatch} style={{ backgroundColor: colors[seat] }} />
        <span className={styles.name}>
          {name}
          {away?.[seat] && ' (away)'}
        </span>
        {details && <span className={styles.detail}>{details[seat]}</span>}
      </li>
    ))}
  </ul>
);

export default Players;
