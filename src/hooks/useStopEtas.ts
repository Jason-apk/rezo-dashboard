import { useQuery } from "@tanstack/react-query";
import { fetchStopEtas } from "@/api/buses";
import { queryKeys } from "@/api/queryKeys";
import { LIVE_POLL_MS } from "@/hooks/useLiveBuses";
import type { Direction } from "@/types/api";

interface Params {
  lineNumber: string | null;
  direction: Direction | null;
  busKey: string | null;
}

// `enabled` : la requête ne part que quand un bus est réellement sélectionné.
export function useStopEtas({ lineNumber, direction, busKey }: Params) {
  const enabled = lineNumber !== null && direction !== null && busKey !== null;

  return useQuery({
    queryKey: queryKeys.stopEtas(lineNumber ?? "", direction ?? 0, busKey ?? ""),
    queryFn: () => fetchStopEtas(lineNumber!, direction!, busKey!),
    enabled,
    refetchInterval: LIVE_POLL_MS,
  });
}