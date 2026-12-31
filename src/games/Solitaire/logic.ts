import { DECK, isRed, rankOf, suitOf } from '../cards';
import { shuffleWith } from '../random';

const KING = 12;

interface Pile {
  down: number[];
  /** Face-up cards. The last one is on top. */
  up: number[];
}

export interface SolitaireState {
  stock: number[];
  waste: number[];
  /** Finished cards, by suit. */
  foundations: number[][];
  piles: Pile[];
}

/** Where cards come from. In a pile, `at` is the first card taken. */
export type Source = { area: 'waste' } | { area: 'foundation'; index: number } | { area: 'pile'; index: number; at: number };
export type Target = { area: 'foundation' } | { area: 'pile'; index: number };

export const deal = (seed: number): SolitaireState => {
  const deck = shuffleWith(DECK, seed);
  let next = 0;
  const piles = Array.from({ length: 7 }, (_, index) => {
    const cards = deck.slice(next, (next += index + 1));
    return { down: cards.slice(0, -1), up: cards.slice(-1) };
  });
  return { stock: deck.slice(next), waste: [], foundations: [[], [], [], []], piles };
};

/** Turns over the next cards, or starts the stock again. Null if there are none at all. */
export const drawCards = (state: SolitaireState, count: number): SolitaireState | null => {
  const { stock, waste } = state;
  if (stock.length) return { ...state, stock: stock.slice(count), waste: [...waste, ...stock.slice(0, count)] };
  return waste.length ? { ...state, stock: waste, waste: [] } : null;
};

export const cardsFrom = (state: SolitaireState, source: Source): number[] => {
  if (source.area === 'waste') return state.waste.slice(-1);
  if (source.area === 'foundation') return state.foundations[source.index].slice(-1);
  return state.piles[source.index].up.slice(source.at);
};

const fits = (state: SolitaireState, cards: number[], target: Target) => {
  const [card] = cards;
  if (card === undefined) return false;
  if (target.area === 'foundation') return cards.length === 1 && state.foundations[suitOf(card)].length === rankOf(card);
  const { down, up } = state.piles[target.index];
  const top = up.at(-1);
  if (top === undefined) return down.length === 0 && rankOf(card) === KING;
  return isRed(top) !== isRed(card) && rankOf(top) === rankOf(card) + 1;
};

/** The state after moving these cards, or null if they can't go there. */
export const moveCards = (state: SolitaireState, source: Source, target: Target): SolitaireState | null => {
  const cards = cardsFrom(state, source);
  if (!fits(state, cards, target)) return null;
  if (source.area === target.area && (source.area !== 'pile' || target.area !== 'pile' || source.index === target.index)) return null;

  const piles = state.piles.map((pile, index) => {
    if (source.area === 'pile' && source.index === index) {
      const up = pile.up.slice(0, source.at);
      // Turn over the next card.
      return up.length ? { ...pile, up } : { down: pile.down.slice(0, -1), up: pile.down.slice(-1) };
    }
    return target.area === 'pile' && target.index === index ? { ...pile, up: [...pile.up, ...cards] } : pile;
  });
  return {
    stock: state.stock,
    waste: source.area === 'waste' ? state.waste.slice(0, -1) : state.waste,
    foundations: state.foundations.map((done, suit) => {
      if (source.area === 'foundation' && source.index === suit) return done.slice(0, -1);
      return target.area === 'foundation' && suitOf(cards[0]) === suit ? [...done, cards[0]] : done;
    }),
    piles,
  };
};

export const isWon = ({ foundations }: SolitaireState) => foundations.every((done) => done.length === 13);

/** Once every card is face up in the piles, the rest is only tidying. */
export const canFinish = (state: SolitaireState) =>
  !isWon(state) && !state.stock.length && !state.waste.length && state.piles.every(({ down }) => !down.length);

/** Moves one card up to its foundation, or returns null if none can go. */
export const finishStep = (state: SolitaireState): SolitaireState | null => {
  for (const [index, { up }] of state.piles.entries()) {
    const next = up.length ? moveCards(state, { area: 'pile', index, at: up.length - 1 }, { area: 'foundation' }) : null;
    if (next) return next;
  }
  return null;
};
