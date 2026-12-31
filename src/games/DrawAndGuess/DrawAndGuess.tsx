import { Button } from '@mui/material';
import { useEffect, useState, type FormEvent } from 'react';
import Players from '../../components/Players';
import Status from '../../components/Status';
import { useTurnAlert } from '../../useTurnAlert';
import { newSeed } from '../random';
import { doing, winText, YOU } from '../players';
import type { GroupGameProps, TableEvent } from '../types';
import { useClock } from '../useClock';
import Canvas from './Canvas';
import { hintFor, playEvents, type DrawState, type Rules } from './logic';
import styles from './DrawAndGuess.module.css';

/** How long to wait for a slow player before others can skip them. */
const SKIP_AFTER_MS = 20_000;

const listNames = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]);

const DrawAndGuess = ({ setup, online }: GroupGameProps) => {
  const { players, first, options } = setup;
  const [localSeed] = useState(newSeed);
  const [localEvents, setLocalEvents] = useState<TableEvent[]>([]);
  const events = online?.events ?? localEvents;
  const seed = online?.seed ?? localSeed;
  const rounds = Number(options.rounds?.[0] ?? 1);
  const shared = !online;
  const rules: Rules = { players: players.length, first, rounds, seed, firstGuessEnds: shared };

  const [finished, setFinished] = useState(false);
  const now = useClock(250, !finished, online?.now);
  const state = playEvents(rules, events, now);
  const { drawer, word, scores, previous, turn } = state;
  const over = drawer === null;
  if (over !== finished) setFinished(over);

  useTurnAlert(drawer !== null && online?.seat === drawer);

  const send = (kind: string, text: string, player = online?.seat ?? drawer ?? 0) => {
    if (online) online.sendEvent(kind, text);
    else setLocalEvents((before) => [...before, { player, at: Date.now(), kind, text }]);
  };

  const recap = previous && (
    <p className={styles.recap}>
      It was <strong>{previous.word}</strong>.{' '}
      {previous.guessed.length ? `${listNames(previous.guessed.map((player) => players[player]))} got it.` : 'Nobody got it.'}
    </p>
  );

  let status: string;
  if (drawer === null) {
    const top = Math.max(...scores);
    const winners = players.filter((_, player) => scores[player] === top);
    status = winners.length > 1 ? `${listNames(winners)} tie!` : winText(winners[0]);
  } else if (word === null) {
    status = online?.seat === drawer ? 'Pick something to draw' : online ? `${players[drawer]} is choosing a word` : `Pass to ${players[drawer]}`;
  } else {
    status = online?.seat === drawer ? `Draw: ${word}` : `${doing(players[drawer], 'are', 'is')} drawing`;
  }

  return (
    <>
      <Status over={over}>{status}</Status>
      <Players players={players} turn={drawer} details={scores} away={online?.away} />
      {word === null && recap}
      {drawer !== null &&
        (word === null ? (
          <Choosing
            key={turn}
            state={state}
            name={players[drawer]}
            mine={shared || online.seat === drawer}
            shared={shared}
            away={Boolean(online?.away[drawer])}
            onPick={(pick) => send('pick', pick)}
            onSkip={() => send('stop', String(turn))}
          />
        ) : (
          <Drawing key={turn} state={state} word={word} timeLeft={state.endsAt - now} players={players} seat={online?.seat ?? null} send={send} />
        ))}
    </>
  );
};

interface ChoosingProps {
  state: DrawState;
  name: string;
  mine: boolean;
  /** Everyone is looking at this screen. */
  shared: boolean;
  away: boolean;
  onPick: (word: string) => void;
  onSkip: () => void;
}

