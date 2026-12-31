import { useCallback, useRef, useState } from 'react';

/**
 * State for games where key presses and timer ticks can land between renders.
 * `update` always works from the newest state, and returns the result.
 */
export const useGameState = <State>(create: () => State) => {
  const [state, setState] = useState(create);
  const latest = useRef(state);
  const update = useCallback((change: (current: State) => State) => {
    latest.current = change(latest.current);
    setState(latest.current);
    return latest.current;
  }, []);
  return [state, update] as const;
};
