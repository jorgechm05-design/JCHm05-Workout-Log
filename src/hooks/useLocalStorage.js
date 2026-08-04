import { useEffect, useRef, useState } from 'react';

export function useLocalStorage(key, initialValueFn) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore malformed storage, fall through to default
    }
    return initialValueFn();
  });

  const isFirstRun = useRef(true);

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
    }
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage may be unavailable (private mode, quota); fail silently
    }
  }, [key, value]);

  return [value, setValue];
}
