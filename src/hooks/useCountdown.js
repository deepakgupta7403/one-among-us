import { useEffect, useState } from 'react';

// Ticks every 250ms while a future deadline (ms epoch) is active.
// Returns seconds remaining (floored), and a `done` flag.
export default function useCountdown(deadline) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!deadline) return undefined;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [deadline]);

  if (!deadline) return { seconds: 0, done: true };
  const ms = Math.max(0, deadline - now);
  return { seconds: Math.ceil(ms / 1000), done: ms <= 0, ms };
}
