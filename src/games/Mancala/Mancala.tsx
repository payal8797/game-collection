import Status from '../../components/Status';
import { turnText, winText, YOU } from '../players';
import type { GameProps, Player } from '../types';
import { useTurnGame } from '../useTurnGame';
import { engine } from './engine';
import { PITS, pitOf, storeOf } from './logic';
import styles from './Mancala.module.css';

const MAX_SHOWN = 12;
const PIT_ORDER = Array.from({ length: PITS }, (_, i) => i);

const Seeds = ({ count }: { count: number }) => (
  <>
    <span className={styles.seeds} aria-hidden="true">
      {Array.from({ length: Math.min(count, MAX_SHOWN) }, (_, i) => (
        <span key={i} data-color={i % 4} />
      ))}
    </span>
    <span className={styles.count}>{count}</span>
  </>
);

const Mancala = ({ setup, online }: GameProps) => {
  const { state, turn, canPlay, play, seat } = useTurnGame(engine, setup, online);
  const { seeds, event, lastPit } = state;

  // Each player sees their own pits along the bottom.
  const near: Player = seat ?? 0;
  const far: Player = near === 0 ? 1 : 0;
  const scores = [seeds[storeOf(0)], seeds[storeOf(1)]];

  const nameOf = (player: Player) => setup.players[player];
  let status: string;
  if (turn === null) {
    status = scores[0] === scores[1] ? 'It’s a draw!' : winText(nameOf(scores[0] > scores[1] ? 0 : 1));
  } else if (event === 'again') {
    status = nameOf(turn) === YOU ? 'Go again!' : `${nameOf(turn)} goes again`;
  } else {
    status = `${event === 'capture' ? 'Captured! ' : ''}${turnText(nameOf(turn))}`;
  }

  const pit = (player: Player, index: number) => {
    const position = pitOf(player, index);
    const playable = canPlay && turn === player && seeds[position] > 0;
    return (
      <button
        key={position}
        type="button"
        className={styles.pit}
        data-playable={playable || undefined}
        data-last={position === lastPit || undefined}
        aria-label={`${nameOf(player)}, pit ${index + 1}: ${seeds[position]} seeds`}
        aria-disabled={!playable}
        onClick={() => playable && play(index)}
      >
        <Seeds count={seeds[position]} />
      </button>
    );
  };
  const store = (player: Player) => (
    <div className={styles.store} role="img" aria-label={`${nameOf(player)}, store: ${seeds[storeOf(player)]} seeds`}>
      <Seeds count={seeds[storeOf(player)]} />
    </div>
  );

  return (
    <>
      <Status over={turn === null}>{status}</Status>
      <p className={styles.name} data-active={turn === far || undefined}>
        ← {nameOf(far)}
      </p>
      <div className={styles.board}>
        {store(far)}
        <div className={styles.pits}>
          {[...PIT_ORDER].reverse().map((index) => pit(far, index))}
          {PIT_ORDER.map((index) => pit(near, index))}
        </div>
        {store(near)}
      </div>
      <p className={styles.name} data-active={turn === near || undefined}>
        {nameOf(near)} →
      </p>
    </>
  );
};

export default Mancala;
