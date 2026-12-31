import { createContext, useContext, useEffect, useState } from 'react';

/** True while the rules popup is open. */
export const PauseContext = createContext(false);

/** True when a timed game should stand still: the rules are open or the tab is hidden. */
export const usePaused = () => {
  const showingRules = useContext(PauseContext);
  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return showingRules || hidden;
};
