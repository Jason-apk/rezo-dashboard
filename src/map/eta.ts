import type { RouteInfo } from "@/hooks/useRoutes";
import type { LiveBus } from "@/types/api";

// Mêmes constantes que la fonction SQL get_eta / get_stop_etas
const MIN_SPEED_KMH = 10;
const MAX_SPEED_KMH = 40;
const STOP_TOLERANCE_M = 50;

export interface NextStopEta {
  /** null = le bus a dépassé le dernier arrêt (terminus) */
  minutes: number | null;
  stopName: string | null;
}

export function nextStopEta(bus: LiveBus, info: RouteInfo, now: number = Date.now()): NextStopEta {
  const toleranceFraction = STOP_TOLERANCE_M / info.lengthM;
  const next = info.stops.find((stop) => stop.fraction > bus.frac + toleranceFraction);
  if (!next) return { minutes: null, stopName: null };

  const speedKmh = Math.min(Math.max(bus.speed_kmh ?? 0, MIN_SPEED_KMH), MAX_SPEED_KMH);
  const distanceM = (next.fraction - bus.frac) * info.lengthM;
  const elapsedS = Math.max((now - Date.parse(bus.last_ping_at)) / 1000, 0);
  const seconds = Math.max(distanceM / (speedKmh / 3.6) - elapsedS, 0);

  return { minutes: Math.ceil(seconds / 60), stopName: next.name };
}