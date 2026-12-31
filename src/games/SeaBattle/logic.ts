import type { Player } from '../types';

export const SIZE = 10;
export const SHIP_LENGTHS = [5, 4, 3, 3, 2];

export interface Ship {
  row: number;
  col: number;
  length: number;
  vertical: boolean;
}

export type ShotResult = 'miss' | 'hit' | 'sunk';
/** Results as they're sent, by number. */
export const RESULTS: ShotResult[] = ['miss', 'hit', 'sunk'];

export const shipCells = ({ row, col, length, vertical }: Ship) =>
  Array.from({ length }, (_, i) => (row + (vertical ? i : 0)) * SIZE + col + (vertical ? 0 : i));

/** The up to eight squares around this one. */
export const around = (cell: number) => {
  const row = Math.floor(cell / SIZE);
  const col = cell % SIZE;
  const cells = [];
  for (let r = Math.max(0, row - 1); r <= Math.min(SIZE - 1, row + 1); r++) {
    for (let c = Math.max(0, col - 1); c <= Math.min(SIZE - 1, col + 1); c++) if (r !== row || c !== col) cells.push(r * SIZE + c);
  }
  return cells;
};

/** Ships must be on the board and may not touch, even at corners. */
export const canPlace = (ship: Ship, others: Ship[]) => {
  const { row, col, length, vertical } = ship;
  if (row < 0 || col < 0 || row + (vertical ? length : 1) > SIZE || col + (vertical ? 1 : length) > SIZE) return false;
  const taken = new Set(others.flatMap(shipCells).flatMap((cell) => [cell, ...around(cell)]));
  return shipCells(ship).every((cell) => !taken.has(cell));
};

export const randomFleet = (): Ship[] => {
  const fleet: Ship[] = [];
  let tries = 0;
  while (fleet.length < SHIP_LENGTHS.length) {
    if (++tries > 500) return randomFleet(); // Boxed in, so start again.
    const ship = {
      row: Math.floor(Math.random() * SIZE),
      col: Math.floor(Math.random() * SIZE),
      length: SHIP_LENGTHS[fleet.length],
      vertical: Math.random() < 0.5,
    };
    if (canPlace(ship, fleet)) fleet.push(ship);
  }
  return fleet;
};

/** Shots fired at one fleet, by square. */
export type Shots = Record<number, ShotResult>;

export const resolveShot = (fleet: Ship[], shots: Shots, cell: number): ShotResult => {
  const ship = fleet.find((candidate) => shipCells(candidate).includes(cell));
  if (!ship) return 'miss';
  return shipCells(ship).every((part) => part === cell || shots[part]) ? 'sunk' : 'hit';
};

/** Adds a result. When a ship sinks, all its squares are marked: ships never touch, so joined hits are one ship. */
export const addShot = (shots: Shots, cell: number, result: ShotResult): Shots => {
  const next = { ...shots, [cell]: result };
  if (result !== 'sunk') return next;
  const queue = [cell];
  while (queue.length) {
    for (const near of around(queue.pop()!)) {
      if (next[near] === 'hit') {
        next[near] = 'sunk';
        queue.push(near);
      }
    }
  }
  return next;
};

const TOTAL_PARTS = SHIP_LENGTHS.reduce((total, length) => total + length, 0);
export const allSunk = (shots: Shots) => Object.values(shots).filter((result) => result === 'sunk').length >= TOTAL_PARTS;

/**
 * The public side of the game: who has hidden their fleet, and what each shot
 * did. Where the ships are is never part of it. After a shot, the other
 * player's device answers with the result.
 */
export interface SeaState {
  phase: 'hiding' | 'shooting' | 'answering' | 'over';
  first: Player;
  /** The player to hide, shoot or answer. */
  turn: Player;
  /** `shots[0]` are the ones player 1 has fired. */
  shots: [Shots, Shots];
  pending: number | null;
}

const other = (player: Player): Player => (player === 0 ? 1 : 0);

export const newSea = (first: Player): SeaState => ({ phase: 'hiding', first, turn: 0, shots: [{}, {}], pending: null });

export const playSea = (state: SeaState, move: number): SeaState | null => {
  const { phase, turn, first, shots, pending } = state;
  if (phase === 'hiding') {
    if (move !== 0) return null;
    return turn === 0 ? { ...state, turn: 1 } : { ...state, phase: 'shooting', turn: first };
  }
  if (phase === 'shooting') {
    if (!Number.isInteger(move) || move < 0 || move >= SIZE * SIZE || shots[turn][move]) return null;
    return { ...state, phase: 'answering', turn: other(turn), pending: move };
  }
  if (phase === 'answering' && RESULTS[move]) {
    const shooter = other(turn);
    const updated = addShot(shots[shooter], pending!, RESULTS[move]);
    return {
      ...state,
      shots: shooter === 0 ? [updated, shots[1]] : [shots[0], updated],
      pending: null,
      ...(allSunk(updated) ? { phase: 'over' } : { phase: 'shooting', turn }),
    } as SeaState;
  }
  return null;
};
