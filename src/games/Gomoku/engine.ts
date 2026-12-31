import type { Player } from '../types';
import type { Engine } from '../useTurnGame';
import { choosePoint } from './bot';
import { emptyStones, isFull, winningLine, type Stones } from './logic';

interface State {
  stones: Stones;
  turn: Player;
  lastMove: number | null;
}

export const engine: Engine<State> = {
  start: ({ first }) => ({ stones: emptyStones(), turn: first, lastMove: null }),
  turn: ({ stones, turn, lastMove }) =>
    (lastMove !== null && winningLine(stones, lastMove)) || isFull(stones) ? null : turn,
  play: ({ stones, turn }, move) =>
    stones[move] === null ? { stones: stones.with(move, turn), turn: turn === 0 ? 1 : 0, lastMove: move } : null,
  chooseMove: ({ stones, turn }, difficulty) => choosePoint(stones, turn, difficulty),
};
