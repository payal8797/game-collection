import { shuffleWith } from '../random';
import type { TableEvent } from '../types';
import { WORDS } from './words';

export const DRAW_MS = 80_000;
const CHOICES = 3;

export interface Rules {
  players: number;
  first: number;
  /** How many times each player draws. */
  rounds: number;
  seed: number;
  /** When people share a device they shout out, so the first right guess ends the turn. */
  firstGuessEnds: boolean;
}

export interface Message {
  player: number;
  /** Null when the guess was right, so the word isn't given away. */
  text: string | null;
}

export interface DrawState {
  /** Counts up with every turn, including the finished ones. */
  turn: number;
  /** Null once the game is over. */
  drawer: number | null;
  choices: string[];
  /** Null while the drawer is choosing. */
  word: string | null;
  endsAt: number;
  /** Who has guessed it, in order. */
  guessed: number[];
  strokes: string[];
  messages: Message[];
  scores: number[];
  /** How the turn before this one ended. */
  previous: { word: string; guessed: number[]; drawer: number } | null;
}

/** Ignores capitals, spaces, punctuation and accents. */
export const simplify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z]/g, '');

const beginTurn = (rules: Rules, turn: number, scores: number[], previous: DrawState['previous']): DrawState => {
  const over = turn >= rules.players * rules.rounds;
  const deck = shuffleWith(WORDS, rules.seed);
  return {
    turn,
    drawer: over ? null : (rules.first + turn) % rules.players,
    choices: over ? [] : Array.from({ length: CHOICES }, (_, i) => deck[(turn * CHOICES + i) % deck.length]),
    word: null,
    endsAt: 0,
    guessed: [],
    strokes: [],
    messages: [],
    scores,
    previous,
  };
};

const endTurn = (rules: Rules, state: DrawState): DrawState => {
  const { drawer, word, guessed, turn } = state;
  // The first to guess gets 3 points, the second 2, and the rest 1. The drawer gets 2 if anyone did.
  const scores = state.scores.map((score, player) => {
    if (player === drawer) return score + (guessed.length ? 2 : 0);
    const place = guessed.indexOf(player);
    return place < 0 ? score : score + Math.max(3 - place, 1);
  });
  return beginTurn(rules, turn + 1, scores, word === null ? null : { word, guessed, drawer: drawer! });
};

const settle = (rules: Rules, state: DrawState, now: number) =>
  state.word !== null && now >= state.endsAt ? endTurn(rules, state) : state;

const apply = (rules: Rules, state: DrawState, { player, at, kind, text }: TableEvent): DrawState => {
  const { drawer, word, choices, guessed } = state;
  if (drawer === null || player < 0 || player >= rules.players) return state;

  // Anyone can move on from a player who isn't choosing. After that, only the drawer can stop.
  if (kind === 'stop') {
    if (Number(text) !== state.turn) return state;
    return word === null || player === drawer ? endTurn(rules, state) : state;
  }
  if (word === null) {
    if (kind !== 'pick' || player !== drawer || !choices.includes(text)) return state;
    return { ...state, word: text, endsAt: at + DRAW_MS };
  }
  if (player === drawer) {
    if (kind === 'draw') return { ...state, strokes: [...state.strokes, text] };
    return kind === 'clear' ? { ...state, strokes: [] } : state;
  }
  if (kind !== 'guess' || guessed.includes(player)) return state;
  if (simplify(text) !== simplify(word)) return { ...state, messages: [...state.messages, { player, text }] };

  const next: DrawState = { ...state, guessed: [...guessed, player], messages: [...state.messages, { player, text: null }] };
  const done = rules.firstGuessEnds || next.guessed.length === rules.players - 1;
  return done ? endTurn(rules, next) : next;
};

/** Works out the whole game from what has happened so far. Every device gets the same answer. */
export const playEvents = (rules: Rules, events: TableEvent[], now: number): DrawState => {
  const start = beginTurn(rules, 0, Array<number>(rules.players).fill(0), null);
  const state = events.reduce((current, event) => apply(rules, settle(rules, current, event.at), event), start);
  return settle(rules, state, now);
};

/** Blanks for the word. The first letter appears halfway through. */
export const hintFor = (word: string, timeLeft: number) =>
  [...word].map((letter, i) => (letter === ' ' ? ' ' : i === 0 && timeLeft < DRAW_MS / 2 ? letter : '_'));

export const INKS = ['#17213c', '#e2352b', '#2f6bff', '#1f9d5b', '#ffb700', '#8a4f24', '#ff8fbd', '#ffffff'];
export const INK_NAMES = ['Black', 'Red', 'Blue', 'Green', 'Yellow', 'Brown', 'Pink', 'Eraser'];
export const ERASER = 7;
export const CANVAS = { width: 800, height: 600 };

export interface Stroke {
  ink: number;
  points: [number, number][];
}

export const packStroke = ({ ink, points }: Stroke) => `${ink};${points.map(([x, y]) => `${Math.round(x)},${Math.round(y)}`).join(' ')}`;

/** Returns null for anything that isn't a proper stroke, since it comes from someone else's browser. */
export const unpackStroke = (text: string): Stroke | null => {
  const match = /^([0-7]);(-?\d{1,4},-?\d{1,4}(?: -?\d{1,4},-?\d{1,4})*)$/.exec(text);
  if (!match) return null;
  return { ink: Number(match[1]), points: match[2].split(' ').map((point) => point.split(',').map(Number) as [number, number]) };
};
