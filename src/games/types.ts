import type { ComponentType } from 'react';

/** Ways to play. A game lists only the ones it really supports. */
export type Mode = 'solo' | 'bot' | 'local' | 'online';

export const MODE_LABELS: Record<Mode, string> = {
  solo: 'Solo',
  bot: 'Against the bot',
  local: 'Two players, one device',
  online: 'Online with a friend',
};

/** What was picked on the setup screen. */
export interface Setup {
  mode: Mode;
  players: [string, string];
  /** Chosen value for each of the game's setup options, by option id. */
  options: Record<string, string>;
}

export interface SetupOption {
  id: string;
  label: string;
  choices: string[];
}

export interface GameProps {
  setup: Setup;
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
  rules: { goal: string; steps: string[]; tips?: string[] };
  /** Loaded only when the game is opened. */
  Play: ComponentType<GameProps>;
}
