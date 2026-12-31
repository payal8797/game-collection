import Scores from '../../components/Scores';
import Status from '../../components/Status';
import { turnText, winText, YOU } from '../players';
import type { GameProps } from '../types';
import { useTurnGame } from '../useTurnGame';
import { engine } from './engine';
import { countDiscs, legalMoves, opponent, SIZE } from './logic';
import styles from './Reversi.module.css';

const NAMES = ['black', 'white'];
const COLORS: [string, string] = ['#17213c', '#ffffff'];

const Reversi = ({ setup, online }: GameProps) => {
  const { state, turn, canPlay, play } = useTurnGame(engine, setup, online);
  const { discs, skipped } = state;
  const moves = canPlay ? legalMoves(discs, state.turn) : [];
  const scores = countDiscs(discs);
  const skippedName = setup.players[opponent(state.turn)];

  const status = turn !== null
    ? `${skipped ? `${skippedName} ${skippedName === YOU ? 'have' : 'has'} no move. ` : ''}${turnText(setup.players[turn])}`
    : scores[0] === scores[1]
      ? 'It’s a draw!'
      : winText(setup.players[scores[0] > scores[1] ? 0 : 1]);

  return (
    <>
      <Status over={turn === null}>{status}</Status>
      <Scores players={setup.players} scores={scores} colors={COLORS} turn={turn} />
      <div className={styles.board}>
        {discs.map((disc, index) => {
          const playable = moves.includes(index);
          return (
            <button
              key={index}
              type="button"
              className={styles.square}
              data-playable={playable || undefined}
              aria-label={`Row ${Math.floor(index / SIZE) + 1}, column ${(index % SIZE) + 1}: ${
                disc !== null ? NAMES[disc] : playable ? 'you can play here' : 'empty'
              }`}
              aria-disabled={!playable}
              onClick={() => play(index)}
            >
              {/* A new key per color replays the turn-over animation. */}
              {disc !== null && <span key={disc} className={styles.disc} data-disc={NAMES[disc]} />}
            </button>
          );
        })}
      </div>
    </>
  );
};

export default Reversi;
