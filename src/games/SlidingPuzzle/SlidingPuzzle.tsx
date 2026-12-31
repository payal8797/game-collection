import { useState, type CSSProperties } from 'react';
import Stats from '../../components/Stats';
import Status from '../../components/Status';
import type { GameProps } from '../types';
import { useArrowKeys, type Direction } from '../useArrowKeys';
import { useBest } from '../useBest';
import { isSolved, shuffledTiles, slideTile } from './logic';
import styles from './SlidingPuzzle.module.css';

const SlidingPuzzle = ({ setup }: GameProps) => {
  const size = Number(setup.options.size[0]);
  const [tiles, setTiles] = useState(() => shuffledTiles(size));
  const [moves, setMoves] = useState(0);
  const [best, recordBest] = useBest(`sliding-puzzle-${size}`, 'lower');
  const solved = isSolved(tiles);

  const slide = (index: number) => {
    const next = solved ? null : slideTile(tiles, size, index);
    if (!next) return;
    setTiles(next);
    setMoves(moves + 1);
    if (isSolved(next)) recordBest(moves + 1);
  };

  // An arrow moves the tile next to the gap in that direction.
  useArrowKeys((direction: Direction) => {
    const gap = tiles.indexOf(0);
    const row = Math.floor(gap / size) + (direction === 'up' ? 1 : direction === 'down' ? -1 : 0);
    const col = (gap % size) + (direction === 'left' ? 1 : direction === 'right' ? -1 : 0);
    if (row >= 0 && row < size && col >= 0 && col < size) slide(row * size + col);
  });

  return (
    <>
      <Status over={solved}>{solved ? `Solved in ${moves} ${moves === 1 ? 'move' : 'moves'}!` : 'Put the numbers in order'}</Status>
      <Stats items={[['Moves', moves], ['Best', best ?? 'None']]} />
      <div className={styles.board} data-solved={solved || undefined} style={{ '--size': size } as CSSProperties}>
        {tiles
          .map((tile, index) => ({ tile, index }))
          .filter(({ tile }) => tile)
          .sort((a, b) => a.tile - b.tile)
          .map(({ tile, index }) => (
            <button
              key={tile}
              type="button"
              className={styles.tile}
              aria-label={`Tile ${tile}, row ${Math.floor(index / size) + 1}, column ${(index % size) + 1}`}
              style={{ '--row': Math.floor(index / size), '--col': index % size } as CSSProperties}
              onClick={() => slide(index)}
            >
              <span>{tile}</span>
            </button>
          ))}
      </div>
    </>
  );
};

export default SlidingPuzzle;
