import { pickRandom } from '../players';
import type { Player } from '../types';
import type { Engine } from '../useTurnGame';

export const CHOICES = ['Rock', 'Paper', 'Scissors'] as const;
/** Index into CHOICES. */
export type Choice = 0 | 1 | 2;

export interface Pick {
  choice: Choice;
  /** Two random numbers from 0 to 999 that hide the choice until it's shown. */
  salt: [number, number];
}

export const newPick = (choice: Choice): Pick => {
  const [a, b] = crypto.getRandomValues(new Uint32Array(2));
  return { choice, salt: [a % 1000, b % 1000] };
};

/**
 * A sealed version of a pick: two numbers from 0 to 999. It says nothing about
 * the choice, but changing the choice afterwards would no longer match it.
 */
export const seal = ({ choice, salt }: Pick, round: number): [number, number] => {
  let hash = 2166136261;
  for (const value of [round, choice, ...salt]) {
    hash = Math.imul(hash ^ value, 16777619);
    hash = Math.imul(hash ^ (hash >>> 13), 1540483477);
    hash ^= hash >>> 15;
  }
  const code = (hash >>> 0) % 1_000_000;
  return [Math.floor(code / 1000), code % 1000];
};

/** The player who wins, or null for a tie. */
export const winnerOf = ([a, b]: [Choice, Choice]): Player | null => (a === b ? null : (a - b + 3) % 3 === 1 ? 0 : 1);

export interface Throw {
  choices: [Choice, Choice];
  winner: Player | null;
}

/**
 * Each round takes six turns, all but the picking done by the devices:
 * player 1 sends their sealed pick (2), player 2 sends theirs openly (1), then
 * player 1 opens the seal (3). Neither can see the other's pick before choosing.
 */
export interface ThrowState {
  target: number;
  throws: Throw[];
  scores: [number, number];
  /** Numbers sent so far this round. */
  sent: number[];
}

const isChoice = (move: number): move is Choice => move === 0 || move === 1 || move === 2;
const isPart = (move: number) => Number.isInteger(move) && move >= 0 && move < 1000;

export const engine: Engine<ThrowState> = {
  start: ({ options }) => ({ target: parseInt(options.target, 10), throws: [], scores: [0, 0], sent: [] }),
  turn: ({ scores, target, sent }) => (Math.max(...scores) >= target ? null : sent.length === 2 ? 1 : 0),
  play: (state, move) => {
    const step = state.sent.length;
    if (step === 2 || step === 3 ? !isChoice(move) : !isPart(move)) return null;
    const sent = [...state.sent, move];
    if (sent.length < 6) return { ...state, sent };

    const [sealA, sealB, second, first, saltA, saltB] = sent as [number, number, Choice, Choice, number, number];
    const expected = seal({ choice: first, salt: [saltA, saltB] }, state.throws.length);
    const honest = expected[0] === sealA && expected[1] === sealB;
    const choices: [Choice, Choice] = [first, second];
    // Opening a seal that doesn't match means the pick was changed, which loses the round.
    const winner = honest ? winnerOf(choices) : 1;
    const scores: [number, number] = [state.scores[0] + Number(winner === 0), state.scores[1] + Number(winner === 1)];
    return { ...state, throws: [...state.throws, { choices, winner }], scores, sent: [] };
  },
  chooseMove: () => pickRandom<Choice>([0, 1, 2]),
};

/** What this player's device should send next, or null to wait. */
export const nextMessage = ({ sent, throws }: ThrowState, seat: Player, pick: Pick | null): number | null => {
  if (!pick) return null;
  if (seat === 1) return sent.length === 2 ? pick.choice : null;
  if (sent.length === 2) return null;
  const [a, b] = seal(pick, throws.length);
  return [a, b, -1, pick.choice, ...pick.salt][sent.length];
};
