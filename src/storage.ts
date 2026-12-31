/** Storage can be blocked, for example in private windows. Nothing here is essential, so failing is fine. */
export const load = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
};

export const save = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // It just won't be remembered.
  }
};
