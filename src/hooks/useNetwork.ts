import { useQuery } from "@tanstack/react-query";
import { fetchNetwork } from "@/api/network";
import { queryKeys } from "@/api/queryKeys";

export function useNetwork() {
  return useQuery({
    queryKey: queryKeys.network,
    queryFn: fetchNetwork,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}