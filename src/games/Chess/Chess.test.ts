import { expect, test } from 'vitest';
import type { Difficulty } from '../types';
import { chooseChessMove } from './bot';
import { engine } from './engine';
import { fromFen, fromSquare, legalMoves, makeMove, toSquare, tooFewPieces, unmakeMove, type Position } from './logic';

const perft = (position: Position, depth: number): number => {
  const moves = legalMoves(position);
  if (depth === 1) return moves.length;
  let total = 0;
  for (const move of moves) {
    const undo = makeMove(position, move);
    total += perft(position, depth - 1);
    unmakeMove(position, move, undo);
  }
  return total;
};

// Published counts that together cover castling, en passant, promotion, pins and checks.
// https://www.chessprogramming.org/Perft_Results
test.each([
  ['start', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 4, 197_281],
  ['position 2', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 3, 97_862],
  ['position 3', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', 4, 43_238],
  ['position 4', 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', 3, 9_467],
  ['position 5', 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', 3, 62_379],
])('move counts match: %s', { timeout: 30_000 }, (_, fen, depth, count) => {
  const position = fromFen(fen);
  const before = JSON.stringify(position);
  expect(perft(position, depth)).toBe(count);
  expect(JSON.stringify(position)).toBe(before);
});

const square = (name: string) => (8 - Number(name[1])) * 8 + name.charCodeAt(0) - 97;
const setup = { mode: 'local', players: ['A', 'B'], first: 0, difficulty: 'Easy', options: {} } as const;
const playAll = (moves: string) =>
  moves.split(' ').reduce((state, move) => {
    const index = state.moves.findIndex((m) => fromSquare(m) === square(move.slice(0, 2)) && toSquare(m) === square(move.slice(2)));
    return engine.play(state, index)!;
  }, engine.start({ ...setup, players: ['A', 'B'] }));

test('ends on checkmate and on the third repetition', () => {
  expect(playAll('f2f3 e7e5 g2g4 d8h4').result).toBe('checkmate');
  const shuffle = 'g1f3 g8f6 f3g1 f6g8';
  expect(playAll(shuffle).result).toBeNull();
  expect(playAll(`${shuffle} ${shuffle}`).result).toBe('repetition');
});

test('knows when nobody can win', () => {
  expect(tooFewPieces(fromFen('8/8/4k3/8/8/3NK3/8/8 w - - 0 1'))).toBe(true);
  expect(tooFewPieces(fromFen('8/8/4k3/8/8/3PK3/8/8 w - - 0 1'))).toBe(false);
  expect(tooFewPieces(fromFen('8/8/4k3/8/8/3RK3/8/8 w - - 0 1'))).toBe(false);
});

test.each<Difficulty>(['Medium', 'Hard'])('%s finds mate in one and takes a free queen', (level) => {
  const mate = chooseChessMove(fromFen('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1'), [], level);
  expect([fromSquare(mate), toSquare(mate)]).toEqual([square('a1'), square('a8')]);
  const grab = chooseChessMove(fromFen('4k3/8/8/3q4/8/2N5/8/4K3 w - - 0 1'), [], level);
  expect(toSquare(grab)).toBe(square('d5'));
});
