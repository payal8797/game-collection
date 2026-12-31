import type { Player } from '../types';

export const PITS = 6;

/** Player 1's pits are 0 to 5 and their store is 6. Player 2's pits are 7 to 12 and their store is 13. */
export type Seeds = number[];

export interface MancalaState {
  seeds: Seeds;
  turn: Player;
  over: boolean;
  /** What the last move did, for the message above the board. */
  event: 'again' | 'capture' | null;
  lastPit: number | null;
}

export const storeOf = (player: Player) => (player === 0 ? 6 : 13);
export const pitOf = (player: Player, pit: number) => (player === 0 ? pit : 7 + pit);

export const newGame = (first: Player): MancalaState => ({
  seeds: Array.from({ length: 14 }, (_, i) => (i === 6 || i === 13 ? 0 : 4)),
  turn: first,
  over: false,
  event: null,
  lastPit: null,
});

const sideTotal = (seeds: Seeds, player: Player) => {
  let total = 0;
  for (let pit = 0; pit < PITS; pit++) total += seeds[pitOf(player, pit)];
  return total;
};

/** `pit` is 0 to 5, counted from the player's own left. */
export const sow = (state: MancalaState, pit: number): MancalaState | null => {
  const { turn } = state;
  const start = pitOf(turn, pit);
  if (state.over || !Number.isInteger(pit) || pit < 0 || pit >= PITS || !state.seeds[start]) return null;

  const seeds = [...state.seeds];
  const other: Player = turn === 0 ? 1 : 0;
  let hand = seeds[start];
  seeds[start] = 0;
  let position = start;
  while (hand) {
    position = (position + 1) % 14;
    if (position === storeOf(other)) continue;
    seeds[position]++;
    hand--;
  }

  const again = position === storeOf(turn);
  const own = turn === 0 ? position < 6 : position > 6 && position < 13;
  const capture = own && seeds[position] === 1 && seeds[12 - position] > 0;
  if (capture) {
    seeds[storeOf(turn)] += 1 + seeds[12 - position];
    seeds[position] = 0;
    seeds[12 - position] = 0;
  }

  const over = !sideTotal(seeds, 0) || !sideTotal(seeds, 1);
  if (over) {
    // Whoever still has seeds on their side keeps them.
    for (const player of [0, 1] as const) {
      seeds[storeOf(player)] += sideTotal(seeds, player);
      for (let i = 0; i < PITS; i++) seeds[pitOf(player, i)] = 0;
    }
  }
  return { seeds, turn: again ? turn : other, over, event: again ? 'again' : capture ? 'capture' : null, lastPit: start };
};
