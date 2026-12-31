import { useState } from 'react';
import Scores from '../../components/Scores';
import Status from '../../components/Status';
import { turnText, winText, YOU } from '../players';
import type { GameProps } from '../types';
import { useBotTurn } from '../useBotTurn';
import { chooseMove } from './bot';
import { countDiscs, legalMoves, newGame, opponent, playMove, SIZE } from './logic';
import styles from './Reversi.module.css';

const NAMES = ['black', 'white'];
const COLORS: [string, string] = ['#17213c', '#ffffff'];

const Reversi = ({ setup }: GameProps) => {
  const [game, setGame] = useState(() => newGame(setup.first));
  const { discs, turn, skipped, over } = game;

  const moves = over ? [] : legalMoves(discs, turn);
  const scores = countDiscs(discs);
  const botTurn = setup.mode === 'bot' && turn === 1 && !over;
  useBotTurn(botTurn, () => setGame(playMove(game, chooseMove(discs, 1, setup.difficulty))), scores[0] + scores[1]);

  const skippedName = setup.players[opponent(turn)];
  const status = !over
    ? `${skipped ? `${skippedName} ${skippedName === YOU ? 'have' : 'has'} no move. ` : ''}${turnText(setup.players[turn])}`
    : scores[0] === scores[1]
      ? 'It’s a draw!'
      : winText(setup.players[scores[0] > scores[1] ? 0 : 1]);

  return (
    <>
      <Status>{status}</Status>
      <Scores players={setup.players} scores={scores} colors={COLORS} turn={over ? null : turn} />
      <div className={styles.board}>
        {discs.map((disc, index) => {
          const playable = !botTurn && moves.includes(index);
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
              onClick={() => playable && setGame(playMove(game, index))}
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
