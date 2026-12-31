export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;

export type Mark = 'correct' | 'present' | 'absent';

/** Marks each letter. A repeated letter is only marked as often as the answer has it. */
export const scoreGuess = (guess: string, answer: string): Mark[] => {
  const spare = [...answer].filter((letter, index) => guess[index] !== letter);
  return [...guess].map((letter, index) => {
    if (answer[index] === letter) return 'correct';
    const found = spare.indexOf(letter);
    if (found < 0) return 'absent';
    spare.splice(found, 1);
    return 'present';
  });
};

const RANK: Record<Mark, number> = { absent: 0, present: 1, correct: 2 };

/** The best mark each letter has had, for coloring the keyboard. */
export const letterMarks = (guesses: string[], answer: string) => {
  const best: Record<string, Mark> = {};
  for (const guess of guesses) {
    scoreGuess(guess, answer).forEach((mark, index) => {
      const letter = guess[index];
      if (!best[letter] || RANK[mark] > RANK[best[letter]]) best[letter] = mark;
    });
  }
  return best;
};

/** Counts days in the player's own time zone, so the word changes at midnight. */
export const dayNumber = (date: Date) => Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);

/** Jumps around the list so words in a row aren't next to each other. */
export const dailyAnswer = (answers: string[], day: number) => answers[(day * 10_007) % answers.length];

const SQUARES: Record<Mark, string> = { correct: '🟩', present: '🟨', absent: '⬛' };

export const shareText = (guesses: string[], answer: string, link: string) => {
  const tries = guesses.at(-1) === answer ? guesses.length : 'X';
  const rows = guesses.map((guess) => scoreGuess(guess, answer).map((mark) => SQUARES[mark]).join(''));
  return [`Word Guess ${tries}/${MAX_GUESSES}`, ...rows, link].join('\n');
};
