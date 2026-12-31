import { useEffect, type MouseEvent } from 'react';

/**
 * Lets go of a button after a mouse click or tap, so the space bar goes to the
 * game instead of pressing it again. Keyboard users keep their place.
 */
export const releaseFocus = (event: MouseEvent<HTMLElement>) => {
  if (event.detail > 0) event.currentTarget.blur();
};

/** Listens for keys anywhere on the page. Return true from `onKey` if the game used the key. */
export const useKeys = (onKey: (key: string) => boolean) => {
  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('[role="dialog"]')) return;
      // Leave header buttons working from the keyboard.
      if (target?.closest('header') && (event.key === 'Enter' || event.key === ' ')) return;
      if (onKey(event.key)) event.preventDefault();
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  });
};
