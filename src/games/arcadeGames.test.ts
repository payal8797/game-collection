import { describe, expect, test } from 'vitest';
import * as bricks from './BrickBreaker/logic';
import * as blocks from './FallingBlocks/logic';
import * as snake from './Snake/logic';

describe('Snake', () => {
  const at = (x: number, y: number) => ({ x, y });
  const base: snake.SnakeState = {
    snake: [at(5, 5), at(4, 5), at(3, 5)],
    direction: 'right',
    turns: [],
    food: at(6, 5),
    status: 'playing',
  };

  test('grows when it eats, and new food lands on a free square', () => {
    const next = snake.stepSnake(base);
    expect(next.snake).toEqual([at(6, 5), at(5, 5), at(4, 5), at(3, 5)]);
    expect(next.snake).not.toContainEqual(next.food);
    expect(snake.snakeScore(next)).toBe(1);
  });

  test('cannot turn back on itself, even with two quick presses', () => {
    expect(snake.turnSnake(base, 'left')).toBe(base);
    const quick = snake.turnSnake(snake.turnSnake(base, 'up'), 'down');
    expect(quick.turns).toEqual(['up']);
    expect(snake.turnSnake(snake.turnSnake(base, 'up'), 'left').turns).toEqual(['up', 'left']);
  });

  test('may follow its own tail, but not hit walls or its body', () => {
    const loop = { ...base, snake: [at(5, 5), at(5, 6), at(6, 6), at(6, 5)], food: at(0, 0) };
    expect(snake.stepSnake(loop).status).toBe('playing');
    expect(snake.stepSnake({ ...loop, snake: [...loop.snake, at(7, 5)] }).status).toBe('lost');
    expect(snake.stepSnake({ ...base, snake: [at(16, 5), at(15, 5)], food: at(0, 0) }).status).toBe('lost');
  });
});

describe('Falling Blocks', () => {
  test('clears full lines and moves the rest down', () => {
    const state = blocks.newBlocks();
    const board: blocks.BlocksState['board'] = state.board.map((row, r) =>
      row.map((_, c) => (r >= 18 && c < 8 ? 'J' : null)),
    );
    board[17][0] = 'T';
    let next: blocks.BlocksState = { ...state, board, piece: blocks.newPiece('O') };
    for (let i = 0; i < 4; i++) next = blocks.shift(next, 1);
    next = blocks.drop(next);
    expect(next).toMatchObject({ lines: 2, score: 300, over: false });
    expect(next.board[19].filter(Boolean)).toEqual(['T']);
    expect(next.board).toHaveLength(blocks.ROWS);
  });

  test('pieces never leave the board or overlap, however they are moved', () => {
    for (let game = 0; game < 30; game++) {
      let state = blocks.newBlocks();
      for (let i = 0; i < 3000 && !state.over; i++) {
        const roll = Math.random();
        state =
          roll < 0.3 ? blocks.shift(state, -1) : roll < 0.6 ? blocks.shift(state, 1) : roll < 0.8 ? blocks.rotate(state) : roll < 0.95 ? blocks.fall(state) : blocks.drop(state);
        if (state.over) break;
        for (const [row, col] of blocks.pieceSquares(state.piece)) {
          expect(col >= 0 && col < blocks.COLS && row < blocks.ROWS).toBe(true);
          if (row >= 0) expect(state.board[row][col]).toBeNull();
        }
      }
      expect(state.over).toBe(true);
    }
  });

  test('four rotations bring a piece back', () => {
    let state = blocks.fall(blocks.fall(blocks.newBlocks()));
    const before = blocks.pieceSquares(state.piece).map(String).sort();
    for (let i = 0; i < 4; i++) state = blocks.rotate(state);
    expect(blocks.pieceSquares(state.piece).map(String).sort()).toEqual(before);
  });
});

describe('Brick Breaker', () => {
  test('a paddle that follows the ball clears levels, and the ball stays in bounds', () => {
    let state = bricks.newBricks();
    for (let frame = 0; frame < 60 * 60 * 15 && state.level < 4; frame++) {
      // Hitting off-center changes the angle, so the ball reaches every brick.
      state = bricks.movePaddle(state, state.ball.x + Math.sin(frame / 50) * 30);
      state = bricks.stepBricks(bricks.launch(state), 1 / 60);
      expect(state.ball.x).toBeGreaterThan(-bricks.BALL_RADIUS);
      expect(state.ball.x).toBeLessThan(bricks.WIDTH + bricks.BALL_RADIUS);
      expect(state.ball.y).toBeGreaterThan(-bricks.BALL_RADIUS);
    }
    expect(state).toMatchObject({ level: 4, lives: 3 });
  });

  test('missing three balls ends the game', () => {
    let state = bricks.newBricks();
    for (let frame = 0; frame < 60 * 60 && state.status !== 'lost'; frame++) {
      const away = state.ball.x > bricks.WIDTH / 2 ? 0 : bricks.WIDTH;
      state = bricks.stepBricks(bricks.movePaddle(bricks.launch(state), away), 1 / 60);
    }
    expect(state).toMatchObject({ status: 'lost', lives: 0 });
  });
});
