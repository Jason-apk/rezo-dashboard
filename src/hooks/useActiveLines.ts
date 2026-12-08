import { useMemo } from "react";
import { useLiveBuses } from "@/hooks/useLiveBuses";
import { useNetwork } from "@/hooks/useNetwork";
import { env } from "@/lib/env";
import type { BusStatus, Direction, LiveBus } from "@/types/api";

// Les bus en panne d'abord, puis les complets, puis les normaux
const SEVERITY: Record<BusStatus, number> = { BREAKDOWN: 0, FULL: 1, NORMAL: 2 };

export interface ActiveLineRow {
  key: string;
  lineNumber: string;
  direction: Direction;
  lineName: string | null;
  destination: string | null;
  buses: LiveBus[];
}

export function useActiveLines() {
  const live = useLiveBuses();
  const network = useNetwork();

  const rows = useMemo<ActiveLineRow[]>(() => {
    const buses = (live.data ?? []).filter((b) => env.includeSim || !b.is_sim);

    const groups = new Map<string, LiveBus[]>();
    for (const bus of buses) {
      const key = `${bus.line_number}-${bus.direction}`;
      const group = groups.get(key);
      if (group) group.push(bus);
      else groups.set(key, [bus]);
    }

    const lines = new Map((network.data ?? []).map((l) => [l.line_number, l]));

    return [...groups.entries()]
      .map(([key, group]): ActiveLineRow => {
        const { line_number, direction } = group[0];
        const line = lines.get(line_number);
        const dir = line?.directions.find((d) => d.direction === direction);
        const terminus = dir?.stops[dir.stops.length - 1];

        return {
          key,
          lineNumber: line_number,
          direction,
          lineName: line?.line_name ?? null,
          destination: terminus?.name ?? null,
          buses: [...group].sort(
            (a, b) => SEVERITY[a.status] - SEVERITY[b.status] || b.frac - a.frac,
          ),
        };
      })
      .sort(
        (a, b) =>
          a.lineNumber.localeCompare(b.lineNumber, "fr", { numeric: true }) ||
          a.direction - b.direction,
      );
  }, [live.data, network.data]);

  return {
    rows,
    totalBuses: rows.reduce((sum, r) => sum + r.buses.length, 0),
    isLoading: live.isLoading,
    isError: live.isError,
    error: live.error,
  };
}