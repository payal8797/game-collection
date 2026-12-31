export const YOU = 'You';
export const BOT = 'Bot';
export const PLAYER_1 = 'Player 1';
export const PLAYER_2 = 'Player 2';

export const isDefaultName = (name: string) => [YOU, BOT, PLAYER_1, PLAYER_2].includes(name);

export const turnText = (name: string) => (name === YOU ? 'Your turn' : `${name}’s turn`);
export const winText = (name: string) => (name === YOU ? 'You win!' : `${name} wins!`);

export const pickRandom = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];
