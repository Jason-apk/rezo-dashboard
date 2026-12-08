import { useEffect, useRef } from "react";
import { useNetwork } from "@/hooks/useNetwork";
import { networkBounds } from "@/map/geo";
import { useMap } from "@/map/MapContext";
import { useMapSelection } from "@/map/useMapSelection";

/** Cadre la caméra sur l'ensemble du réseau, une seule fois, sauf si une ligne est déjà sélectionnée. */
export function FitToNetwork() {
  const map = useMap();
  const { data } = useNetwork();
  const { line } = useMapSelection();
  const done = useRef(false);

  useEffect(() => {
    if (!data || done.current) return;

    if (line) {
      done.current = true; // la sélection cadre déjà la carte
      return;
    }

    const bounds = networkBounds(data);
    if (!bounds) return;

    map.fitBounds(bounds, { padding: 48, maxZoom: 14, duration: 0 });
    done.current = true;
  }, [map, data, line]);

  return null;
}