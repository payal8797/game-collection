import { pickRandom } from '../players';
import type { Difficulty } from '../types';
import { around, shipCells, SHIP_LENGTHS, SIZE, type Ship, type Shots } from './logic';

const ALL_CELLS = Array.from({ length: SIZE * SIZE }, (_, cell) => cell);

/** Lengths of the ships still afloat. */
const shipsLeft = (shots: Shots) => {
  const left = [...SHIP_LENGTHS];
  const counted = new Set<number>();
  for (const cell of ALL_CELLS) {
    if (shots[cell] !== 'sunk' || counted.has(cell)) continue;
    let length = 0;
    const queue = [cell];
    counted.add(cell);
    while (queue.length) {
      length++;
      for (const near of around(queue.pop()!)) {
        if (shots[near] === 'sunk' && !counted.has(near)) {
          counted.add(near);
          queue.push(near);
        }
      }
    }
    left.splice(left.indexOf(length), 1);
  }
  return left;
};

export const chooseShot = (shots: Shots, difficulty: Difficulty): number => {
  const open = ALL_CELLS.filter((cell) => !shots[cell]);
  if (difficulty === 'Easy') return pickRandom(open);

  const hits = ALL_CELLS.filter((cell) => shots[cell] === 'hit');
  if (difficulty === 'Medium') {
    const beside = open.filter((cell) =>
      hits.some((hit) => around(hit).includes(cell) && (hit % SIZE === cell % SIZE || Math.abs(hit - cell) === 1)),
    );
    return pickRandom(beside.length ? beside : open);
  }

  // Ships never touch, so squares around a sunk one must be water.
  const water = new Set(ALL_CELLS.filter((cell) => shots[cell] === 'miss' || shots[cell] === 'sunk'));
  for (const cell of ALL_CELLS) if (shots[cell] === 'sunk') around(cell).forEach((near) => water.add(near));

  // Count how many ways the remaining ships could cover each square.
  const chances = Array<number>(SIZE * SIZE).fill(0);
  for (const length of shipsLeft(shots)) {
    for (const vertical of [true, false]) {
      for (let row = 0; row <= SIZE - (vertical ? length : 1); row++) {
        for (let col = 0; col <= SIZE - (vertical ? 1 : length); col++) {
          const cells = shipCells({ row, col, length, vertical } satisfies Ship);
          if (cells.some((cell) => water.has(cell))) continue;
          const covered = cells.filter((cell) => shots[cell] === 'hit').length;
          if (hits.length && !covered) continue;
          for (const cell of cells) chances[cell] += covered ? 20 ** covered : 1;
        }
      }
    }
  }
  const best = Math.max(...open.map((cell) => chances[cell]));
  return pickRandom(open.filter((cell) => chances[cell] === best));
};
