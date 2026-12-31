import { useState, type CSSProperties } from 'react';
import Stats from '../../components/Stats';
import Status from '../../components/Status';
import { useArrowKeys, type Direction } from '../useArrowKeys';
import { useBest } from '../useBest';
import { useSwipe } from '../useSwipe';
import { addTile, canMove, SIZE, slide } from './logic';
import styles from './Game2048.module.css';

const Game2048 = () => {
  const [tiles, setTiles] = useState(() => addTile(addTile([])));
  const [score, setScore] = useState(0);
  const [best, recordBest] = useBest('2048', 'higher');

  const move = (direction: Direction) => {
    const result = slide(tiles, direction);
    if (!result.moved) return;
    setTiles(addTile(result.tiles));
    setScore(score + result.gained);
    recordBest(score + result.gained);
  };
  useArrowKeys(move);

  const swipe = useSwipe(move);

  const reached = tiles.some((tile) => tile.value >= 2048);
  const status = !canMove(tiles) ? 'No moves left!' : reached ? 'You made 2048! Keep going' : 'Swipe or use the arrow keys';

  return (
    <>
      <Status over={!canMove(tiles)}>{status}</Status>
      <Stats items={[['Score', score], ['Best', best ?? 0]]} />
      <div className={styles.board} {...swipe}>
        <div className={styles.grid}>
          {Array.from({ length: SIZE * SIZE }, (_, index) => (
            <span key={index} className={styles.space} />
          ))}
          {/* A steady order keeps the browser from restarting the slide animation. */}
          {[...tiles]
            .sort((a, b) => a.id - b.id)
            .map(({ id, value, row, col, effect }) => (
              <div key={id} className={styles.tile} style={{ '--row': row, '--col': col } as CSSProperties}>
                <span
                  key={value}
                  data-testid="tile"
                  className={styles.face}
                  data-value={Math.min(value, 4096)}
                  data-effect={effect}
                  data-digits={String(value).length}
                >
                  {value}
                </span>
              </div>
            ))}
        </div>
      </div>
    </>
  );
};

export default Game2048;
