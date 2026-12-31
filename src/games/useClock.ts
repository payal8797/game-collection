import { useEffect, useState } from 'react';

const deviceClock = () => Date.now();

/** The current time in milliseconds, refreshed every `delay`. Opening the rules doesn't stop it. */
export const useClock = (delay: number, running: boolean, read: () => number = deviceClock) => {
  const [now, setNow] = useState(read);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(read()), delay);
    return () => clearInterval(timer);
  }, [delay, running, read]);
  return now;
};
