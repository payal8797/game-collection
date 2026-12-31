export const YOU = 'You';
export const BOT = 'Bot';
export const PLAYER_1 = 'Player 1';
export const PLAYER_2 = 'Player 2';

/** What to call someone who didn't give a name. */
export const playerName = (seat: number) => `Player ${seat + 1}`;

export const isDefaultName = (name: string) => name === YOU || name === BOT || /^Player \d$/.test(name);

export const turnText = (name: string) => (name === YOU ? 'Your turn' : `${name}’s turn`);
export const winText = (name: string) => (name === YOU ? 'You win!' : `${name} wins!`);

/** "You roll again", but "Ana rolls again". */
export const doing = (name: string, plain: string, other = `${plain}s`) => `${name} ${name === YOU ? plain : other}`;

export const pickRandom = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];
