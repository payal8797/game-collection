import type { ComponentType } from 'react';

/** Ways to play. A game lists only the ones it really supports. */
export type Mode = 'solo' | 'bot' | 'local' | 'online';

export const MODE_LABELS: Record<Mode, string> = {
  solo: 'Solo',
  bot: 'Vs bot',
  local: 'Same device',
  online: 'Online',
};

/** Shown under the chosen mode when setting up a game. */
export const MODE_HINTS: Record<Mode, string> = {
  solo: 'Just you.',
  bot: 'You against the computer.',
  local: 'Take turns on this screen.',
  online: 'You’ll get a link to send to friends. They don’t need an account.',
};

/** Index into `Setup.players`. */
export type Player = 0 | 1;

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** What was picked on the setup screen. */
export interface Setup {
  mode: Mode;
  /** In bot mode the second player is the bot. */
  players: [string, string];
  /** Index of the player who moves first. */
  first: Player;
  difficulty: Difficulty;
  /** Chosen value for each of the game's setup options, by option id. */
  options: Record<string, string>;
}

export interface Turn {
  player: Player;
  move: number;
}

/** Connects a game to a friend's device. */
export interface Online {
  /** Different for every round of every online game. */
  id: string;
  /** Which player this device is. */
  seat: Player;
  turns: Turn[];
  send: (turn: Turn) => void;
}

export interface SetupOption {
  id: string;
  label: string;
  /** Used instead of `label` when only one person is setting up the game. */
  ownLabel?: string;
  choices: string[];
  /** Selected at first. The first choice if left out. */
  initial?: string;
}

export interface GameProps {
  setup: Setup;
  online?: Online;
}

/** What was picked on the setup screen of a game for more than two. */
export interface GroupSetup {
  mode: Mode;
  /** In bot mode everyone after the first player is a bot. */
  players: string[];
  first: number;
  difficulty: Difficulty;
  options: Record<string, string>;
}

export interface GroupTurn {
  player: number;
  move: number;
  /** Who made the move, when someone else's device plays for a player who left. */
  by?: number;
}

/** Something that happened in a game where everyone can act at once. */
export interface TableEvent {
  player: number;
  /** When it happened, in milliseconds. */
  at: number;
  kind: string;
  text: string;
}

export interface Progress {
  typed: number;
  at: number;
}

/** Connects a group game to everyone else's devices. */
export interface GroupOnline {
  id: string;
  seat: number;
  /** The same for everyone, so dice and shuffles match on every device. */
  seed: number;
  /** Which players have left the page. */
  away: boolean[];
  turns: GroupTurn[];
  send: (turn: GroupTurn) => void;
  events: TableEvent[];
  sendEvent: (kind: string, text: string) => void;
  progress: Record<number, Progress | undefined>;
  sendProgress: (typed: number) => void;
  startedAt: number;
  /** The server's clock, so every device agrees on the time. */
  now: () => number;
}

export interface GroupGameProps {
  setup: GroupSetup;
  online?: GroupOnline;
}

interface BaseDefinition {
  slug: string;
  title: string;
  blurb: string;
  /** Box colour on the home page. */
  color: string;
  Cover: ComponentType;
  modes: Mode[];
  options?: SetupOption[];
  /** Setup questions that make no sense for this game. */
  skipSetup?: ('difficulty' | 'first')[];
  rules: { goal: string; steps: string[]; tips?: string[] };
}

export interface GameDefinition extends BaseDefinition {
  seats?: undefined;
  /** Loaded only when the game is opened. */
  Play: ComponentType<GameProps>;
}

export interface GroupGameDefinition extends BaseDefinition {
  /** The most players on one device or with bots, and online. */
  seats: { table: number; online: number };
  Play: ComponentType<GroupGameProps>;
}

export type AnyGame = GameDefinition | GroupGameDefinition;
