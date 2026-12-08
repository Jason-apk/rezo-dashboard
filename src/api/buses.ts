import { callRpc } from "@/api/rpc";
import type { Direction, LiveBus, StopEtas } from "@/types/api";

export function fetchLiveBuses(): Promise<LiveBus[]> {
  return callRpc<LiveBus[]>("get_live_buses");
}

export function fetchStopEtas(
  lineNumber: string,
  direction: Direction,
  busKey: string,
): Promise<StopEtas> {
  return callRpc<StopEtas>("get_stop_etas", {
    p_line_number: lineNumber,
    p_direction: direction,
    p_bus_key: busKey,
  });
}