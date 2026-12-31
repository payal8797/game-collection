export const MAX_WRONG = 6;
export const MAX_LENGTH = 40;

export const isLetter = (character: string) => /^[A-Z]$/.test(character);

/** Uppercase, without accents, and with single spaces between words. */
export const normalizePhrase = (input: string) =>
  input.normalize('NFD').replace(/\p{M}/gu, '').trim().replace(/\s+/g, ' ').toUpperCase();

export const isPlayable = (phrase: string) => [...phrase].some(isLetter);

/** Spaces and punctuation can't be guessed, so they always show. */
export const isRevealed = (character: string, guesses: string[]) =>
  !isLetter(character) || guesses.includes(character);

export const isSolved = (phrase: string, guesses: string[]) =>
  [...phrase].every((character) => isRevealed(character, guesses));

export const wrongCount = (phrase: string, guesses: string[]) =>
  guesses.filter((letter) => !phrase.includes(letter)).length;
