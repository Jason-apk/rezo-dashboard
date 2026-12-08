import { useQuery } from "@tanstack/react-query";
import { fetchDashboardStats } from "@/api/stats";
import { queryKeys } from "@/api/queryKeys";
import { env } from "@/lib/env";
import { LIVE_POLL_MS } from "@/hooks/useLiveBuses";

export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.dashboardStats(env.includeSim),
    queryFn: () => fetchDashboardStats(env.includeSim),
    refetchInterval: LIVE_POLL_MS,
  });
}