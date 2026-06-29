import { useEffect, useRef } from 'react';

// The classic: ↑ ↑ ↓ ↓ ← → ← → B A. Calls `onUnlock` when entered.
const SEQUENCE = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
  'b', 'a',
];

export default function useKonami(onUnlock) {
  const pos = useRef(0);
  useEffect(() => {
    const onKey = (e) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === SEQUENCE[pos.current]) {
        pos.current += 1;
        if (pos.current === SEQUENCE.length) {
          pos.current = 0;
          onUnlock();
        }
      } else {
        // allow a fresh start if the wrong key was actually the first key
        pos.current = key === SEQUENCE[0] ? 1 : 0;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onUnlock]);
}
