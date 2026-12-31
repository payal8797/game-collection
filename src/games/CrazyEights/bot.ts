import { suitOf } from '../cards';
import { pickRandom } from '../players';
import { newSeed, shuffleWith } from '../random';
import type { Difficulty } from '../types';
import { canDraw, canPlay, DRAW, eightMove, isEight, PASS, play, type EightsState } from './logic';

const DEALS = 150;

const suitCounts = (hand: number[]) => [0, 1, 2, 3].map((suit) => hand.filter((card) => suitOf(card) === suit && !isEight(card)).length);

const giveUpMove = (state: EightsState) => (state.drawn || !canDraw(state) ? PASS : DRAW);

const easyMove = (state: EightsState) => {
  const playable = state.hands[state.turn].filter((card) => canPlay(state, card));
  if (playable.length === 0) return giveUpMove(state);
  const card = pickRandom(playable);
  return isEight(card) ? eightMove(card, pickRandom([0, 1, 2, 3])) : card;
};

/** Saves eights for when nothing else fits, then asks for the suit it holds most of. */
const mediumMove = (state: EightsState) => {
  const hand = state.hands[state.turn];
  const playable = hand.filter((card) => canPlay(state, card));
  if (playable.length === 0) return giveUpMove(state);
  const plain = playable.filter((card) => !isEight(card));
  if (plain.length > 0) return pickRandom(plain);
  const counts = suitCounts(hand);
  return eightMove(playable[0], counts.indexOf(Math.max(...counts)));
};

/** Deals the cards this player can't see again at random, so the bot never uses what it shouldn't know. */
const imagine = (state: EightsState): EightsState => {
  const { hands, stock, turn, missing } = state;
  const unseen = [...hands.flatMap((hand, player) => (player === turn ? [] : hand)), ...stock].sort((a, b) => a - b);
  let left = shuffleWith(unseen, newSeed());
  const dealt = hands.map((hand, player) => {
    if (player === turn) return hand;
    // Nobody holds a suit they've shown they're out of, as far as the numbers allow.
    const likely = left.filter((card) => isEight(card) || !missing[player].includes(suitOf(card)));
    const given = [...likely, ...left.filter((card) => !likely.includes(card))].slice(0, hand.length);
    left = left.filter((card) => !given.includes(card));
    return given;
  });
  return { ...state, hands: dealt, stock: left, seed: newSeed() };
};

/** Tries each move in many imagined deals, plays them to the end, and picks the one that wins most. */
const hardMove = (state: EightsState) => {
  const me = state.turn;
  const playable = state.hands[me].filter((card) => canPlay(state, card));
  const moves = playable.flatMap((card) => (isEight(card) ? [0, 1, 2, 3].map((suit) => eightMove(card, suit)) : [card]));
  // Having drawn a card, or being able to draw one, is also a choice.
  if (moves.length > 0 && (state.drawn || canDraw(state))) moves.push(giveUpMove(state));
  if (moves.length === 0) return giveUpMove(state);
  if (moves.length === 1) return moves[0];

  const wins = moves.map(() => 0);
  for (let deal = 0; deal < DEALS; deal++) {
    // Every move faces the same deals, which makes the comparison fairer.
    const imagined = imagine(state);
    moves.forEach((move, i) => {
      let next = play(imagined, move)!;
      while (!next.winners) next = play(next, mediumMove(next))!;
      if (next.winners.includes(me)) wins[i] += 1 / next.winners.length;
    });
  }
  return moves[wins.indexOf(Math.max(...wins))];
};

export const chooseMove = (state: EightsState, difficulty: Difficulty) =>
  ({ Easy: easyMove, Medium: mediumMove, Hard: hardMove })[difficulty](state);
