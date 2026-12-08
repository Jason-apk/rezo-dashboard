import type { Map as MapLibreMap } from "maplibre-gl";
import { createContext, useContext } from "react";

export const MapContext = createContext<MapLibreMap | null>(null);

/** À utiliser dans tout composant rendu à l'intérieur de <MapCanvas>. */
export function useMap(): MapLibreMap {
  const map = useContext(MapContext);
  if (!map) {
    throw new Error("useMap() doit être appelé à l'intérieur de <MapCanvas>");
  }
  return map;
}