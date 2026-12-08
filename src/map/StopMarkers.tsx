import { Marker } from "maplibre-gl";
import { useEffect } from "react";
import { useLineColors } from "@/hooks/useLineColors";
import { useNetwork } from "@/hooks/useNetwork";
import { useMap } from "@/map/MapContext";
import { createStopElement } from "@/map/stopIcon";
import { useMapSelection } from "@/map/useMapSelection";

/** Affiche les arrêts de la ligne et du sens sélectionnés. */
export function StopMarkers() {
  const map = useMap();
  const { data: network } = useNetwork();
  const colors = useLineColors();
  const { line, direction } = useMapSelection();

  useEffect(() => {
    if (!network || line === null || direction === null) return;

    const stops = network
      .find((l) => l.line_number === line)
      ?.directions.find((d) => d.direction === direction)?.stops;
    if (!stops?.length) return;

    const color = colors.get(line) ?? "#4f46e5";
    const last = stops.length - 1;

    const markers = stops.map((stop, index) => {
      const element = createStopElement({
        color,
        name: stop.name,
        showLabel: index === 0 || index === last, // les deux terminus
      });
      return new Marker({ element, anchor: "bottom" })
        .setLngLat([stop.lng, stop.lat])
        .addTo(map);
    });

    return () => markers.forEach((marker) => marker.remove());
  }, [map, network, colors, line, direction]);

  return null;
}