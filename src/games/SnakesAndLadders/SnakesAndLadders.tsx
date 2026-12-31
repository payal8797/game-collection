import { useEffect, useState } from 'react';
import Dice from '../../components/Dice';
import Players from '../../components/Players';
import Status from '../../components/Status';
import { doing, turnText, winText, YOU } from '../players';
import { SEAT_COLORS } from '../seats';
import type { GroupGameProps } from '../types';
import { useGroupGame } from '../useGroupGame';
import Board from './Board';
import { engine, placeOf, ROLL, type SnakesState } from './logic';
import styles from './SnakesAndLadders.module.css';

const SLIDE_AFTER_MS = 650;

const statusText = ({ last, winner, turn }: SnakesState, players: string[]) => {
  if (winner !== null) return winText(players[winner]);
  const next = players[turn];
  if (!last) return turnText(next);
  const story =
    last.to > last.landed ? 'Up the ladder! ' : last.to < last.landed ? 'Down the snake! ' : '';
  if (last.player === turn) return `${story}${next === YOU ? 'Roll again' : `${next} rolls again`}`;
  if (last.landed === last.from) return `Too high. ${turnText(next)}`;
  return `${story}${turnText(next)}`;
};

const SnakesAndLadders = ({ setup, online }: GroupGameProps) => {
  const { state, turn, canPlay, play } = useGroupGame(engine, setup, online, 1500);
  const { positions, last, rolls } = state;

  // A piece lands first, then takes the snake or ladder.
  const [settled, setSettled] = useState(0);
  const sliding = last !== null && last.landed !== last.to && settled !== rolls;
  useEffect(() => {
    if (!sliding) return;
    const timer = setTimeout(() => setSettled(rolls), SLIDE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [sliding, rolls]);
  const shown = positions.map((square, player) => (sliding && last.player === player ? last.landed : square));

  return (
    <>
      <Status over={turn === null && !sliding}>{sliding ? `${doing(setup.players[last.player], 'land')} on ${last.landed}…` : statusText(state, setup.players)}</Status>
      <Players players={setup.players} turn={turn} details={positions} away={online?.away} />
      <div className={styles.board}>
        <Board />
        {shown.map((square, player) => {
          const { col, row } = placeOf(square);
          const sharing = shown.flatMap((other, i) => (other === square ? [i] : []));
          const offset = (sharing.indexOf(player) - (sharing.length - 1) / 2) * 2;
          return (
            <span
              key={player}
              className={styles.piece}
              role="img"
              aria-label={`${setup.players[player]}: square ${square}`}
              style={{ left: `${col * 10 + 5 + offset}%`, top: `${95 - row * 10 + offset * 0.6}%`, backgroundColor: SEAT_COLORS[player] }}
            />
          );
        })}
      </div>
      <Dice value={last?.roll ?? null} rollId={rolls} canRoll={canPlay && !sliding} onRoll={() => play(ROLL)} />
    </>
  );
};

export default SnakesAndLadders;
