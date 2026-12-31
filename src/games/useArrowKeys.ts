import { useEffect } from 'react';

export type Direction = 'up' | 'down' | 'left' | 'right';

const KEYS: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

export const useArrowKeys = (onArrow: (direction: Direction) => void) => {
  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      const direction = KEYS[event.key];
      const inDialog = event.target instanceof Element && event.target.closest('[role="dialog"]');
      if (!direction || inDialog) return;
      event.preventDefault(); // Stops the page from scrolling.
      onArrow(direction);
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  });
};
