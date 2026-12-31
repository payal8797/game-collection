import { expect, test } from 'vitest';
import { engine as checkers } from './Checkers/engine';
import { engine as mancala } from './Mancala/engine';
import { storeOf } from './Mancala/logic';
import type { Difficulty, Player } from './types';
import { engine as ultimate } from './UltimateTicTacToe/engine';
import type { Engine } from './useTurnGame';

/** 1 if player 1 wins, -1 if they lose, 0 for a draw. */
const playOut = <State>(engine: Engine<State>, levels: [Difficulty, Difficulty], first: Player, result: (state: State) => number) => {
  let state = engine.start({ mode: 'bot', players: ['A', 'B'], first, difficulty: 'Easy', options: {} });
  for (let turn = engine.turn(state); turn !== null; turn = engine.turn(state)) {
    state = engine.play(state, engine.chooseMove(state, levels[turn]))!;
  }
  return result(state);
};

const lead = (games: number, play: (first: Player) => number) =>
  Array.from({ length: games }, (_, i) => play((i % 2) as Player)).reduce((a, b) => a + b, 0);

test.concurrent.each<[Difficulty, Difficulty, number]>([['Medium', 'Easy', 10], ['Hard', 'Medium', 6]])(
  'Checkers: %s beats %s',
  { timeout: 60_000 },
  async (better, worse, games) => {
    const result = lead(games, (first) =>
      playOut(checkers, [better, worse], first, ({ moves, turn }) => (moves.length ? 0 : turn === 0 ? -1 : 1)),
    );
    expect(result).toBeGreaterThan(games / 4);
  },
);

test.each<[Difficulty, Difficulty, number]>([['Medium', 'Easy', 20], ['Hard', 'Medium', 10]])(
  'Mancala: %s beats %s',
  { timeout: 60_000 },
  (better, worse, games) => {
    const result = lead(games, (first) =>
      playOut(mancala, [better, worse], first, ({ seeds }) => Math.sign(seeds[storeOf(0)] - seeds[storeOf(1)])),
    );
    expect(result).toBeGreaterThan(games / 4);
  },
);

test.each<[Difficulty, Difficulty, number]>([['Medium', 'Easy', 20], ['Hard', 'Medium', 8]])(
  'Ultimate Tic Tac Toe: %s beats %s',
  { timeout: 60_000 },
  (better, worse, games) => {
    const result = lead(games, (first) =>
      playOut(ultimate, [better, worse], first, ({ winner }) => (winner === 'draw' ? 0 : winner === 0 ? 1 : -1)),
    );
    expect(result).toBeGreaterThan(games / 4);
  },
);