const Choosing = ({ state, name, mine, shared, away, onPick, onSkip }: ChoosingProps) => {
  const [ready, setReady] = useState(!shared);
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SKIP_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!ready) {
    return (
      <div className={styles.card}>
        <p>Everyone else, look away while {name} picks a word.</p>
        <Button variant="contained" size="large" onClick={() => setReady(true)}>
          I’m {name}. Show me the words
        </Button>
      </div>
    );
  }
  if (mine) {
    return (
      <div className={styles.card}>
        <p>{shared ? 'Pick one, then turn the screen so everyone can see you draw.' : 'You’ll have 80 seconds to draw it.'}</p>
        {state.choices.map((choice) => (
          <Button key={choice} variant="contained" color="secondary" size="large" onClick={() => onPick(choice)}>
            {choice}
          </Button>
        ))}
      </div>
    );
  }
  return away || slow ? (
    <Button variant="outlined" color="inherit" onClick={onSkip}>
      Skip {name}
    </Button>
  ) : null;
};

interface DrawingProps {
  state: DrawState;
  word: string;
  timeLeft: number;
  players: string[];
  /** Which player this device belongs to, or null when people share it. */
  seat: number | null;
  send: (kind: string, text: string, player?: number) => void;
}

const Drawing = ({ state, word, timeLeft, players, seat, send }: DrawingProps) => {
  const [guess, setGuess] = useState('');
  const [peek, setPeek] = useState(false);
  const { drawer, guessed, messages, strokes, turn } = state;
  const drawing = seat === null || seat === drawer;
  const gotIt = seat !== null && guessed.includes(seat);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!guess.trim()) return;
    send('guess', guess.trim());
    setGuess('');
  };

  return (
    <>
      <div className={styles.bar}>
        <span className={styles.hint} aria-label={drawing && seat !== null ? word : `${word.length} letters`}>
          {(drawing && seat !== null) || gotIt || peek ? word : hintFor(word, timeLeft).map((letter, i) => <span key={i}>{letter}</span>)}
        </span>
        <span className={styles.time} role="timer" data-low={timeLeft < 10_000 || undefined}>
          {Math.max(0, Math.ceil(timeLeft / 1000))}
        </span>
      </div>

      <Canvas
        strokes={strokes}
        onStroke={drawing ? (stroke) => send('draw', stroke) : undefined}
        onClear={drawing ? () => send('clear', '') : undefined}
      />

      {seat === null && (
        <div className={styles.card}>
          <p>Shout out your guesses. Who got it?</p>
          <div className={styles.names}>
            {players.map(
              (name, player) =>
                player !== drawer && (
                  <Button key={player} variant="contained" color="secondary" onClick={() => send('guess', word, player)}>
                    {name}
                  </Button>
                ),
            )}
          </div>
          <div className={styles.names}>
            <Button onPointerDown={() => setPeek(true)} onPointerUp={() => setPeek(false)} onPointerLeave={() => setPeek(false)}>
              Hold to see the word
            </Button>
            <Button onClick={() => send('stop', String(turn))}>Give up</Button>
          </div>
        </div>
      )}

      {seat !== null && (
        <div className={styles.guesses}>
          {!drawing && !gotIt && (
            <form onSubmit={submit}>
              <input
                aria-label="Your guess"
                placeholder="What is it?"
                value={guess}
                maxLength={40}
                onChange={(event) => setGuess(event.target.value)}
                autoComplete="off"
                autoCapitalize="off"
              />
              <Button type="submit" variant="contained" color="secondary">
                Guess
              </Button>
            </form>
          )}
          {gotIt && <p>You got it! Waiting for the others.</p>}
          {drawing && (
            <Button variant="outlined" color="inherit" onClick={() => send('stop', String(turn))}>
              Give up
            </Button>
          )}
          <ul aria-label="Guesses" aria-live="polite">
            {messages
              .slice(-6)
              .reverse()
              .map(({ player, text }, i) => (
                <li key={messages.length - i} data-right={text === null || undefined}>
                  {text === null ? `${players[player] === YOU ? 'You' : players[player]} got it!` : `${players[player]}: ${text}`}
                </li>
              ))}
          </ul>
        </div>
      )}
    </>
  );
};

export default DrawAndGuess;
