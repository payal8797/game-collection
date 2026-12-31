import { useEffect, useRef, useState } from 'react';
import Stats from '../../components/Stats';
import Status from '../../components/Status';
import { newSeed } from '../random';
import { winText, YOU } from '../players';
import { SEAT_COLORS } from '../seats';
import type { GroupGameProps } from '../types';
import { useBest } from '../useBest';
import { useClock } from '../useClock';
import { botTime, COUNTDOWN_MS, LIMIT_MS, matching, placesOf, plain, textFor, wordAt, wordsPerMinute, type Racer } from './logic';
import styles from './TypingRace.module.css';

const PLACES = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

const TypingRace = ({ setup, online }: GroupGameProps) => {
  const [localSeed] = useState(newSeed);
  const [openedAt] = useState(() => Date.now());
  const seed = online?.seed ?? localSeed;
  const text = textFor(seed);
  const me = online?.seat ?? 0;
  const startsAt = (online?.startedAt ?? openedAt) + COUNTDOWN_MS;

  // Finished words. After a reload, carry on from what the others last saw.
  const [done, setDone] = useState(() => {
    const typed = online?.progress[online.seat]?.typed ?? 0;
    return typed === text.length ? typed : wordAt(text, typed).start;
  });
  const [input, setInput] = useState('');
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [best, recordBest] = useBest('typing-race', 'higher');
  const box = useRef<HTMLInputElement>(null);

  const [stopped, setStopped] = useState(false);
  const now = useClock(100, !stopped, online?.now);
  const elapsed = now - startsAt;
  const started = elapsed >= 0;

  const { word, start, last } = wordAt(text, done);
  const complete = done === text.length;
  const typed = complete ? done : start + matching(word, input);
  const wrong = !complete && matching(word, input) < input.length;

  const racers: Racer[] = setup.players.map((_, seat) => {
    if (seat === me) {
      const sent = online?.progress[me];
      const end = complete ? (sent?.typed === text.length ? sent.at : finishedAt) : null;
      return { typed, finished: end === null ? null : end - startsAt };
    }
    if (online) {
      const other = online.progress[seat];
      return { typed: other?.typed ?? 0, finished: other?.typed === text.length ? other.at - startsAt : null };
    }
    const time = botTime(text.length, setup.difficulty, seed, seat);
    return { typed: Math.min(text.length, Math.max(0, Math.floor((elapsed / time) * text.length))), finished: elapsed >= time ? time : null };
  });

  const timeUp = elapsed >= LIMIT_MS;
  const over = timeUp || racers.every(({ finished }, seat) => finished !== null || online?.away[seat]);
  const raceOver = over && started;
  if (raceOver !== stopped) setStopped(raceOver);

  const onOverChange = online?.onOverChange;
  useEffect(() => onOverChange?.(raceOver), [onOverChange, raceOver]);

  const typing = started && !complete && !timeUp;
  useEffect(() => {
    if (typing) box.current?.focus();
  }, [typing]);

  const type = (value: string) => {
    if (!typing) return;
    const next = plain(value).trimStart();
    const end = last ? word : `${word} `;
    if (!next.startsWith(end)) {
      setInput(next);
      return;
    }
    // The word is right, so clear the box for the next one.
    const total = start + end.length;
    setDone(total);
    setInput('');
    online?.sendProgress(total);
    if (total === text.length) {
      const at = (online?.now ?? Date.now)();
      setFinishedAt(at);
      recordBest(wordsPerMinute(total, at - startsAt));
    }
  };

  const places = placesOf(racers);
  const mine = racers[me];
  const solo = racers.length === 1;
  const speed = (racer: Racer) => wordsPerMinute(racer.typed, racer.finished ?? Math.max(elapsed, 1));

  let status = 'Type!';
  if (!started) status = `Starting in ${Math.ceil(-elapsed / 1000)}`;
  else if (complete && solo) status = `${speed(mine)} words a minute!`;
  else if (complete) status = places[me] === 1 ? winText(YOU) : `You came ${PLACES[places[me] - 1]}!`;
  else if (timeUp) status = 'Time’s up!';
  else if (wrong) status = 'Fix the red letters';

  return (
    <>
      <Status>{status}</Status>
      {solo && <Stats items={[['Words a minute', started ? speed(mine) : 0], ['Best', best ?? 'None']]} />}

      {!solo && (
        <ul className={styles.track}>
          {setup.players.map((name, seat) => {
            const racer = racers[seat];
            return (
              <li key={seat}>
                <span className={styles.name}>
                  {name}
                  {online?.away[seat] && ' (away)'}
                </span>
                <span className={styles.result}>
                  {racer.finished !== null && `${PLACES[places[seat] - 1]}, `}
                  {started ? speed(racer) : 0} wpm
                </span>
                <span className={styles.lane}>
                  <span style={{ width: `${(racer.typed / text.length) * 100}%`, backgroundColor: SEAT_COLORS[seat] }} />
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <div className={styles.card}>
        <p className={styles.text} data-testid="text">
          <span className={styles.done}>{text.slice(0, typed)}</span>
          {wrong && <span className={styles.wrong}>{text.slice(typed, start + Math.min(input.length, word.length))}</span>}
          <span className={styles.next}>{text.slice(wrong ? start + Math.min(input.length, word.length) : typed, start + word.length)}</span>
          {text.slice(start + word.length)}
        </p>
        <input
          ref={box}
          className={styles.input}
          aria-label="Type the text here"
          placeholder={typing ? word : complete ? 'Done!' : 'Get ready'}
          value={input}
          disabled={!typing}
          data-wrong={wrong || undefined}
          onChange={(event) => type(event.target.value)}
          onPaste={(event) => event.preventDefault()}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
        />
      </div>
    </>
  );
};

export default TypingRace;
