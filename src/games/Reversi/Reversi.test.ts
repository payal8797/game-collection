import { expect, test } from 'vitest';
import type { Difficulty, Player } from '../types';
import { chooseMove } from './bot';
import { countDiscs, legalMoves, newGame, playMove, type Discs, type ReversiState } from './logic';

test('opening moves and flipping follow the rules', () => {
  const game = newGame(0);
  expect(legalMoves(game.discs, 0)).toEqual([19, 26, 37, 44]);
  const next = playMove(game, 19);
  expect(countDiscs(next.discs)).toEqual([4, 1]);
  expect(next.turn).toBe(1);
});

test('a player with no move is skipped, and the game ends when nobody can move', () => {
  const discs: Discs = Array(64).fill(null);
  discs[1] = 1; // Black takes this one from 0 to 2.
  discs[2] = 0;
  discs[9] = 1;
  discs[25] = 1;
  for (const index of [33, 41, 49, 57]) discs[index] = 0; // Leaves white nowhere to play.
  const state: ReversiState = { discs, turn: 0, skipped: false, over: false };
  const next = playMove(state, 0);
  expect(next).toMatchObject({ turn: 0, skipped: true, over: false });
  expect(playMove(next, 17)).toMatchObject({ over: true });
});

const playOut = (levels: [Difficulty, Difficulty], first: Player) => {
  let game = newGame(first);
  while (!game.over) {
    const move = chooseMove(game.discs, game.turn, levels[game.turn]);
    expect(legalMoves(game.discs, game.turn)).toContain(move);
    game = playMove(game, move);
  }
  const [a, b] = countDiscs(game.discs);
  return Math.sign(a - b);
};

test.each<[Difficulty, Difficulty, number]>([['Medium', 'Easy', 40], ['Hard', 'Medium', 12]])(
  '%s beats %s',
  { timeout: 60_000 },
  (better, worse, games) => {
    let lead = 0;
    for (let i = 0; i < games; i++) lead += playOut([better, worse], (i % 2) as Player);
    expect(lead).toBeGreaterThan(games / 6);
  },
);
