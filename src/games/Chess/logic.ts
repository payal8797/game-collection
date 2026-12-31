// Squares count from 0 at a8 to 63 at h1. White pieces are positive, black negative.
export const PAWN = 1;
export const KNIGHT = 2;
export const BISHOP = 3;
export const ROOK = 4;
export const QUEEN = 5;
export const KING = 6;

export type Side = 1 | -1;

export interface Position {
  board: number[];
  side: Side;
  /** One bit per castling right: white king side, white queen side, black king side, black queen side. */
  castling: number;
  /** The square a pawn just skipped, if it can be taken there. Otherwise -1. */
  enPassant: number;
  /** Moves since the last capture or pawn move, by either side. */
  quietMoves: number;
  /** Where the white and black kings are. */
  kings: [number, number];
}

/** From, to and promotion packed into one number: from + to * 64 + promotion * 4096. */
export type Move = number;
export const fromSquare = (move: Move) => move & 63;
export const toSquare = (move: Move) => (move >> 6) & 63;
export const promotion = (move: Move) => move >> 12;
const pack = (from: number, to: number, promoted = 0): Move => from | (to << 6) | (promoted << 12);

const STRAIGHT = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const DIAGONAL = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const KNIGHT_STEPS = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];

const walk = (square: number, rowStep: number, colStep: number, limit: number) => {
  const squares: number[] = [];
  let row = (square >> 3) + rowStep;
  let col = (square & 7) + colStep;
  while (row >= 0 && row < 8 && col >= 0 && col < 8 && squares.length < limit) {
    squares.push(row * 8 + col);
    row += rowStep;
    col += colStep;
  }
  return squares;
};
const table = (steps: number[][], limit: number) =>
  Array.from({ length: 64 }, (_, square) => steps.map(([r, c]) => walk(square, r, c, limit)).filter((ray) => ray.length));

const STRAIGHT_RAYS = table(STRAIGHT, 7);
const DIAGONAL_RAYS = table(DIAGONAL, 7);
const ALL_RAYS = STRAIGHT_RAYS.map((rays, square) => [...rays, ...DIAGONAL_RAYS[square]]);
const KNIGHT_MOVES = table(KNIGHT_STEPS, 1).map((rays) => rays.flat());
const KING_MOVES = table([...STRAIGHT, ...DIAGONAL], 1).map((rays) => rays.flat());
/** Squares a pawn attacks. */
const WHITE_PAWN_HITS = table([[-1, -1], [-1, 1]], 1).map((rays) => rays.flat());
const BLACK_PAWN_HITS = table([[1, -1], [1, 1]], 1).map((rays) => rays.flat());
const pawnHits = (side: Side) => (side === 1 ? WHITE_PAWN_HITS : BLACK_PAWN_HITS);

/** Castling rights lost when a piece leaves or lands on a square. */
const LOST_RIGHTS: Record<number, number> = { 63: 1, 56: 2, 60: 3, 7: 4, 0: 8, 4: 12 };

export const fromFen = (fen: string): Position => {
  const [rows, side, castling, enPassant, quiet = '0'] = fen.split(' ');
  const board = [...rows.replaceAll('/', '')].flatMap((mark) => {
    if (/\d/.test(mark)) return Array<number>(Number(mark)).fill(0);
    const piece = ' pnbrqk'.indexOf(mark.toLowerCase());
    return [mark === mark.toUpperCase() ? piece : -piece];
  });
  return {
    board,
    side: side === 'w' ? 1 : -1,
    castling: [...'KQkq'].reduce((bits, mark, i) => bits | (castling.includes(mark) ? 1 << i : 0), 0),
    enPassant: enPassant === '-' ? -1 : (8 - Number(enPassant[1])) * 8 + enPassant.charCodeAt(0) - 97,
    quietMoves: Number(quiet),
    kings: [board.indexOf(KING), board.indexOf(-KING)],
  };
};

export const startPosition = () => fromFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');

const isAttacked = (board: number[], square: number, by: Side) => {
  for (const from of KNIGHT_MOVES[square]) if (board[from] === by * KNIGHT) return true;
  for (const from of KING_MOVES[square]) if (board[from] === by * KING) return true;
  // A pawn attacks this square from wherever an opposing pawn here would attack it.
  for (const from of pawnHits(-by as Side)[square]) if (board[from] === by * PAWN) return true;
  for (const ray of STRAIGHT_RAYS[square]) {
    for (const from of ray) {
      const piece = board[from];
      if (!piece) continue;
      if (piece === by * ROOK || piece === by * QUEEN) return true;
      break;
    }
  }
  for (const ray of DIAGONAL_RAYS[square]) {
    for (const from of ray) {
      const piece = board[from];
      if (!piece) continue;
      if (piece === by * BISHOP || piece === by * QUEEN) return true;
      break;
    }
  }
  return false;
};

const kingOf = (position: Position, side: Side) => position.kings[side === 1 ? 0 : 1];

export const inCheck = (position: Position, side: Side = position.side) =>
  isAttacked(position.board, kingOf(position, side), -side as Side);

