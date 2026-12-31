import { useEffect, useRef } from 'react';

const THINKING_MS = 500;

/** Runs `takeTurn` after a short pause each time it becomes the bot's turn. */
export const useBotTurn = (isBotTurn: boolean, takeTurn: () => void) => {
  const latest = useRef(takeTurn);
  useEffect(() => {
    latest.current = takeTurn;
  });
  useEffect(() => {
    if (!isBotTurn) return;
    const timer = setTimeout(() => latest.current(), THINKING_MS);
    return () => clearTimeout(timer);
  }, [isBotTurn]);
};
