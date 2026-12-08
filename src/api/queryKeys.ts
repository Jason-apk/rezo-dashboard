import type { Direction } from "@/types/api";

export const queryKeys = {
  liveBuses: ["live-buses"] as const,
  dashboardStats: (includeSim: boolean) => ["dashboard-stats", includeSim] as const,
  network: ["network"] as const,
  stopEtas: (line: string, direction: Direction, busKey: string) =>
    ["stop-etas", line, direction, busKey] as const,
};