/** Moves that follow how pieces move, but might leave the king in check. */
const roughMoves = ({ board, side, castling, enPassant }: Position, capturesOnly: boolean): Move[] => {
  const moves: Move[] = [];
  const addPawn = (from: number, to: number) => {
    if (to < 8 || to >= 56) for (const piece of [QUEEN, KNIGHT, ROOK, BISHOP]) moves.push(pack(from, to, piece));
    else moves.push(pack(from, to));
  };

  for (let from = 0; from < 64; from++) {
    const piece = board[from] * side;
    if (piece <= 0) continue;

    if (piece === PAWN) {
      for (const to of pawnHits(side)[from]) if (board[to] * side < 0 || to === enPassant) addPawn(from, to);
      const ahead = from - 8 * side;
      if (!board[ahead] && (!capturesOnly || ahead < 8 || ahead >= 56)) {
        addPawn(from, ahead);
        const atStart = from >> 3 === (side === 1 ? 6 : 1);
        if (atStart && !capturesOnly && !board[ahead - 8 * side]) moves.push(pack(from, ahead - 8 * side));
      }
    } else if (piece === KNIGHT || piece === KING) {
      for (const to of (piece === KNIGHT ? KNIGHT_MOVES : KING_MOVES)[from]) {
        const target = board[to] * side;
        if (target < 0 || (!target && !capturesOnly)) moves.push(pack(from, to));
      }
    } else {
      for (const ray of (piece === ROOK ? STRAIGHT_RAYS : piece === BISHOP ? DIAGONAL_RAYS : ALL_RAYS)[from]) {
        for (const to of ray) {
          const target = board[to] * side;
          if (target > 0) break;
          if (target < 0 || !capturesOnly) moves.push(pack(from, to));
          if (target < 0) break;
        }
      }
    }
  }

  const rights = side === 1 ? castling & 3 : castling >> 2;
  if (rights && !capturesOnly) {
    const king = side === 1 ? 60 : 4;
    const enemy = -side as Side;
    const safe = (...squares: number[]) => squares.every((square) => !isAttacked(board, square, enemy));
    if (rights & 1 && !board[king + 1] && !board[king + 2] && safe(king, king + 1)) moves.push(pack(king, king + 2));
    if (rights & 2 && !board[king - 1] && !board[king - 2] && !board[king - 3] && safe(king, king - 1)) {
      moves.push(pack(king, king - 2));
    }
  }
  return moves;
};

interface Undo {
  captured: number;
  capturedAt: number;
  castling: number;
  enPassant: number;
  quietMoves: number;
}

/** Changes the position in place. Pass the result to `unmakeMove` to take it back. */
export const makeMove = (position: Position, move: Move): Undo => {
  const { board, side } = position;
  const from = fromSquare(move);
  const to = toSquare(move);
  const piece = board[from] * side;
  const capturedAt = piece === PAWN && to === position.enPassant ? to + 8 * side : to;
  const undo: Undo = {
    captured: board[capturedAt],
    capturedAt,
    castling: position.castling,
    enPassant: position.enPassant,
    quietMoves: position.quietMoves,
  };

  board[capturedAt] = 0;
  board[from] = 0;
  board[to] = side * (promotion(move) || piece);
  position.castling &= ~((LOST_RIGHTS[from] ?? 0) | (LOST_RIGHTS[to] ?? 0));
  position.enPassant = -1;
  position.quietMoves = piece === PAWN || undo.captured ? 0 : position.quietMoves + 1;

  if (piece === PAWN && Math.abs(to - from) === 16) {
    const skipped = (from + to) / 2;
    if (pawnHits(side)[skipped].some((square) => board[square] === -side * PAWN)) position.enPassant = skipped;
  }
  if (piece === KING) {
    position.kings[side === 1 ? 0 : 1] = to;
    if (Math.abs(to - from) === 2) {
      const [rookFrom, rookTo] = to > from ? [to + 1, to - 1] : [to - 2, to + 1];
      board[rookTo] = board[rookFrom];
      board[rookFrom] = 0;
    }
  }
  position.side = -side as Side;
  return undo;
};

export const unmakeMove = (position: Position, move: Move, undo: Undo) => {
  const { board } = position;
  const side = -position.side as Side;
  const from = fromSquare(move);
  const to = toSquare(move);
  board[from] = promotion(move) ? side * PAWN : board[to];
  board[to] = 0;
  board[undo.capturedAt] = undo.captured;
  if (board[from] === side * KING) {
    position.kings[side === 1 ? 0 : 1] = from;
    if (Math.abs(to - from) === 2) {
      const [rookFrom, rookTo] = to > from ? [to + 1, to - 1] : [to - 2, to + 1];
      board[rookFrom] = board[rookTo];
      board[rookTo] = 0;
    }
  }
  position.side = side;
  position.castling = undo.castling;
  position.enPassant = undo.enPassant;
  position.quietMoves = undo.quietMoves;
};

export const legalMoves = (position: Position, capturesOnly = false): Move[] =>
  roughMoves(position, capturesOnly).filter((move) => {
    const undo = makeMove(position, move);
    const safe = !inCheck(position, -position.side as Side);
    unmakeMove(position, move, undo);
    return safe;
  });

export const copyPosition = (position: Position): Position => ({
  ...position,
  board: [...position.board],
  kings: [...position.kings],
});

/** The same for two positions only if a player has the same options in both. */
export const positionKey = ({ board, side, castling, enPassant }: Position) =>
  `${board.join()}|${side}|${castling}|${enPassant}`;

/** True when neither side has enough pieces left to checkmate. */
export const tooFewPieces = ({ board }: Position) => {
  const extra = board.flatMap((piece, square) => (piece && Math.abs(piece) !== KING ? [{ piece: Math.abs(piece), square }] : []));
  if (extra.length <= 1) return extra.every(({ piece }) => piece === KNIGHT || piece === BISHOP);
  const shade = (square: number) => ((square >> 3) + square) % 2;
  return extra.every(({ piece, square }) => piece === BISHOP && shade(square) === shade(extra[0].square));
};
