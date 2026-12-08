import type { BusStatus, StopStatus } from "@/types/api";

export const BUS_STATUS_STYLE: Record<BusStatus, { label: string; color: string }> = {
  NORMAL: { label: "En circulation", color: "#22c55e" },
  FULL: { label: "Complet", color: "#f59e0b" },
  BREAKDOWN: { label: "En panne", color: "#ef4444" },
};

/** Même logique de couleurs que l'app mobile : vert ≤ 10 min, orange ≤ 25 min, rouge au-delà. */
export const STOP_STATUS_STYLE: Record<StopStatus, { label: string; color: string }> = {
  GREEN: { label: "Proche", color: "#22c55e" },
  ORANGE: { label: "Modéré", color: "#f59e0b" },
  RED: { label: "Lointain", color: "#ef4444" },
  PASSED: { label: "Passé", color: "#94a3b8" },
};