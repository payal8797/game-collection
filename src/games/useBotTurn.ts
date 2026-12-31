import { useEffect, useRef } from 'react';

const THINKING_MS = 500;

/**
 * Runs `takeTurn` after a short pause each time it becomes the bot's turn.
 * If the bot can move twice in a row, pass a `moveCount` that changes with every move.
 */
export const useBotTurn = (isBotTurn: boolean, takeTurn: () => void, moveCount = 0, delay = THINKING_MS) => {
  const latest = useRef(takeTurn);
  useEffect(() => {
    latest.current = takeTurn;
  });
  useEffect(() => {
    if (!isBotTurn) return;
    const timer = setTimeout(() => latest.current(), delay);
    return () => clearTimeout(timer);
  }, [isBotTurn, moveCount, delay]);
};
