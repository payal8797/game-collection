import { describe, expect, test } from 'vitest';
import { chooseColumn } from './FourInARow/bot';
import * as four from './FourInARow/logic';
import { chooseSquare } from './TicTacToe/bot';
import * as ttt from './TicTacToe/logic';
import type { Difficulty } from './types';

describe('Tic Tac Toe bot', () => {
  // Plays every possible sequence of human moves against the bot.
  const humanCanWin = (squares: ttt.Squares, botToMove: boolean): boolean => {
    if (ttt.winningLine(squares)) return botToMove;
    if (ttt.isFull(squares)) return false;
    if (botToMove) return humanCanWin(squares.with(chooseSquare(squares, 'O', 'Hard'), 'O'), false);
    return squares.some((mark, index) => !mark && humanCanWin(squares.with(index, 'X'), true));
  };

  test.each([true, false])('Hard never loses (bot first: %s)', (botFirst) => {
    expect(humanCanWin(ttt.emptySquares(), botFirst)).toBe(false);
  });

  test.each<Difficulty>(['Medium', 'Hard'])('%s wins when it can, and blocks otherwise', (level) => {
    expect(chooseSquare(['O', 'O', null, 'X', 'X', null, null, null, null], 'O', level)).toBe(2);
    expect(chooseSquare(['X', 'X', null, null, 'O', null, null, null, null], 'O', level)).toBe(2);
  });
});

describe('Four in a Row bot', () => {
  const play = (columns: number[]) =>
    columns.reduce((board, col, i) => four.dropDisc(board, col, i % 2 ? 'Yellow' : 'Red'), four.emptyBoard());

  test.each<Difficulty>(['Medium', 'Hard'])('%s wins when it can, and blocks otherwise', (level) => {
    expect(chooseColumn(play([0, 6, 0, 6, 1, 6, 0]), 'Yellow', level)).toBe(6);
    expect(chooseColumn(play([0, 6, 0, 6, 0]), 'Yellow', level)).toBe(0);
  });

  const winner = (red: Difficulty, yellow: Difficulty) => {
    let board = four.emptyBoard();
    for (let turn = 0; !four.isFull(board); turn++) {
      const disc = turn % 2 ? 'Yellow' : 'Red';
      const col = chooseColumn(board, disc, disc === 'Red' ? red : yellow);
      const row = four.landingRow(board, col);
      expect(row).toBeGreaterThanOrEqual(0);
      board = four.dropDisc(board, col, disc);
      if (four.winningCells(board, [row, col])) return disc;
    }
    return null;
  };

  test('each level beats the one below, even going second', { timeout: 60_000 }, () => {
    // Strong play often ends in a draw, so compare wins with losses.
    const lead = (level: Difficulty, below: Difficulty, games: number) =>
      Array.from({ length: games }, () => winner(below, level)).reduce(
        (total, disc) => total + (disc === 'Yellow' ? 1 : disc === 'Red' ? -1 : 0),
        0,
      );
    expect(lead('Medium', 'Easy', 20)).toBeGreaterThan(5);
    expect(lead('Hard', 'Medium', 12)).toBeGreaterThan(0);
  });
});
