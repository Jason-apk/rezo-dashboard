import { callRpc } from "@/api/rpc";
import type { NetworkLine } from "@/types/api";

export function fetchNetwork(): Promise<NetworkLine[]> {
  return callRpc<NetworkLine[]>("get_network");
}