export const WIDTH = 360;
export const HEIGHT = 460;
export const PADDLE = { width: 72, height: 10, y: 428 };
export const BALL_RADIUS = 6;
export const BRICK = { width: 40, height: 16 };

const COLS = 8;
const PITCH = { x: 43, y: 21 };
const MAX_ROWS = 8;
/** Farthest the ball moves before checking for hits, so it can't skip through a brick. */
const MAX_STEP = 3;

export interface Brick {
  x: number;
  y: number;
  row: number;
}

export interface BricksState {
  /** Center of the paddle. */
  paddle: number;
  ball: { x: number; y: number; vx: number; vy: number };
  bricks: Brick[];
  lives: number;
  level: number;
  score: number;
  /** While ready, the ball rests on the paddle. */
  status: 'ready' | 'playing' | 'lost';
}

const ballSpeed = (level: number) => Math.min(340 + 25 * (level - 1), 520);

const layBricks = (level: number): Brick[] =>
  Array.from({ length: Math.min(3 + level, MAX_ROWS) * COLS }, (_, i) => ({
    x: 9.5 + (i % COLS) * PITCH.x,
    y: 36 + Math.floor(i / COLS) * PITCH.y,
    row: Math.floor(i / COLS),
  }));

const onPaddle = (paddle: number) => ({ x: paddle, y: PADDLE.y - BALL_RADIUS, vx: 0, vy: 0 });

export const newBricks = (): BricksState => ({
  paddle: WIDTH / 2,
  ball: onPaddle(WIDTH / 2),
  bricks: layBricks(1),
  lives: 3,
  level: 1,
  score: 0,
  status: 'ready',
});

export const movePaddle = (state: BricksState, x: number): BricksState => {
  if (state.status === 'lost') return state;
  const paddle = Math.max(PADDLE.width / 2, Math.min(WIDTH - PADDLE.width / 2, x));
  return { ...state, paddle, ball: state.status === 'ready' ? onPaddle(paddle) : state.ball };
};

export const launch = (state: BricksState): BricksState => {
  if (state.status !== 'ready') return state;
  const speed = ballSpeed(state.level);
  return { ...state, status: 'playing', ball: { ...state.ball, vx: speed * 0.35, vy: -speed * Math.sqrt(1 - 0.35 ** 2) } };
};

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

const smallStep = (state: BricksState, seconds: number): BricksState => {
  const { paddle, level } = state;
  let { x, y, vx, vy } = state.ball;
  let { bricks, score } = state;
  x += vx * seconds;
  y += vy * seconds;

  if (x < BALL_RADIUS) vx = Math.abs(vx);
  if (x > WIDTH - BALL_RADIUS) vx = -Math.abs(vx);
  if (y < BALL_RADIUS) vy = Math.abs(vy);

  const hit = bricks.find((brick) => {
    const nearX = clamp(x, brick.x, brick.x + BRICK.width);
    const nearY = clamp(y, brick.y, brick.y + BRICK.height);
    return (x - nearX) ** 2 + (y - nearY) ** 2 < BALL_RADIUS ** 2;
  });
  if (hit) {
    const fromX = x - (hit.x + BRICK.width / 2);
    const fromY = y - (hit.y + BRICK.height / 2);
    // Bounce off whichever side the ball has gone into least.
    const depthX = BRICK.width / 2 + BALL_RADIUS - Math.abs(fromX);
    const depthY = BRICK.height / 2 + BALL_RADIUS - Math.abs(fromY);
    if (depthX < depthY) vx = Math.sign(fromX) * Math.abs(vx);
    else vy = Math.sign(fromY) * Math.abs(vy);
    bricks = bricks.filter((brick) => brick !== hit);
    score += 10 * level;
  }

  const offset = (x - paddle) / (PADDLE.width / 2 + BALL_RADIUS);
  if (vy > 0 && y > PADDLE.y - BALL_RADIUS && y < PADDLE.y + PADDLE.height && Math.abs(offset) <= 1) {
    // The nearer the edge of the paddle, the sharper the angle.
    const angle = offset * (Math.PI / 3);
    vx = ballSpeed(level) * Math.sin(angle);
    vy = -ballSpeed(level) * Math.cos(angle);
    y = PADDLE.y - BALL_RADIUS;
  }

  if (!bricks.length) {
    return { ...state, ball: onPaddle(paddle), bricks: layBricks(level + 1), level: level + 1, score, status: 'ready' };
  }
  if (y > HEIGHT + BALL_RADIUS) {
    const lives = state.lives - 1;
    return { ...state, ball: onPaddle(paddle), lives, status: lives ? 'ready' : 'lost' };
  }
  return { ...state, ball: { x, y, vx, vy }, bricks, score };
};

export const stepBricks = (state: BricksState, seconds: number): BricksState => {
  const steps = Math.ceil((ballSpeed(state.level) * seconds) / MAX_STEP);
  let next = state;
  for (let i = 0; i < steps && next.status === 'playing'; i++) next = smallStep(next, seconds / steps);
  return next;
};
