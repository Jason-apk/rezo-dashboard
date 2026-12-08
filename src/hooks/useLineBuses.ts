import { useMemo } from "react";
import { useLiveBuses } from "@/hooks/useLiveBuses";
import { env } from "@/lib/env";
import type { Direction, LiveBus } from "@/types/api";

/** Bus connectés sur une ligne, répartis par sens, le plus avancé sur le tracé en premier. */
export function useLineBuses(line: string) {
  const { data, isLoading } = useLiveBuses();

  return useMemo(() => {
    const byDirection: Record<Direction, LiveBus[]> = { 0: [], 1: [] };

    for (const bus of data ?? []) {
      if (bus.line_number !== line) continue;
      if (!env.includeSim && bus.is_sim) continue;
      byDirection[bus.direction].push(bus);
    }

    byDirection[0].sort((a, b) => b.frac - a.frac);
    byDirection[1].sort((a, b) => b.frac - a.frac);

    return {
      byDirection,
      total: byDirection[0].length + byDirection[1].length,
      isLoading,
    };
  }, [data, line, isLoading]);
}