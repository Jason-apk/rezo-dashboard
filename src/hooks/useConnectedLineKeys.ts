import { useMemo } from "react";
import { useLiveBuses } from "@/hooks/useLiveBuses";
import { env } from "@/lib/env";
import { lineKey } from "@/map/networkGeoJson";

/** Clés "L18-0" des lignes/sens qui ont au moins un bus connecté. Identité stable tant que l'ensemble ne change pas. */
export function useConnectedLineKeys(): string[] {
  const { data } = useLiveBuses();

  const signature = useMemo(() => {
    const keys = new Set<string>();
    for (const bus of data ?? []) {
      if (!env.includeSim && bus.is_sim) continue;
      keys.add(lineKey(bus.line_number, bus.direction));
    }
    return [...keys].sort().join("|");
  }, [data]);

  return useMemo(() => (signature ? signature.split("|") : []), [signature]);
}