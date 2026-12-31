import { useState } from 'react';

/**
 * Something only this device may know, such as where ships are hidden. It's
 * never sent anywhere. With an id, it survives reloading the page.
 */
export const useSecret = <Value>(id: string | undefined, create: () => Value) => {
  const key = id && `secret:${id}`;
  const [value, setValue] = useState<Value>(() => {
    try {
      const saved = key && localStorage.getItem(key);
      return saved ? JSON.parse(saved) : create();
    } catch {
      return create();
    }
  });
  const save = (next: Value) => {
    setValue(next);
    try {
      if (key) localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Still works until the page is closed.
    }
  };
  return [value, save] as const;
};
