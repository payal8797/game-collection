export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/** Two of each letter, in random order. */
export const shuffledDeck = (random: () => number = Math.random): string[] => {
  const deck = [...LETTERS, ...LETTERS];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
};
