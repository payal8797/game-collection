import { useEffect } from 'react';

const ALERT = 'Your turn! ';

/** Puts "Your turn!" in the tab's title, for people who switched tabs while waiting for a friend. */
export const useTurnAlert = (active: boolean) => {
  useEffect(() => {
    if (!active) return;
    document.title = ALERT + document.title;
    return () => {
      document.title = document.title.replace(ALERT, '');
    };
  }, [active]);
};
