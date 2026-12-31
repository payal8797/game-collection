import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import App from './App';
import { games } from './games/registry';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const open = (path: string) => {
  window.history.pushState({}, '', path);
  render(<App />);
};

const startGame = () => userEvent.click(screen.getByRole('button', { name: 'Start game' }));

const pickLocal = () => userEvent.click(screen.getByRole('button', { name: 'Share one device' }));

test('home lists every game and filters them', async () => {
  open('/');
  expect(screen.getAllByRole('listitem')).toHaveLength(games.length);
  await userEvent.click(screen.getByRole('button', { name: 'Solo' }));
  expect(screen.getAllByRole('listitem')).toHaveLength(games.filter((g) => g.modes.includes('solo')).length);
});

test('an unknown address says so', () => {
  open('/nope');
  expect(screen.getByRole('heading', { name: /don’t have that game/ })).toBeInTheDocument();
});

test('Tic Tac Toe uses the chosen names and mark, and restarts with them', async () => {
  open('/tic-tac-toe');
  await pickLocal();
  await userEvent.type(screen.getByLabelText('Player 1'), 'Ana');
  await userEvent.click(screen.getByRole('button', { name: 'O' }));
  await startGame();
  expect(await screen.findByText('Ana’s turn (O)')).toBeInTheDocument();

  const squares = () => screen.getAllByRole('button', { name: /^Row/ });
  for (const index of [0, 3, 1, 4, 2]) await userEvent.click(squares()[index]);
  expect(screen.getByRole('status')).toHaveTextContent('Ana wins!');

  await userEvent.click(screen.getByRole('button', { name: 'Restart' }));
  expect(screen.getByRole('status')).toHaveTextContent('Ana’s turn (O)');
  expect(squares()[0]).toHaveTextContent('');
});

test('Four in a Row ends in a draw when the board fills up', async () => {
  open('/four-in-a-row');
  await pickLocal();
  await startGame();
  await screen.findByText(/turn \(red\)/);
  // Columns 1-2, 3-4 and 5-6 are filled in pairs, then column 7, so no line reaches four.
  const order = [0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 2, 3, 2, 3, 3, 2, 3, 2, 2, 3, 2, 3, 4, 5, 4, 5, 5, 4, 5, 4, 4, 5, 4, 5, 6, 6, 6, 6, 6, 6];
  for (const col of order) fireEvent.click(screen.getAllByRole('button', { name: /^Column/ })[col]);
  expect(screen.getByRole('status')).toHaveTextContent('It’s a draw!');
});

test('Hangman rejects a blank word and can be won with a phrase', async () => {
  open('/hangman');
  await startGame();
  const input = await screen.findByLabelText('Secret word or phrase');
  await userEvent.click(screen.getByRole('button', { name: 'Start guessing' }));
  expect(screen.getByText(/at least one letter/)).toBeInTheDocument();

  await userEvent.type(input, 'go on');
  await userEvent.click(screen.getByRole('button', { name: 'Start guessing' }));
  for (const letter of 'GON') await userEvent.click(screen.getByRole('button', { name: letter }));
  expect(screen.getByRole('status')).toHaveTextContent('Player 2 wins!');
});

test('Memory Match ignores a third card until a miss flips back', async () => {
  // This makes the shuffle predictable, so cards 1 and 2 are always different.
  vi.spyOn(Math, 'random').mockReturnValue(0.999);
  open('/memory-match');
  const cards = await screen.findAllByRole('button', { name: /^Card/ });
  vi.useFakeTimers();
  fireEvent.click(cards[0]);
  fireEvent.click(cards[1]);
  fireEvent.click(cards[2]);
  expect(cards[0]).toHaveTextContent('A');
  expect(cards[2]).toHaveTextContent('');
  act(() => vi.advanceTimersByTime(1000));
  expect(cards[0]).toHaveTextContent('');
  fireEvent.click(cards[0]);
  fireEvent.click(cards[6]);
  expect(cards[6]).toHaveAttribute('data-state', 'matched');
  expect(screen.getByRole('status')).toHaveTextContent('Moves: 2');
  vi.restoreAllMocks();
});

test.each([
  ['/tic-tac-toe', /^Row/, /: O$/],
  ['/four-in-a-row', /^Column/, /Yellow/],
])('the bot goes first when asked, and you cannot move on its turn: %s', async (path, moves, botMove) => {
  open(path);
  await userEvent.click(screen.getByRole('button', { name: 'Bot' }));
  await startGame();
  const [firstMove] = await screen.findAllByRole('button', { name: moves });
  expect(screen.getByRole('status')).toHaveTextContent('Bot’s turn');
  const before = firstMove.getAttribute('aria-label');
  fireEvent.click(firstMove);
  expect(firstMove).toHaveAttribute('aria-label', before);
  expect(await screen.findByText(/^Your turn/, {}, { timeout: 3000 })).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: botMove })).toHaveLength(1);
});

test.each(games.map((game) => [game.title, game] as const))('%s opens and starts', async (_, game) => {
  open(`/${game.slug}`);
  if (game.modes[0] === 'online') await pickLocal();
  const start = screen.queryByRole('button', { name: 'Start game' });
  if (start) await userEvent.click(start);
  expect(await screen.findByRole('button', { name: 'Restart' })).toBeInTheDocument();
  await screen.findByText(game.slug === 'hangman' ? /look away/ : /./, { selector: 'main p, main form p' });
});

test('2048 moves with the arrow keys and remembers the best score', async () => {
  localStorage.setItem('best:2048', '500');
  open('/2048');
  expect(await screen.findByText('500')).toBeInTheDocument();
  expect(screen.getAllByTestId('tile')).toHaveLength(2);
  for (const key of ['ArrowLeft', 'ArrowDown', 'ArrowRight']) fireEvent.keyDown(document.body, { key });
  expect(screen.getAllByTestId('tile').length).toBeGreaterThan(2);
  localStorage.clear();
});
