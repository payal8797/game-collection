import { describe, expect, test } from 'vitest';
import * as four from './FourInARow/logic';
import * as hangman from './Hangman/logic';
import { shuffledDeck } from './MemoryMatch/logic';
import * as ttt from './TicTacToe/logic';

describe('Tic Tac Toe', () => {
  test('finds a win and leaves a drawn board without one', () => {
    expect(ttt.winningLine(['X', 'O', null, 'O', 'X', null, null, null, 'X'])).toEqual([0, 4, 8]);
    const drawn: ttt.Squares = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
    expect(ttt.winningLine(drawn)).toBeNull();
    expect(ttt.isFull(drawn)).toBe(true);
  });
});

describe('Four in a Row', () => {
  const parse = (rows: string[]): four.Board =>
    rows.map((row) => [...row].map((c) => (c === 'R' ? 'Red' : c === 'Y' ? 'Yellow' : null)));

  test('discs stack and a full column has no landing row', () => {
    let board = four.emptyBoard();
    for (let i = 0; i < four.ROWS; i++) {
      expect(four.landingRow(board, 3)).toBe(four.ROWS - 1 - i);
      board = four.dropDisc(board, 3, 'Red');
    }
    expect(four.landingRow(board, 3)).toBe(-1);
  });

  test.each([
    ['across', ['.......', '.......', '.......', '.......', '.......', 'RRRR...'], [5, 1]],
    ['down', ['.......', '.......', 'R......', 'R......', 'R......', 'R......'], [2, 0]],
    ['diagonal down', ['.......', '.......', 'R......', '.R.....', '..R....', '...R...'], [3, 1]],
    ['diagonal up', ['.......', '.......', '...R...', '..R....', '.R.....', 'R......'], [5, 0]],
  ])('wins %s', (_, rows, last) => {
    expect(four.winningCells(parse(rows), last as four.Cell)).toHaveLength(4);
  });

  test('three is not a win', () => {
    expect(four.winningCells(parse(['.......', '.......', '.......', '.......', '.......', 'RRRYR..']), [5, 1])).toBeNull();
  });
});

describe('Hangman', () => {
  test('a phrase with spaces and punctuation can be solved', () => {
    const phrase = hangman.normalizePhrase("  it's   a café ");
    expect(phrase).toBe("IT'S A CAFE");
    expect(hangman.isSolved(phrase, [...'ITSACF'])).toBe(false);
    expect(hangman.isSolved(phrase, [...'ITSACFE'])).toBe(true);
  });

  test('blank or letterless input is not playable', () => {
    expect(hangman.isPlayable(hangman.normalizePhrase('   '))).toBe(false);
    expect(hangman.isPlayable('123')).toBe(false);
  });
});

test('Memory Match deck has two of each letter', () => {
  expect(shuffledDeck().sort().join('')).toBe('AABBCCDDEEFF');
});
