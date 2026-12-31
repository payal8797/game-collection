import Dice from '../../components/Dice';
import Players from '../../components/Players';
import Status from '../../components/Status';
import { turnText, winText, YOU } from '../players';
import type { GroupGameProps } from '../types';
import { useGroupGame } from '../useGroupGame';
import Board from './Board';
import { engine } from './engine';
import { cellOf } from './layout';
import { HOME, movablePieces, ROLL, YARD, type LudoState } from './logic';
import styles from './Ludo.module.css';

const COLORS = ['#f0433a', '#2fb872', '#ffc531', '#2f6bff'];

const statusText = (state: LudoState, players: string[]) => {
  const { last, turn, roll, winner } = state;
  if (winner !== null) return winText(players[winner]);
  const next = players[turn];
  if (roll !== null) return next === YOU ? `You rolled ${roll}. Pick a piece` : `${next} rolled ${roll}`;
  if (!last) return turnText(next);
  const story = {
    moved: '',
    captured: 'Sent back! ',
    home: 'Home! ',
    stuck: 'No move. ',
    'three sixes': 'Three sixes! ',
  }[last.event];
  if (last.player === turn) return `${story}${next === YOU ? 'Roll again' : `${next} rolls again`}`;
  return `${story}${turnText(next)}`;
};

const Ludo = ({ setup, online }: GroupGameProps) => {
  const { state, turn, canPlay, play } = useGroupGame(engine, setup, online, 1100);
  const { pieces, corners, roll, rolls, last } = state;
  const movable = canPlay ? movablePieces(state) : [];

  const tokens = pieces.flatMap((own, player) =>
    own.map((steps, piece) => {
      const [col, row] = cellOf(corners[player], piece, steps);
      return { player, piece, steps, col, row };
    }),
  );

  return (
    <>
      <Status over={turn === null}>{statusText(state, setup.players)}</Status>
      <Players
        players={setup.players}
        turn={turn}
        colors={corners.map((corner) => COLORS[corner])}
        details={pieces.map((own) => `${own.filter((steps) => steps === HOME).length}/${own.length}`)}
        away={online?.away}
      />
      <div className={styles.board}>
        <Board colors={COLORS} />
        {tokens.map(({ player, piece, steps, col, row }) => {
          const sharing = tokens.filter((other) => other.col === col && other.row === row);
          const spread = sharing.findIndex((other) => other.player === player && other.piece === piece) - (sharing.length - 1) / 2;
          const canMove = player === turn && movable.includes(piece);
          const place = steps === YARD ? 'in the yard' : steps === HOME ? 'home' : `${steps} steps from the start`;
          return (
            <button
              key={`${player}-${piece}`}
              type="button"
              className={styles.piece}
              data-movable={canMove || undefined}
              aria-disabled={!canMove}
              tabIndex={canMove ? 0 : -1}
              aria-label={`${setup.players[player]}, piece ${piece + 1}: ${place}`}
              style={{
                left: `${((col + 0.5 + spread * 0.24) / 15) * 100}%`,
                top: `${((row + 0.5) / 15) * 100}%`,
                backgroundColor: COLORS[corners[player]],
              }}
              onClick={() => canMove && play(piece)}
            />
          );
        })}
      </div>
      <Dice value={roll ?? last?.roll ?? null} rollId={rolls} canRoll={canPlay && roll === null} onRoll={() => play(ROLL)} />
    </>
  );
};

export default Ludo;
