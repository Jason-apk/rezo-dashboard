import { LngLatBounds } from "maplibre-gl";
import type { NetworkLine } from "@/types/api";

/** Rectangle englobant tous les tracés du réseau, ou null si le réseau est vide. */
export function networkBounds(network: NetworkLine[]): LngLatBounds | null {
  const bounds = new LngLatBounds();

  for (const line of network) {
    for (const direction of line.directions) {
      for (const [lng, lat] of direction.geometry.coordinates) {
        bounds.extend([lng, lat]);
      }
    }
  }

  return bounds.isEmpty() ? null : bounds;
}

/** Rectangle englobant une seule géométrie. */
export function coordinatesBounds(coordinates: [number, number][]): LngLatBounds | null {
  const bounds = new LngLatBounds();
  for (const [lng, lat] of coordinates) bounds.extend([lng, lat]);
  return bounds.isEmpty() ? null : bounds;
}