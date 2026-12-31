import { Button } from '@mui/material';
import { useState } from 'react';
import Players from '../../components/Players';
import PlayingCard, { SuitIcon } from '../../components/PlayingCard';
import Status from '../../components/Status';
import { cardName, rankOf, suitOf, SUITS } from '../cards';
import { doing, turnText, winText, YOU } from '../players';
import type { GroupGameProps } from '../types';
import { useGroupGame } from '../useGroupGame';
import { engine } from './engine';
import { canDraw, canPlay, DRAW, eightMove, handPoints, isEight, PASS, type EightsState } from './logic';
import styles from './CrazyEights.module.css';

const statusText = ({ winners, last, turn, drawn, hands }: EightsState, players: string[]) => {
  if (winners) {
    if (hands[winners[0]].length === 0) return winText(players[winners[0]]);
    return winners.length > 1 ? 'Nobody can play. It’s a draw!' : `Nobody can play, so the lowest hand wins. ${winText(players[winners[0]])}`;
  }
  const next = players[turn];
  if (drawn) return next === YOU ? 'Play a card, or pass' : `${next} drew a card`;
  const story = last && last.action !== 'played' ? `${players[last.player]} ${last.action}. ` : '';
  return `${story}${turnText(next)}`;
};

const CrazyEights = ({ setup, online }: GroupGameProps) => {
  const { state, turn, canPlay: myTurn, play, seat } = useGroupGame(engine, setup, online, 1200);
  const { hands, stock, pile, suit, drawn, winners } = state;
  const me = seat ?? 0;
  const [eight, setEight] = useState<number | null>(null);
  const choosing = myTurn && eight !== null && hands[me].includes(eight);

  const hand = [...hands[me]].sort((a, b) => suitOf(a) - suitOf(b) || rankOf(a) - rankOf(b));
  const top = pile.at(-1)!;
  const drawable = myTurn && !drawn && canDraw(state);

  const pick = (card: number) => {
    if (!myTurn || !canPlay(state, card)) return;
    if (isEight(card)) setEight(card === eight ? null : card);
    else {
      setEight(null);
      play(card);
    }
  };

  return (
    <>
      <Status over={winners !== null}>{choosing ? 'Which suit comes next?' : statusText(state, setup.players)}</Status>
      <Players
        players={setup.players}
        turn={turn}
        details={hands.map((cards) => (winners ? `${handPoints(cards)} pts` : cards.length))}
        away={online?.away}
      />

      <div className={styles.table}>
        <button type="button" className={styles.stock} disabled={!drawable} onClick={() => play(DRAW)}>
          {stock.length ? <PlayingCard card={null} /> : <span className={styles.empty} />}
          <span>Draw ({stock.length})</span>
        </button>
        <div className={styles.pile} role="img" aria-label={`Top card: ${cardName(top)}. Follow ${SUITS[suit]}.`}>
          <PlayingCard key={top} card={top} />
          <span className={styles.suit} data-changed={isEight(top) || undefined}>
            <SuitIcon suit={suit} /> {SUITS[suit]}
          </span>
        </div>
      </div>

      {choosing ? (
        <div className={styles.suits} role="group" aria-label="Which suit comes next?">
          {SUITS.map((name, index) => (
            <button
              key={name}
              type="button"
              onClick={() => {
                play(eightMove(eight, index));
                setEight(null);
              }}
            >
              <SuitIcon suit={index} />
              {name}
            </button>
          ))}
        </div>
      ) : (
        <div className={styles.actions}>
          {myTurn && (drawn || !canDraw(state)) && (
            <Button variant="contained" color="secondary" onClick={() => play(PASS)}>
              Pass
            </Button>
          )}
        </div>
      )}

      <div className={styles.hand} aria-label="Your cards" role="group">
        {hand.map((card) => {
          const playable = myTurn && canPlay(state, card);
          return (
            <button
              key={card}
              type="button"
              aria-label={cardName(card)}
              aria-disabled={!playable}
              data-playable={playable || undefined}
              data-chosen={(choosing && card === eight) || undefined}
              onClick={() => pick(card)}
            >
              <PlayingCard card={card} />
            </button>
          );
        })}
      </div>

      {winners && (
        <ul className={styles.left}>
          {hands.map(
            (cards, player) =>
              player !== me &&
              cards.length > 0 && (
                <li key={player}>
                  <span>{doing(setup.players[player], 'have', 'had')}</span>
                  <span className={styles.leftCards}>
                    {cards.map((card) => (
                      <span key={card} role="img" aria-label={cardName(card)}>
                        <PlayingCard card={card} />
                      </span>
                    ))}
                  </span>
                </li>
              ),
          )}
        </ul>
      )}
    </>
  );
};

export default CrazyEights;
