import { useEffect, useRef } from 'react';
import { usePaused } from './usePaused';

/** Calls `onTick` every `delay` milliseconds. Pass null to stop. */
export const useTicker = (onTick: () => void, delay: number | null) => {
  const latest = useRef(onTick);
  useEffect(() => {
    latest.current = onTick;
  });
  const paused = usePaused();
  useEffect(() => {
    if (delay === null || paused) return;
    const timer = setInterval(() => latest.current(), delay);
    return () => clearInterval(timer);
  }, [delay, paused]);
};

/** Calls `onFrame` before each screen refresh with the seconds since the last one. */
export const useFrames = (onFrame: (seconds: number) => void, running: boolean) => {
  const latest = useRef(onFrame);
  useEffect(() => {
    latest.current = onFrame;
  });
  const paused = usePaused();
  useEffect(() => {
    if (!running || paused) return;
    let previous: number | undefined;
    let request = requestAnimationFrame(function frame(now) {
      // Caps long gaps so nothing jumps after a slow frame.
      if (previous !== undefined) latest.current(Math.min((now - previous) / 1000, 0.05));
      previous = now;
      request = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(request);
  }, [running, paused]);
};
