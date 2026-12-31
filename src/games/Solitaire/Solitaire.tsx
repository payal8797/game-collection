import { Button } from '@mui/material';
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import PlayingCard, { SuitIcon } from '../../components/PlayingCard';
import Stats from '../../components/Stats';
import Status from '../../components/Status';
import { cardName, SUITS } from '../cards';
import { newSeed } from '../random';
import type { GameProps } from '../types';
import { useBest } from '../useBest';
import { formatTime, useStopwatch } from '../useStopwatch';
import { canFinish, cardsFrom, deal, drawCards, finishStep, isWon, moveCards, type SolitaireState, type Source, type Target } from './logic';
import styles from './Solitaire.module.css';

const DRAG_AFTER_PX = 6;
const FINISH_MS = 90;

interface Drag {
  source: Source;
  cards: number[];
  x: number;
  y: number;
  /** Where in the card it was picked up. */
  dx: number;
  dy: number;
}

const same = (a: Source | null, b: Source) => JSON.stringify(a) === JSON.stringify(b);

const Solitaire = ({ setup }: GameProps) => {
  const drawCount = setup.options.draw === '3 cards' ? 3 : 1;
  const [history, setHistory] = useState<SolitaireState[]>(() => [deal(newSeed())]);
  const [moves, setMoves] = useState(0);
  const [selected, setSelected] = useState<Source | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [finishing, setFinishing] = useState(false);
  const pressed = useRef<{ source: Source; x: number; y: number; dx: number; dy: number } | null>(null);
  const justDragged = useRef(false);

  const state = history[history.length - 1];
  const won = isWon(state);
  const seconds = useStopwatch(moves > 0 && !won);
  const [best, recordBest] = useBest(`solitaire-${drawCount}`, 'lower');

  const apply = (next: SolitaireState | null) => {
    setSelected(null);
    if (!next) return false;
    setHistory([...history, next]);
    setMoves(moves + 1);
    if (isWon(next)) recordBest(seconds);
    return true;
  };

  useEffect(() => {
    if (!finishing || won) return;
    const timer = setTimeout(() => {
      if (!apply(finishStep(state))) setFinishing(false);
    }, FINISH_MS);
    return () => clearTimeout(timer);
  });

  const tap = (source: Source | null, target: Target | null) => {
    if (justDragged.current) {
      justDragged.current = false;
      return;
    }
    if (selected && target && apply(moveCards(state, selected, target))) return;
    const pickUp = source && !same(selected, source) && cardsFrom(state, source).length > 0;
    setSelected(pickUp ? source : null);
  };

  const sendUp = (source: Source) => apply(moveCards(state, source, { area: 'foundation' }));

  const press = (event: PointerEvent, source: Source) => {
    justDragged.current = false;
    if (event.button !== 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    pressed.current = { source, x: event.clientX, y: event.clientY, dx: event.clientX - box.left, dy: event.clientY - box.top };
  };

  const slide = (event: PointerEvent) => {
    const start = pressed.current;
    if (!start) return;
    if (!drag && Math.hypot(event.clientX - start.x, event.clientY - start.y) < DRAG_AFTER_PX) return;
    if (!drag) {
      event.currentTarget.setPointerCapture(event.pointerId);
      setSelected(null);
    }
    setDrag({ source: start.source, cards: cardsFrom(state, start.source), x: event.clientX, y: event.clientY, dx: start.dx, dy: start.dy });
  };

  const release = (event: PointerEvent) => {
    pressed.current = null;
    if (!drag) return;
    justDragged.current = true;
    setDrag(null);
    const spot = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-drop]')?.dataset.drop;
    if (!spot) return;
    apply(moveCards(state, drag.source, spot === 'foundation' ? { area: 'foundation' } : { area: 'pile', index: Number(spot) }));
  };

  const cancel = () => {
    pressed.current = null;
    setDrag(null);
  };

  /** A face-up card that can be picked up. */
  const cardButton = (card: number, source: Source, target: Target | null, style?: CSSProperties) => {
    const isIn = (other: Source | null) =>
      other !== null &&
      (source.area === 'pile' && other.area === 'pile' ? source.index === other.index && source.at >= other.at : same(other, source));
    return (
      <button
        key={card}
        type="button"
        className={styles.card}
        style={style}
        data-selected={isIn(selected) || undefined}
        data-dragged={isIn(drag?.source ?? null) || undefined}
        aria-label={cardName(card)}
        aria-pressed={isIn(selected)}
        onPointerDown={(event) => press(event, source)}
        onClick={() => tap(source, target)}
        onDoubleClick={() => sendUp(source)}
      >
        <PlayingCard card={card} />
      </button>
    );
  };

  const { stock, waste, foundations, piles } = state;
  const shownWaste = waste.slice(-drawCount);

  return (
    <>
      <Status over={won}>{won ? `You did it in ${formatTime(seconds)}!` : 'Build each suit from ace to king'}</Status>
      <Stats items={[['Time', formatTime(seconds)], ['Moves', moves], ['Best', best === null ? 'None' : formatTime(best)]]} />

      <div className={styles.table} onPointerMove={slide} onPointerUp={release} onPointerCancel={cancel}>
        <div className={styles.top}>
          <button
            type="button"
            className={styles.slot}
            aria-label={stock.length ? `Draw. ${stock.length} cards left` : 'Start the stock again'}
            disabled={!stock.length && !waste.length}
            onClick={() => apply(drawCards(state, drawCount))}
          >
            {stock.length ? <PlayingCard card={null} /> : <span aria-hidden="true">↻</span>}
          </button>
          <div className={styles.waste}>
            {shownWaste.map((card, i) =>
              i === shownWaste.length - 1 ? (
                cardButton(card, { area: 'waste' }, null, { left: `calc(var(--card-width) * ${i * 0.3})` })
              ) : (
                <span key={card} className={styles.card} style={{ left: `calc(var(--card-width) * ${i * 0.3})` }}>
                  <PlayingCard card={card} />
                </span>
              ),
            )}
          </div>
          {foundations.map((done, suit) => (
            <div key={suit} className={styles.foundation} data-drop="foundation">
              {done.length > 1 && (
                <span className={styles.card}>
                  <PlayingCard card={done[done.length - 2]} />
                </span>
              )}
              {done.length ? (
                cardButton(done[done.length - 1], { area: 'foundation', index: suit }, { area: 'foundation' })
              ) : (
                <button type="button" className={styles.slot} aria-label={`Empty place for ${SUITS[suit]}`} onClick={() => tap(null, { area: 'foundation' })}>
                  <SuitIcon suit={suit} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className={styles.piles}>
          {piles.map(({ down, up }, index) => (
            <div key={index} className={styles.pile} data-drop={index} style={{ '--down': down.length, '--up': Math.max(up.length - 1, 0) } as CSSProperties}>
              {!up.length && (
                <button type="button" className={styles.slot} aria-label={`Empty pile ${index + 1}`} onClick={() => tap(null, { area: 'pile', index })} />
              )}
              {down.map((card, i) => (
                <span key={card} className={styles.card} style={{ top: `calc(var(--down-gap) * ${i})` }}>
                  <PlayingCard card={null} />
                </span>
              ))}
              {up.map((card, at) =>
                cardButton(card, { area: 'pile', index, at }, { area: 'pile', index }, { top: `calc(var(--down-gap) * ${down.length} + var(--up-gap) * ${at})` }),
              )}
            </div>
          ))}
        </div>

        {drag && (
          <div className={styles.dragging} style={{ left: drag.x - drag.dx, top: drag.y - drag.dy }}>
            {drag.cards.map((card, i) => (
              <span key={card} className={styles.card} style={{ top: `calc(var(--up-gap) * ${i})` }}>
                <PlayingCard card={card} />
              </span>
            ))}
          </div>
        )}
      </div>

      <div className={styles.buttons}>
        <Button
          variant="outlined"
          color="inherit"
          disabled={history.length === 1 || won || finishing}
          onClick={() => {
            setHistory(history.slice(0, -1));
            setMoves(moves + 1);
            setSelected(null);
          }}
        >
          Undo
        </Button>
        {canFinish(state) && !finishing && (
          <Button variant="contained" color="secondary" onClick={() => setFinishing(true)}>
            Finish for me
          </Button>
        )}
      </div>
    </>
  );
};

export default Solitaire;
