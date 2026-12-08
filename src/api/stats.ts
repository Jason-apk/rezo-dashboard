import { callRpc } from "@/api/rpc";
import type { DashboardStats } from "@/types/api";

export function fetchDashboardStats(includeSim: boolean): Promise<DashboardStats> {
  return callRpc<DashboardStats>("get_dashboard_stats", {
    p_include_sim: includeSim,
  });
}