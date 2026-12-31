import type { Direction } from '../useArrowKeys';

export const SIZE = 17;

export interface Point {
  x: number;
  y: number;
}

export interface SnakeState {
  /** Head first. */
  snake: Point[];
  direction: Direction;
  /** Turns pressed but not made yet, so two quick presses both count. */
  turns: Direction[];
  food: Point;
  status: 'ready' | 'playing' | 'lost' | 'won';
}

const STEP: Record<Direction, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

const placeFood = (snake: Point[], random: () => number): Point => {
  const free = Array.from({ length: SIZE * SIZE }, (_, i) => ({ x: i % SIZE, y: Math.floor(i / SIZE) })).filter(
    (point) => !snake.some((part) => same(part, point)),
  );
  return free[Math.floor(random() * free.length)];
};

const START_LENGTH = 3;

export const newSnake = (random: () => number = Math.random): SnakeState => {
  const middle = Math.floor(SIZE / 2);
  const snake = Array.from({ length: START_LENGTH }, (_, i) => ({ x: middle - i, y: middle }));
  return { snake, direction: 'right', turns: [], food: placeFood(snake, random), status: 'ready' };
};

export const turnSnake = (state: SnakeState, direction: Direction): SnakeState => {
  if (state.status === 'lost' || state.status === 'won') return state;
  const heading = STEP[state.turns.at(-1) ?? state.direction];
  const next = STEP[direction];
  const sameAxis = (heading.x === 0) === (next.x === 0);
  // Starting straight ahead is fine; turning back on yourself never is.
  if (sameAxis && (heading.x !== next.x || heading.y !== next.y)) return state;
  const turns = sameAxis || state.turns.length >= 2 ? state.turns : [...state.turns, direction];
  return { ...state, turns, status: 'playing' };
};

export const stepSnake = (state: SnakeState, random: () => number = Math.random): SnakeState => {
  if (state.status !== 'playing') return state;
  const [direction = state.direction, ...turns] = state.turns;
  const head = { x: state.snake[0].x + STEP[direction].x, y: state.snake[0].y + STEP[direction].y };
  const ate = same(head, state.food);
  // The tail moves out of the way unless the snake is growing.
  const body = ate ? state.snake : state.snake.slice(0, -1);
  if (head.x < 0 || head.x >= SIZE || head.y < 0 || head.y >= SIZE || body.some((part) => same(part, head))) {
    return { ...state, status: 'lost' };
  }
  const snake = [head, ...body];
  const next = { ...state, snake, direction, turns };
  if (!ate) return next;
  if (snake.length === SIZE * SIZE) return { ...next, status: 'won' };
  return { ...next, food: placeFood(snake, random) };
};

export const snakeScore = (state: SnakeState) => state.snake.length - START_LENGTH;
