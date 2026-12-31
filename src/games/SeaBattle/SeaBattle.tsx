import { useMemo, useState } from 'react';
import Status from '../../components/Status';
import { turnText, winText, YOU } from '../players';
import type { GameProps, Player } from '../types';
import { useSecret } from '../useSecret';
import { useAutoPlay, useTurnGame } from '../useTurnGame';
import { createEngine } from './engine';
import FleetPlacer from './FleetPlacer';
import { randomFleet, RESULTS, resolveShot, SIZE, shipCells, type Ship, type Shots } from './logic';
import styles from './SeaBattle.module.css';

const describe = (cell: number) => `${'ABCDEFGHIJ'[Math.floor(cell / SIZE)]}${(cell % SIZE) + 1}`;

const SeaBattle = ({ setup, online }: GameProps) => {
  const [botFleet] = useState(randomFleet);
  const engine = useMemo(() => createEngine(botFleet), [botFleet]);
  const { state, turn, canPlay, play, seat, turnCount } = useTurnGame(engine, setup, online);
  const [secret, saveSecret] = useSecret<{ fleet: Ship[]; ready: boolean }>(online?.id, () => ({
    fleet: randomFleet(),
    ready: false,
  }));

  const me: Player = seat ?? 0;
  const rival: Player = me === 0 ? 1 : 0;
  const { phase, shots, pending } = state;
  const { fleet, ready } = secret;

  // This device says when the fleet is hidden, and what each enemy shot hit.
  let answer: number | null = null;
  if (canPlay && phase === 'hiding' && ready) answer = 0;
  if (canPlay && phase === 'answering') answer = RESULTS.indexOf(resolveShot(fleet, shots[rival], pending!));
  useAutoPlay(answer, turnCount, play);

  if (!ready) {
    return (
      <>
        <Status>Hide your ships</Status>
        <FleetPlacer
          fleet={fleet}
          onChange={(next) => saveSecret({ fleet: next, ready: false })}
          onReady={() => saveSecret({ fleet, ready: true })}
        />
      </>
    );
  }

  const rivalName = setup.players[rival];
  const shooter = phase === 'answering' ? (turn === 0 ? 1 : 0) : turn;
  const status =
    phase === 'hiding'
      ? `Waiting for ${rivalName} to hide their ships`
      : phase === 'over'
        ? winText(setup.players[turnWinner(shots)])
        : setup.players[shooter!] === YOU
          ? 'Your turn: take a shot'
          : turnText(setup.players[shooter!]);

  const waters = (shotsHere: Shots, own: boolean) => {
    const ships = new Set(own ? fleet.flatMap(shipCells) : []);
    return Array.from({ length: SIZE * SIZE }, (_, cell) => {
      const result = shotsHere[cell];
      const shared = {
        className: styles.cell,
        'data-ship': ships.has(cell) || undefined,
        'data-result': result ?? (cell === pending && own === (shooter === rival) ? 'pending' : undefined),
      };
      if (own) return <span key={cell} {...shared} />;
      const open = canPlay && phase === 'shooting' && !result;
      return (
        <button
          key={cell}
          type="button"
          {...shared}
          aria-label={`${describe(cell)}: ${result ?? 'not tried'}`}
          aria-disabled={!open}
          onClick={() => open && play(cell)}
        />
      );
    });
  };

  return (
    <>
      <Status over={turn === null}>{status}</Status>
      <div className={styles.table}>
        <section>
          <h2>{rivalName === YOU ? 'Enemy' : `${rivalName}’s`} waters</h2>
          <div className={styles.grid} data-active={(canPlay && phase === 'shooting') || undefined}>
            {waters(shots[me], false)}
          </div>
        </section>
        <section className={styles.own}>
          <h2>Your ships</h2>
          <div className={styles.grid} role="img" aria-label={`Your ships, hit ${countHits(shots[rival])} times`}>
            {waters(shots[rival], true)}
          </div>
        </section>
      </div>
    </>
  );
};

const countHits = (shots: Shots) => Object.values(shots).filter((result) => result !== 'miss').length;
/** Once the game is over, the player who hit more squares has sunk everything. */
const turnWinner = (shots: [Shots, Shots]): Player => {
  const sunk = (fired: Shots) => Object.values(fired).filter((result) => result === 'sunk').length;
  return sunk(shots[0]) > sunk(shots[1]) ? 0 : 1;
};

export default SeaBattle;
