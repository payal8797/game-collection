/** A number from 0 up to 1 that's always the same for the same seed and position. */
export const randomAt = (seed: number, position: number) => {
  let x = (seed ^ Math.imul(position + 1, 0x9e3779b1)) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 2 ** 32;
};

export const dieAt = (seed: number, position: number) => 1 + Math.floor(randomAt(seed, position) * 6);

export const shuffleWith = <T,>(items: T[], seed: number): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(randomAt(seed, i) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

export const seedFrom = (text: string) => {
  let hash = 0x811c9dc5;
  for (const letter of text) hash = Math.imul(hash ^ letter.charCodeAt(0), 0x01000193);
  return hash >>> 0;
};

export const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
