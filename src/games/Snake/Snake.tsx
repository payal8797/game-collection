import Stats from '../../components/Stats';
import Status from '../../components/Status';
import type { GameProps } from '../types';
import { useArrowKeys, type Direction } from '../useArrowKeys';
import { useBest } from '../useBest';
import { useGameState } from '../useGameState';
import { useSwipe } from '../useSwipe';
import { useTicker } from '../useTicker';
import { newSnake, SIZE, snakeScore, stepSnake, turnSnake } from './logic';
import styles from './Snake.module.css';

const STEP_MS: Record<string, number> = { Slow: 190, Normal: 130, Fast: 85 };

const Snake = ({ setup }: GameProps) => {
  const speed = setup.options.speed;
  const [game, update] = useGameState(newSnake);
  const [best, recordBest] = useBest(`snake-${speed}`, 'higher');
  const { snake, food, status } = game;

  const turn = (direction: Direction) => update((state) => turnSnake(state, direction));
  useArrowKeys(turn);
  const swipe = useSwipe(turn, { repeat: true });

  useTicker(
    () => {
      const next = update(stepSnake);
      if (next.status !== 'playing') recordBest(snakeScore(next));
    },
    status === 'playing' ? STEP_MS[speed] : null,
  );

  const message = {
    ready: 'Swipe or press an arrow key',
    playing: 'Eat, and don’t crash',
    lost: 'Crashed!',
    won: 'You filled the board!',
  }[status];
  const [head, neck] = snake;
  // Eyes sit on either side of the head, facing away from the neck.
  const facing = { x: head.x - neck.x, y: head.y - neck.y };

  return (
    <>
      <Status over={status === 'lost' || status === 'won'}>{message}</Status>
      <Stats items={[['Score', snakeScore(game)], ['Best', best ?? 0]]} />
      <div className={styles.board} data-lost={status === 'lost' || undefined} {...swipe}>
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Snake board">
          <circle cx={food.x + 0.5} cy={food.y + 0.5} r="0.4" className={styles.food} />
          <polyline points={snake.map(({ x, y }) => `${x + 0.5},${y + 0.5}`).join(' ')} className={styles.snake} />
          {[-1, 1].map((side) => (
            <circle
              key={side}
              cx={head.x + 0.5 + facing.x * 0.12 + facing.y * side * 0.2}
              cy={head.y + 0.5 + facing.y * 0.12 + facing.x * side * 0.2}
              r="0.1"
              className={styles.eye}
            />
          ))}
        </svg>
      </div>
    </>
  );
};

export default Snake;
