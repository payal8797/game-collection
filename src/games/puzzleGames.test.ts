import { describe, expect, test } from 'vitest';
import * as sudoku from './Sudoku/logic';
import * as words from './WordGuess/logic';
import { ALLOWED, ANSWERS } from './WordGuess/words';

describe('Sudoku', () => {
  test.each(Object.entries(sudoku.CLUES))('%s puzzles have one solution', (_, clues) => {
    for (let i = 0; i < 5; i++) {
      const puzzle = sudoku.newPuzzle(clues);
      expect(sudoku.countSolutions(puzzle)).toBe(1);
      expect(puzzle.some((_, index) => sudoku.conflicts(puzzle, index))).toBe(false);
      const filled = puzzle.filter(Boolean).length;
      expect(filled).toBeGreaterThanOrEqual(clues);
      expect(filled).toBeLessThanOrEqual(clues + 3);
    }
  });

  test('knows a solved grid from a wrong one', () => {
    const solved = Array.from({ length: 81 }, (_, i) => {
      const row = Math.floor(i / 9);
      return ((row * 3 + Math.floor(row / 3) + (i % 9)) % 9) + 1;
    });
    expect(sudoku.isSolved(solved)).toBe(true);
    expect(sudoku.isSolved(solved.with(0, solved[1]))).toBe(false);
    expect(sudoku.isSolved(solved.with(0, 0))).toBe(false);
  });
});

describe('Word Guess', () => {
  test.each([
    ['crane', 'crane', 'ccccc'],
    ['eerie', 'where', 'p.p.c'],
    ['llama', 'hello', 'pp...'],
    ['sleep', 'speed', 'c.ccp'],
  ])('marks %s against %s', (guess, answer, expected) => {
    const short = words.scoreGuess(guess, answer).map((mark) => (mark === 'absent' ? '.' : mark[0]));
    expect(short.join('')).toBe(expected);
  });

  test('every answer can be guessed, and the daily word covers the whole list', () => {
    expect(ANSWERS.filter((word) => !ALLOWED.has(word))).toEqual([]);
    const days = Array.from({ length: ANSWERS.length }, (_, day) => words.dailyAnswer(ANSWERS, 20_000 + day));
    expect(new Set(days).size).toBe(ANSWERS.length);
  });

  test('the word changes at local midnight', () => {
    const lateEvening = words.dayNumber(new Date(2027, 0, 1, 23, 59));
    expect(words.dayNumber(new Date(2027, 0, 1, 0, 1))).toBe(lateEvening);
    expect(words.dayNumber(new Date(2027, 0, 2, 0, 0))).toBe(lateEvening + 1);
  });

  test('shared results show no letters', () => {
    expect(words.shareText(['sleep', 'speed'], 'speed', 'LINK')).toBe('Word Guess 2/6\n🟩⬛🟩🟩🟨\n🟩🟩🟩🟩🟩\nLINK');
  });
});
