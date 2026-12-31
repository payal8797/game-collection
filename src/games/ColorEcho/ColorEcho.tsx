import { Button } from '@mui/material';
import { useCallback, useEffect, useRef, useState } from 'react';
import Stats from '../../components/Stats';
import Status from '../../components/Status';
import { useBest } from '../useBest';
import { usePaused } from '../usePaused';
import styles from './ColorEcho.module.css';

const PADS = [
  { name: 'Green', note: 392 },
  { name: 'Red', note: 330 },
  { name: 'Yellow', note: 262 },
  { name: 'Blue', note: 196 },
];
const PRESS_MS = 220;

const randomPad = () => Math.floor(Math.random() * PADS.length);

const ColorEcho = () => {
  const [sequence, setSequence] = useState<number[]>([]);
  const [phase, setPhase] = useState<'ready' | 'showing' | 'repeating' | 'lost'>('ready');
  const [position, setPosition] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [sound, setSound] = useState(true);
  const [best, recordBest] = useBest('color-echo', 'higher');
  const paused = usePaused();

  const audio = useRef<AudioContext | null>(null);
  useEffect(() => () => void audio.current?.close(), []);

  const playNote = useCallback(
    (pad: number, milliseconds: number) => {
      if (!sound || !audio.current) return;
      const { currentTime, destination } = audio.current;
      const oscillator = audio.current.createOscillator();
      const volume = audio.current.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.value = PADS[pad].note;
      volume.gain.setValueAtTime(0.2, currentTime);
      volume.gain.exponentialRampToValueAtTime(0.001, currentTime + milliseconds / 1000);
      oscillator.connect(volume).connect(destination);
      oscillator.start();
      oscillator.stop(currentTime + milliseconds / 1000);
    },
    [sound],
  );

  // Shows the sequence one pad at a time, a little faster as it grows.
  useEffect(() => {
    if (phase !== 'showing' || paused) return;
    const lightFor = Math.max(200, 460 - sequence.length * 18);
    const timers = sequence.flatMap((pad, index) => {
      const start = 600 + index * (lightFor + 130);
      return [
        setTimeout(() => {
          setLit(pad);
          playNote(pad, lightFor);
        }, start),
        setTimeout(() => setLit(null), start + lightFor),
      ];
    });
    // The player's last press from the round before is still lit.
    timers.push(setTimeout(() => setLit(null), PRESS_MS));
    timers.push(setTimeout(() => setPhase('repeating'), 600 + sequence.length * (lightFor + 130)));
    return () => {
      timers.forEach(clearTimeout);
      setLit(null);
    };
  }, [phase, sequence, paused, playNote]);

  // Turns off the pad the player just pressed.
  useEffect(() => {
    if (phase === 'showing' || phase === 'lost' || lit === null) return;
    const timer = setTimeout(() => setLit(null), PRESS_MS);
    return () => clearTimeout(timer);
  }, [phase, lit, position]);

  const start = () => {
    // Browsers only allow sound after a click.
    if ('AudioContext' in window) audio.current ??= new AudioContext();
    setSequence([randomPad()]);
    setPosition(0);
    setPhase('showing');
  };

  const press = (pad: number) => {
    if (phase !== 'repeating') return;
    if (pad !== sequence[position]) {
      setLit(sequence[position]); // Shows which one it should have been.
      setPhase('lost');
      return;
    }
    playNote(pad, PRESS_MS);
    setLit(pad);
    if (position + 1 < sequence.length) {
      setPosition(position + 1);
      return;
    }
    recordBest(sequence.length);
    setSequence([...sequence, randomPad()]);
    setPosition(0);
    setPhase('showing');
  };

  const round = Math.max(0, phase === 'ready' ? 0 : sequence.length - 1);
  const status = {
    ready: 'Watch, then repeat',
    showing: 'Watch…',
    repeating: `Your turn: ${position} of ${sequence.length}`,
    lost: `It was ${PADS[sequence[position]]?.name.toLowerCase()}!`,
  }[phase];

  return (
    <>
      <Status over={phase === 'lost'}>{status}</Status>
      <Stats items={[['Score', round], ['Best', best ?? 0]]} />
      <div className={styles.pads} data-active={phase === 'repeating' || undefined}>
        {PADS.map(({ name }, pad) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            aria-disabled={phase !== 'repeating'}
            data-pad={name}
            data-lit={lit === pad || undefined}
            onClick={() => press(pad)}
          />
        ))}
      </div>
      <div className={styles.controls}>
        {phase === 'ready' && (
          <Button variant="contained" color="secondary" size="large" onClick={start}>
            Start
          </Button>
        )}
        <Button color="inherit" aria-pressed={sound} onClick={() => setSound(!sound)}>
          {sound ? 'Sound on' : 'Sound off'}
        </Button>
      </div>
    </>
  );
};

export default ColorEcho;
