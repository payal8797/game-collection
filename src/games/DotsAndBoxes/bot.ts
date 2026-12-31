import { pickRandom } from '../players';
import type { Difficulty } from '../types';
import { boxLines, lineBoxes, type DotsState } from './logic';

/** With this many lines left or fewer, Hard works out the rest of the game exactly. */
const SOLVE_BELOW = 16;

export const chooseLine = (state: DotsState, difficulty: Difficulty): number => {
  const { size, lines, boxes } = state;
  const open = lines.flatMap((owner, line) => (owner === null ? [line] : []));
  if (difficulty === 'Easy') return pickRandom(open);

  const neighbors = lines.map((_, line) => lineBoxes(size, line));
  const sides = boxes.map((_, box) => boxLines(size, box).filter((line) => lines[line] !== null).length);

  if (difficulty === 'Hard' && open.length <= SOLVE_BELOW) return solve(open, neighbors, sides);

  const completing = open.filter((line) => neighbors[line].some((box) => sides[box] === 3));
  if (completing.length) return pickRandom(completing);

  // A safe line doesn't leave a box with three sides for the opponent.
  const safe = open.filter((line) => neighbors[line].every((box) => sides[box] < 2));
  if (safe.length) return pickRandom(safe);
  if (difficulty === 'Medium') return pickRandom(open);

  const costs = open.map((line) => boxesGivenAway(line, size, lines, neighbors, sides));
  return pickRandom(open.filter((_, i) => costs[i] === Math.min(...costs)));
};

/** How many boxes the opponent can take in a row after this line. */
const boxesGivenAway = (first: number, size: number, lines: DotsState['lines'], neighbors: number[][], sides: number[]) => {
  const drawn = new Set([first]);
  const count = [...sides];
  neighbors[first].forEach((box) => count[box]++);
  let taken = 0;
  for (let box = count.indexOf(3); box >= 0; box = count.indexOf(3)) {
    const last = boxLines(size, box).find((line) => lines[line] === null && !drawn.has(line))!;
    drawn.add(last);
    for (const next of neighbors[last]) if (++count[next] === 4) taken++;
  }
  return taken;
};

/** Tries every way to finish the game and returns the line with the best final margin. */
const solve = (open: number[], neighbors: number[][], sides: number[]): number => {
  const everyLine = (1 << open.length) - 1;
  const memo = new Map<number, number>();

  const marginAfter = (drawn: number, i: number): number => {
    let gained = 0;
    for (const box of neighbors[open[i]]) if (++sides[box] === 4) gained++;
    const rest = bestMargin(drawn | (1 << i));
    for (const box of neighbors[open[i]]) sides[box]--;
    return gained ? gained + rest : -rest;
  };

  /** Boxes the player to move wins from here, minus the ones they lose. */
  const bestMargin = (drawn: number): number => {
    if (drawn === everyLine) return 0;
    const known = memo.get(drawn);
    if (known !== undefined) return known;
    let best = -Infinity;
    for (let i = 0; i < open.length; i++) if (!(drawn & (1 << i))) best = Math.max(best, marginAfter(drawn, i));
    memo.set(drawn, best);
    return best;
  };

  const margins = open.map((_, i) => marginAfter(0, i));
  const best = Math.max(...margins);
  return pickRandom(open.filter((_, i) => margins[i] === best));
};
