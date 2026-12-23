import { useEffect, useState } from 'react';

/** Aktuelle Zeit, alle paar Sekunden neu – solange die Stadt offen und sichtbar ist. */
export function useNow(everyMs = 5000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => document.visibilityState === 'visible' && setNow(Date.now());
    const t = window.setInterval(tick, everyMs);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [everyMs]);
  return now;
}
