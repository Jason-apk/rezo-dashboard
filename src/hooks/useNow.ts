import { useEffect, useState } from "react";

/** Horloge qui se rafraîchit seule : les ETA diminuent entre deux relevés du serveur. */
export function useNow(intervalMs = 5000): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
}