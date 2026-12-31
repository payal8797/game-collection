import { useRef, useState } from 'react';
import { useTicker } from './useTicker';

const TICK_MS = 250;

/** Whole seconds spent playing, not counting pauses. */
export const useStopwatch = (running: boolean) => {
  const [seconds, setSeconds] = useState(0);
  const total = useRef(0);
  useTicker(
    () => {
      total.current += TICK_MS;
      setSeconds(Math.floor(total.current / 1000));
    },
    running ? TICK_MS : null,
  );
  return seconds;
};

export const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
