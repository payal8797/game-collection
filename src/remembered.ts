import type { AnyGame, GroupSetup, Setup } from './games/types';
import { load, save } from './storage';

const NAME_KEY = 'player-name';
const RECENT_KEY = 'recent-games';
const MAX_RECENT = 4;

/** The name last used online, so nobody has to type it twice. */
export const loadName = () => {
  const name = load(NAME_KEY);
  return typeof name === 'string' ? name.slice(0, 20) : '';
};
export const saveName = (name: string) => save(NAME_KEY, name);

/** Slugs of the last few games played, newest first. */
export const loadRecent = (): string[] => {
  const recent = load(RECENT_KEY);
  return Array.isArray(recent) ? recent.filter((slug) => typeof slug === 'string') : [];
};
export const saveRecent = (slug: string) => save(RECENT_KEY, [slug, ...loadRecent().filter((other) => other !== slug)].slice(0, MAX_RECENT));

const setupKey = (game: AnyGame) => `setup:${game.slug}`;

/** The choices made last time. Undefined if there are none, or the game has changed since. */
export const loadSetup = <AnySetup extends Setup | GroupSetup>(game: AnyGame): AnySetup | undefined => {
  const setup = load(setupKey(game)) as AnySetup | null;
  if (!setup || !game.modes.includes(setup.mode) || !Array.isArray(setup.players)) return undefined;
  const upToDate = (game.options ?? []).every(({ id, choices }) => choices.includes(setup.options?.[id]));
  const fits = !game.seats || setup.players.length <= game.seats.table;
  return upToDate && fits ? setup : undefined;
};
export const saveSetup = (game: AnyGame, setup: Setup | GroupSetup) => save(setupKey(game), setup);
