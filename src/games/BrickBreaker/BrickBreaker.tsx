import { memo, useEffect, useRef, type PointerEvent } from 'react';
import Stats from '../../components/Stats';
import Status from '../../components/Status';
import { useBest } from '../useBest';
import { useGameState } from '../useGameState';
import { useKeys } from '../useKeys';
import { useFrames } from '../useTicker';
import { BALL_RADIUS, BRICK, HEIGHT, launch, movePaddle, newBricks, PADDLE, stepBricks, WIDTH, type Brick } from './logic';
import styles from './BrickBreaker.module.css';

const KEY_SPEED = 460;
const COLORS = ['#ff6259', '#ff9d57', '#ffc531', '#3fd08c', '#4fd1e8', '#5c8bff', '#a98bff', '#ff9cc2'];

/** Bricks change far less often than the ball moves, so they skip most redraws. */
const Bricks = memo(({ bricks }: { bricks: Brick[] }) => (
  <>
    {bricks.map(({ x, y, row }) => (
      <rect key={`${x}-${y}`} x={x} y={y} width={BRICK.width} height={BRICK.height} rx="3" fill={COLORS[row % COLORS.length]} />
    ))}
  </>
));

const BrickBreaker = () => {
  const [game, update] = useGameState(newBricks);
  const [best, recordBest] = useBest('brick-breaker', 'higher');
  const { paddle, ball, bricks, lives, level, score, status } = game;

  const held = useRef(0);
  useKeys((key) => {
    if (status === 'lost') return false;
    if (key === 'ArrowLeft') held.current = -1;
    else if (key === 'ArrowRight') held.current = 1;
    else if (key === ' ') update(launch);
    else return false;
    return true;
  });
  useEffect(() => {
    const release = (event: KeyboardEvent) => {
      if (event.key === (held.current < 0 ? 'ArrowLeft' : 'ArrowRight')) held.current = 0;
    };
    const releaseAll = () => {
      held.current = 0;
    };
    window.addEventListener('keyup', release);
    window.addEventListener('blur', releaseAll);
    return () => {
      window.removeEventListener('keyup', release);
      window.removeEventListener('blur', releaseAll);
    };
  }, []);

  useFrames((seconds) => {
    const next = update((state) => {
      const steered = held.current ? movePaddle(state, state.paddle + held.current * KEY_SPEED * seconds) : state;
      return stepBricks(steered, seconds);
    });
    if (next.score !== score) recordBest(next.score);
  }, status !== 'lost');

  const follow = (event: PointerEvent) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    update((state) => movePaddle(state, ((event.clientX - left) / width) * WIDTH));
  };

  const message = {
    ready: level > 1 && lives === 3 ? `Level ${level}. Tap or press space` : 'Tap or press space to launch',
    playing: `Level ${level}`,
    lost: 'Out of balls!',
  }[status];

  return (
    <>
      <Status over={status === 'lost'}>{message}</Status>
      <Stats items={[['Score', score], ['Balls', lives], ['Best', best ?? 0]]} />
      <svg
        className={styles.board}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Brick Breaker board"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          follow(event);
        }}
        onPointerMove={follow}
        // Launching on release lets you slide the paddle into place first.
        onPointerUp={() => update(launch)}
      >
        <Bricks bricks={bricks} />
        <rect
          x={paddle - PADDLE.width / 2}
          y={PADDLE.y}
          width={PADDLE.width}
          height={PADDLE.height}
          rx={PADDLE.height / 2}
          fill="#fff"
        />
        {status !== 'lost' && <circle cx={ball.x} cy={ball.y} r={BALL_RADIUS} fill="#ffc531" />}
      </svg>
    </>
  );
};

export default BrickBreaker;
