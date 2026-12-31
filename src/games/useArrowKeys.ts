import { useKeys } from './useKeys';

export type Direction = 'up' | 'down' | 'left' | 'right';

const KEYS: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

export const useArrowKeys = (onArrow: (direction: Direction) => void) =>
  useKeys((key) => {
    if (!KEYS[key]) return false;
    onArrow(KEYS[key]);
    return true;
  });
