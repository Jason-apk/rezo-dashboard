import { useQuery } from "@tanstack/react-query";
import { fetchLiveBuses } from "@/api/buses";
import { queryKeys } from "@/api/queryKeys";

export const LIVE_POLL_MS = 10_000;

export function useLiveBuses() {
  return useQuery({
    queryKey: queryKeys.liveBuses,
    queryFn: fetchLiveBuses,
    refetchInterval: LIVE_POLL_MS,
  });
}