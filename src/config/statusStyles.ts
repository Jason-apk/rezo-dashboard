import type { BusStatus } from "@/types/api";

export const BUS_STATUS_STYLE: Record<BusStatus, { label: string; color: string }> = {
  NORMAL: { label: "En circulation", color: "#22c55e" },
  FULL: { label: "Complet", color: "#f59e0b" },
  BREAKDOWN: { label: "En panne", color: "#ef4444" },
};