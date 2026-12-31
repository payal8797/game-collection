import type { ComponentType } from 'react';

/** Ways to play. A game lists only the ones it really supports. */
export type Mode = 'solo' | 'bot' | 'local' | 'online';

export const MODE_LABELS: Record<Mode, string> = {
  solo: 'Solo',
  bot: 'Against the bot',
  local: 'Two players, one device',
  online: 'Online with a friend',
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
  onOverChange: (over: boolean) => void;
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

export interface GameDefinition {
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
  /** Loaded only when the game is opened. */
  Play: ComponentType<GameProps>;
}
