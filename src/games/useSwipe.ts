import { useRef, type PointerEvent } from 'react';
import type { Direction } from './useArrowKeys';

const MIN_DISTANCE = 24;

/**
 * Handlers for swiping on an element, which also needs `touch-action: none`.
 * Fires as soon as the finger has moved far enough. With `repeat`, one long
 * drag can change direction several times.
 */
export const useSwipe = (onSwipe: (direction: Direction) => void, { repeat = false } = {}) => {
  const start = useRef<{ x: number; y: number } | null>(null);
  const stop = () => {
    start.current = null;
  };

  return {
    onPointerDown: (event: PointerEvent) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      start.current = { x: event.clientX, y: event.clientY };
    },
    onPointerMove: (event: PointerEvent) => {
      if (!start.current) return;
      const x = event.clientX - start.current.x;
      const y = event.clientY - start.current.y;
      if (Math.max(Math.abs(x), Math.abs(y)) < MIN_DISTANCE) return;
      start.current = repeat ? { x: event.clientX, y: event.clientY } : null;
      if (Math.abs(x) > Math.abs(y)) onSwipe(x > 0 ? 'right' : 'left');
      else onSwipe(y > 0 ? 'down' : 'up');
    },
    onPointerUp: stop,
    onPointerCancel: stop,
  };
};
