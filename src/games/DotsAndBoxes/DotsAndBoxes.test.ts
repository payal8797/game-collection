import { expect, test } from 'vitest';
import type { Difficulty, Player } from '../types';
import { chooseLine } from './bot';
import { boxLines, countBoxes, drawLine, isOver, newGame } from './logic';

test('closing a box claims it and gives another turn', () => {
  let game = newGame(3, 0);
  for (const line of boxLines(3, 4)) game = drawLine(game, line);
  // Four lines, so player 2 drew the last one.
  expect(game.boxes[4]).toBe(1);
  expect(game.turn).toBe(1);
  expect(countBoxes(game)).toEqual([0, 1]);
});

const playOut = (levels: [Difficulty, Difficulty], size: number, first: Player) => {
  let game = newGame(size, first);
  let moves = 0;
  while (!isOver(game)) {
    const line = chooseLine(game, levels[game.turn]);
    expect(game.lines[line]).toBeNull();
    game = drawLine(game, line);
    moves++;
  }
  expect(moves).toBe(2 * size * (size + 1));
  const [a, b] = countBoxes(game);
  expect(a + b).toBe(size * size);
  return a - b;
};

test.each<[Difficulty, Difficulty]>([['Medium', 'Easy'], ['Hard', 'Medium']])('%s beats %s', (better, worse) => {
  const margins = Array.from({ length: 30 }, (_, i) => playOut([better, worse], 4, (i % 2) as Player));
  const lead = margins.reduce((total, margin) => total + Math.sign(margin), 0);
  expect(lead).toBeGreaterThan(5);
});
