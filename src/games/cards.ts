/** Cards are numbers from 0 to 51: thirteen of each suit, ace first. */
export const SUITS = ['spades', 'hearts', 'clubs', 'diamonds'] as const;
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const RANK_NAMES = ['Ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Jack', 'Queen', 'King'];

export const suitOf = (card: number) => Math.floor(card / 13);
export const rankOf = (card: number) => card % 13;
export const isRed = (card: number) => suitOf(card) % 2 === 1;
export const cardName = (card: number) => `${RANK_NAMES[rankOf(card)]} of ${SUITS[suitOf(card)]}`;
export const DECK = Array.from({ length: 52 }, (_, card) => card);
