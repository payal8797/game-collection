import { pickRandom } from '../players';
import type { Difficulty } from '../types';
import {
  BISHOP, copyPosition, inCheck, KING, KNIGHT, legalMoves, makeMove, PAWN, positionKey, promotion, QUEEN, ROOK,
  toSquare, fromSquare, unmakeMove, type Move, type Position,
} from './logic';

const VALUE: Record<number, number> = { [PAWN]: 100, [KNIGHT]: 320, [BISHOP]: 330, [ROOK]: 500, [QUEEN]: 900, [KING]: 0 };
const MATE = 100_000;
const HARD_TIME_MS = 450;
const HARD_MAX_DEPTH = 12;

// How good each square is for a piece, from White's side with a8 first.
const SQUARES: Record<number, number[]> = {
  [PAWN]: [
    0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5,
    0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0,
  ],
  [KNIGHT]: [
    -50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30,
    -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30,
    -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50,
  ],
  [BISHOP]: [
    -20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10,
    -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10,
    -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20,
  ],
  [ROOK]: [
    0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0,
  ],
  [QUEEN]: [
    -20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5,
    0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20,
  ],
  [KING]: [
    -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10,
    20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20,
  ],
};
/** With few pieces left, the king should come to the middle instead of hiding. */
const LATE_KING = Array.from({ length: 64 }, (_, square) => {
  const fromMiddle = Math.max(Math.abs((square >> 3) - 3.5), Math.abs((square & 7) - 3.5));
  return 30 - 20 * fromMiddle;
});

/** Score for the side about to move. */
const evaluate = ({ board, side, kings }: Position) => {
  let total = 0;
  let heavy = 0;
  for (let square = 0; square < 64; square++) {
    const piece = board[square];
    if (!piece) continue;
    const kind = Math.abs(piece);
    if (kind === KING) continue;
    if (kind !== PAWN) heavy += VALUE[kind];
    total += piece > 0 ? VALUE[kind] + SQUARES[kind][square] : -VALUE[kind] - SQUARES[kind][square ^ 56];
  }
  const kingTable = heavy < 2600 ? LATE_KING : SQUARES[KING];
  total += kingTable[kings[0]] - kingTable[kings[1] ^ 56];
  // When far ahead with few pieces, drive the losing king to the edge and close in.
  if (heavy < 1600 && Math.abs(total) > 350) {
    const loser = total > 0 ? kings[1] : kings[0];
    const distance = Math.abs((kings[0] >> 3) - (kings[1] >> 3)) + Math.abs((kings[0] & 7) - (kings[1] & 7));
    total += Math.sign(total) * (-3 * LATE_KING[loser] + 8 * (14 - distance));
  }
  return total * side;
};

/** Tries big captures by small pieces first, which lets the search skip more. */
const sorted = (position: Position, moves: Move[], first?: Move) => {
  const rank = (move: Move) => {
    if (move === first) return 1e6;
    const captured = Math.abs(position.board[toSquare(move)]);
    return (captured ? 10 * VALUE[captured] - VALUE[Math.abs(position.board[fromSquare(move)])] + 1000 : 0) + (VALUE[promotion(move)] ?? 0);
  };
  return moves
    .map((move) => ({ move, rank: rank(move) }))
    .sort((a, b) => b.rank - a.rank)
    .map(({ move }) => move);
};

class OutOfTime extends Error {}

const createSearch = (deadline: number) => {
  let visited = 0;
  const checkTime = () => {
    if ((++visited & 255) === 0 && performance.now() > deadline) throw new OutOfTime();
  };

  /** Plays out captures, so the score isn't taken in the middle of a trade. */
  const settle = (position: Position, alpha: number, beta: number): number => {
    checkTime();
    const standing = evaluate(position);
    if (standing >= beta) return standing;
    let best = standing;
    alpha = Math.max(alpha, standing);
    for (const move of sorted(position, legalMoves(position, true))) {
      const undo = makeMove(position, move);
      const value = -settle(position, -beta, -alpha);
      unmakeMove(position, move, undo);
      best = Math.max(best, value);
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break;
    }
    return best;
  };

  const search = (position: Position, depth: number, alpha: number, beta: number): number => {
    checkTime();
    const moves = legalMoves(position);
    // Adding the depth left makes quicker mates score higher.
    if (!moves.length) return inCheck(position) ? -(MATE + depth) : 0;
    if (position.quietMoves >= 100) return 0;
    if (depth <= 0) return settle(position, alpha, beta);
    let best = -Infinity;
    for (const move of sorted(position, moves)) {
      const undo = makeMove(position, move);
      const value = -search(position, depth - 1, -beta, -alpha);
      unmakeMove(position, move, undo);
      best = Math.max(best, value);
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break;
    }
    return best;
  };
  return search;
};

/** `history` holds the key of every position so far, so the bot can avoid repeating itself. */
export const chooseChessMove = (current: Position, history: string[], difficulty: Difficulty): Move => {
  const moves = legalMoves(current);
  if (difficulty === 'Easy' && Math.random() < 0.3) return pickRandom(moves);

  const seen = new Map<string, number>();
  for (const key of history) seen.set(key, (seen.get(key) ?? 0) + 1);

  const hard = difficulty === 'Hard';
  const deadline = hard ? performance.now() + HARD_TIME_MS : Infinity;
  const search = createSearch(deadline);
  const maxDepth = hard ? HARD_MAX_DEPTH : difficulty === 'Medium' ? 2 : 1;
  // Shuffling first varies the games between equally good moves.
  const shuffled = moves.map((move) => ({ move, order: Math.random() })).sort((a, b) => a.order - b.order);
  let choice = shuffled[0].move;

  for (let depth = 1; depth <= maxDepth; depth++) {
    // Running out of time leaves a half-made move behind, so each depth gets a fresh copy.
    const position = copyPosition(current);
    let best = -Infinity;
    let bestMove = choice;
    try {
      for (const move of sorted(position, shuffled.map((item) => item.move), choice)) {
        const undo = makeMove(position, move);
        const repeats = seen.get(positionKey(position)) ?? 0;
        const value = repeats >= 2 ? 0 : -search(position, depth - 1, -Infinity, -best);
        unmakeMove(position, move, undo);
        if (value > best) {
          best = value;
          bestMove = move;
        }
      }
    } catch (error) {
      if (!(error instanceof OutOfTime)) throw error;
      break;
    }
    choice = bestMove;
    if (Math.abs(best) >= MATE) break;
  }
  return choice;
};
