import { useState } from 'react';

const read = (key: string): number | null => {
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? null : Number(saved);
  } catch {
    return null; // Storage can be blocked, for example in private windows.
  }
};

/** Remembers the best result on this device. */
export const useBest = (name: string, better: 'higher' | 'lower') => {
  const key = `best:${name}`;
  const [best, setBest] = useState(() => read(key));

  const record = (value: number) => {
    if (best !== null && (better === 'higher' ? value <= best : value >= best)) return;
    setBest(value);
    try {
      localStorage.setItem(key, String(value));
    } catch {
      // The score still shows until the page is closed.
    }
  };

  return [best, record] as const;
};
