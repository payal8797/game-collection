import Stats from '../../components/Stats';
import Status from '../../components/Status';
import { useBest } from '../useBest';
import { useGameState } from '../useGameState';
import { useKeys } from '../useKeys';
import { useTicker } from '../useTicker';
import { drop, fall, fallDelay, landing, levelOf, newBlocks, newPiece, pieceSquares, rotate, shift, type BlocksState } from './logic';
import styles from './FallingBlocks.module.css';

const ACTIONS = {
  left: (state: BlocksState) => shift(state, -1),
  right: (state: BlocksState) => shift(state, 1),
  rotate,
  // Wrapped so nothing but the state is passed on.
  down: (state: BlocksState) => fall(state),
  drop: (state: BlocksState) => drop(state),
};
type Action = keyof typeof ACTIONS;

const KEYS: Record<string, Action> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'rotate',
  ArrowDown: 'down',
  ' ': 'drop',
};

const BUTTONS: { action: Action; label: string; path: string }[] = [
  { action: 'left', label: 'Move left', path: 'M15 5l-7 7 7 7' },
  { action: 'rotate', label: 'Rotate', path: 'M19 12a7 7 0 1 1-2.5-5.4M17 2v5h-5' },
  { action: 'right', label: 'Move right', path: 'M9 5l7 7-7 7' },
  { action: 'down', label: 'Move down', path: 'M5 9l7 7 7-7' },
  { action: 'drop', label: 'Drop', path: 'M5 5l7 7 7-7M5 18h14' },
];

const FallingBlocks = () => {
  const [game, update] = useGameState(() => newBlocks());
  const [best, recordBest] = useBest('falling-blocks', 'higher');
  const { board, piece, queue, lines, score, over } = game;
  const level = levelOf(game);

  const run = (action: Action) => {
    if (over) return;
    recordBest(update(ACTIONS[action]).score);
  };

  useKeys((key) => {
    if (!KEYS[key] || over) return false;
    run(KEYS[key]);
    return true;
  });
  useTicker(() => run('down'), over ? null : fallDelay(level));

  const key = (row: number, col: number) => row * 10 + col;
  const active = new Set(pieceSquares(piece).map(([row, col]) => key(row, col)));
  const ghost = new Set(pieceSquares(landing(game)).map(([row, col]) => key(row, col)));
  const next = newPiece(queue[0]);

  return (
    <>
      <Status over={over}>{over ? 'Stacked to the top!' : `Level ${level}`}</Status>
      <Stats items={[['Score', score], ['Lines', lines], ['Best', best ?? 0]]} />
      <div className={styles.table}>
        <div className={styles.board} data-over={over || undefined} role="img" aria-label="Falling blocks board">
          {board.flatMap((squares, row) =>
            squares.map((kind, col) => {
              const falling = !over && active.has(key(row, col));
              return (
                <span
                  key={key(row, col)}
                  className={styles.square}
                  data-kind={kind ?? (falling ? piece.kind : undefined)}
                  data-ghost={(!over && !kind && !falling && ghost.has(key(row, col))) || undefined}
                />
              );
            }),
          )}
        </div>
        <div className={styles.next}>
          <span>Next</span>
          <svg viewBox="0 0 4 2" role="img" aria-label={`Next piece: ${next.kind}`}>
            {next.cells.map(([row, col]) => (
              <rect
                key={`${row}-${col}`}
                x={col + (4 - next.size) / 2 + 0.04}
                y={row - (next.kind === 'I' ? 0.5 : 0) + 0.04}
                width="0.92"
                height="0.92"
                rx="0.12"
                className={styles.square}
                data-kind={next.kind}
              />
            ))}
          </svg>
        </div>
      </div>
      <div className={styles.controls}>
        {BUTTONS.map(({ action, label, path }) => (
          <button key={action} type="button" aria-label={label} disabled={over} onClick={() => run(action)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={path} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ))}
      </div>
    </>
  );
};

export default FallingBlocks;
