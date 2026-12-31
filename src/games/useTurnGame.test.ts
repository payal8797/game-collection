import { expect, test } from 'vitest';
import { engine as dots } from './DotsAndBoxes/engine';
import { engine as four } from './FourInARow/engine';
import { engine as gomoku } from './Gomoku/engine';
import { engine as reversi } from './Reversi/engine';
import { engine as ticTacToe } from './TicTacToe/engine';
import type { Setup } from './types';
import { replay, type Engine } from './useTurnGame';

const setup: Setup = {
  mode: 'online',
  players: ['Ana', 'Ben'],
  first: 1,
  difficulty: 'Easy',
  options: { size: '3 × 3', mark: 'X' },
};

test('turns made out of order or on a taken square are skipped', () => {
  const state = replay(ticTacToe, setup, [
    { player: 0, move: 0 }, // Ben goes first, so this doesn't count.
    { player: 1, move: 4 },
    { player: 1, move: 5 }, // Ben again.
    { player: 0, move: 4 }, // Taken.
    { player: 0, move: 8 },
  ]);
  expect(state.squares).toEqual([null, null, null, null, 'O', null, null, null, 'X']);
});

// Moves arrive from another person's browser, so nothing they send should break a game.
test.each<[string, Engine<unknown>]>([
  ['Tic Tac Toe', ticTacToe as Engine<unknown>],
  ['Four in a Row', four as Engine<unknown>],
  ['Dots and Boxes', dots as Engine<unknown>],
  ['Gomoku', gomoku as Engine<unknown>],
  ['Reversi', reversi as Engine<unknown>],
])('%s rejects impossible moves', (_, engine) => {
  for (const move of [-1, 0.5, 999, NaN]) expect(engine.play(engine.start(setup), move)).toBeNull();
});
