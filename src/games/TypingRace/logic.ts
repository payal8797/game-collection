import { randomAt } from '../random';
import type { Difficulty } from '../types';
import { TEXTS } from './texts';

export const COUNTDOWN_MS = 4000;
/** The race ends after this, even if someone is still typing. */
export const LIMIT_MS = 180_000;

export const textFor = (seed: number) => TEXTS[Math.floor(randomAt(seed, 0) * TEXTS.length)];

/** Words per minute, counting five characters as a word. */
export const wordsPerMinute = (typed: number, ms: number) => (ms > 0 ? Math.round(typed / 5 / (ms / 60_000)) : 0);

/** The word being typed, and where it starts, after `typed` correct characters. */
export const wordAt = (text: string, typed: number) => {
  const start = typed === 0 ? 0 : text.lastIndexOf(' ', typed - 1) + 1;
  const end = text.indexOf(' ', start);
  return { start, word: text.slice(start, end === -1 ? text.length : end), last: end === -1 };
};

/** How many characters of `input` are right, from the start. */
export const matching = (word: string, input: string) => {
  let count = 0;
  while (count < input.length && input[count] === word[count]) count++;
  return count;
};

/** Phones like to swap in curly quotes and long dashes. */
export const plain = (input: string) => input.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-');

const BOT_SPEED: Record<Difficulty, [number, number]> = { Easy: [18, 30], Medium: [35, 50], Hard: [60, 85] };

/** How long this bot takes to type the text, in milliseconds. */
export const botTime = (length: number, difficulty: Difficulty, seed: number, seat: number) => {
  const [slow, fast] = BOT_SPEED[difficulty];
  const speed = slow + (fast - slow) * randomAt(seed, seat);
  return (length / 5 / speed) * 60_000;
};

export interface Racer {
  typed: number;
  /** Milliseconds from the start, or null if still typing. */
  finished: number | null;
}

/** Place of each racer, from 1. People who haven't finished are ordered by how far they got. */
export const placesOf = (racers: Racer[]) => {
  const ahead = (a: Racer, b: Racer) => {
    if (a.finished !== null && b.finished !== null) return a.finished < b.finished;
    if (a.finished !== null || b.finished !== null) return a.finished !== null;
    return a.typed > b.typed;
  };
  return racers.map((racer) => 1 + racers.filter((other) => ahead(other, racer)).length);
};
