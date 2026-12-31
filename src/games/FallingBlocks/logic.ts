export const COLS = 10;
export const ROWS = 20;

export type Kind = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

export interface Piece {
  kind: Kind;
  /** Filled squares, relative to `row` and `col`, inside a `size` by `size` box. */
  cells: [row: number, col: number][];
  size: number;
  row: number;
  col: number;
}

export interface BlocksState {
  board: (Kind | null)[][];
  piece: Piece;
  queue: Kind[];
  lines: number;
  score: number;
  over: boolean;
}

const SHAPES: Record<Kind, string[]> = {
  I: ['....', 'XXXX', '....', '....'],
  O: ['XX', 'XX'],
  T: ['.X.', 'XXX', '...'],
  S: ['.XX', 'XX.', '...'],
  Z: ['XX.', '.XX', '...'],
  J: ['X..', 'XXX', '...'],
  L: ['..X', 'XXX', '...'],
};

const LINE_SCORES = [0, 100, 300, 500, 800];

export const newPiece = (kind: Kind): Piece => {
  const shape = SHAPES[kind];
  return {
    kind,
    size: shape.length,
    cells: shape.flatMap((line, row) => [...line].flatMap((mark, col): Piece['cells'] => (mark === 'X' ? [[row, col]] : []))),
    row: kind === 'I' ? -1 : 0,
    col: Math.floor((COLS - shape.length) / 2),
  };
};

/** All seven pieces in random order, so none stays away for long. */
const shuffledBag = (random: () => number): Kind[] => {
  const bag = Object.keys(SHAPES) as Kind[];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
};

export const newBlocks = (random: () => number = Math.random): BlocksState => {
  const [first, ...queue] = shuffledBag(random);
  return {
    board: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
    piece: newPiece(first),
    queue,
    lines: 0,
    score: 0,
    over: false,
  };
};

export const pieceSquares = (piece: Piece) => piece.cells.map(([row, col]) => [piece.row + row, piece.col + col]);

/** Squares above the top are fine; the piece may still be coming in. */
const fits = (board: BlocksState['board'], piece: Piece) =>
  pieceSquares(piece).every(([row, col]) => col >= 0 && col < COLS && row < ROWS && (row < 0 || !board[row][col]));

const moved = (piece: Piece, rows: number, cols: number): Piece => ({ ...piece, row: piece.row + rows, col: piece.col + cols });

export const shift = (state: BlocksState, cols: number): BlocksState => {
  const piece = moved(state.piece, 0, cols);
  return !state.over && fits(state.board, piece) ? { ...state, piece } : state;
};

export const rotate = (state: BlocksState): BlocksState => {
  if (state.over) return state;
  const { size, cells } = state.piece;
  const turned = { ...state.piece, cells: cells.map(([row, col]): [number, number] => [col, size - 1 - row]) };
  // Next to a wall or another block, nudge the piece until it fits.
  for (const [rows, cols] of [[0, 0], [0, -1], [0, 1], [-1, 0], [0, -2], [0, 2]]) {
    const piece = moved(turned, rows, cols);
    if (fits(state.board, piece)) return { ...state, piece };
  }
  return state;
};

export const levelOf = (state: BlocksState) => Math.floor(state.lines / 10) + 1;

/** Milliseconds between steps down. */
export const fallDelay = (level: number) => Math.max(80, Math.round(800 * 0.82 ** (level - 1)));

const lock = (state: BlocksState, random: () => number): BlocksState => {
  const squares = pieceSquares(state.piece);
  if (squares.some(([row]) => row < 0)) return { ...state, over: true };
  const filled = state.board.map((row) => [...row]);
  for (const [row, col] of squares) filled[row][col] = state.piece.kind;

  const kept = filled.filter((row) => row.some((square) => !square));
  const cleared = ROWS - kept.length;
  const board = [...Array.from({ length: cleared }, () => Array(COLS).fill(null)), ...kept];

  const [next, ...rest] = state.queue;
  const piece = newPiece(next);
  return {
    board,
    piece,
    queue: rest.length ? rest : shuffledBag(random),
    lines: state.lines + cleared,
    score: state.score + LINE_SCORES[cleared] * levelOf(state),
    over: !fits(board, piece),
  };
};

/** One step down, or locks the piece if it has landed. */
export const fall = (state: BlocksState, random: () => number = Math.random): BlocksState => {
  if (state.over) return state;
  const piece = moved(state.piece, 1, 0);
  return fits(state.board, piece) ? { ...state, piece } : lock(state, random);
};

/** Where the piece would land. */
export const landing = (state: BlocksState): Piece => {
  let piece = state.piece;
  while (fits(state.board, moved(piece, 1, 0))) piece = moved(piece, 1, 0);
  return piece;
};

export const drop = (state: BlocksState, random: () => number = Math.random): BlocksState =>
  state.over ? state : lock({ ...state, piece: landing(state) }, random);
