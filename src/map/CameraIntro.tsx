import type { LngLatLike, Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useRef } from "react";
import { useNetwork } from "@/hooks/useNetwork";
import { CAMERA } from "@/map/camera";
import { coordinatesBounds, networkBounds } from "@/map/geo";
import { useMap } from "@/map/MapContext";
import { useMapSelection } from "@/map/useMapSelection";
import type { Direction, NetworkLine } from "@/types/api";

interface Target {
  center: LngLatLike;
  zoom: number;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/** Cadrage final : la ligne sélectionnée si elle existe, sinon le réseau entier, rapproché sur Lomé. */
function computeTarget(
  map: MapLibreMap,
  network: NetworkLine[],
  line: string | null,
  direction: Direction | null,
): Target | null {
  const geometry =
    line !== null && direction !== null
      ? network.find((l) => l.line_number === line)?.directions.find((d) => d.direction === direction)
          ?.geometry
      : undefined;

  const bounds = geometry ? coordinatesBounds(geometry.coordinates) : networkBounds(network);
  if (!bounds) return null;

   const camera = map.cameraForBounds(bounds, { padding: CAMERA.padding, maxZoom: CAMERA.maxZoom });
  const { center, zoom } = camera ?? {};
  if (center === undefined || zoom === undefined) return null;

  const closeness = geometry ? 0 : CAMERA.networkCloseness;
  return { center, zoom: Math.min(zoom + closeness, CAMERA.maxZoom) };
}

/** Animation d'entrée : vue lointaine, puis descente inclinée vers Lomé. Une seule fois. */
export function CameraIntro() {
  const map = useMap();
  const { data, isError } = useNetwork();
  const { line, direction } = useMapSelection();
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    if (!data && !isError) return; // on attend le réseau pour savoir où atterrir
    done.current = true;

    const target: Target = (data ? computeTarget(map, data, line, direction) : null) ?? {
      center: CAMERA.fallbackCenter,
      zoom: CAMERA.fallbackZoom,
    };
    const end = { ...target, pitch: CAMERA.pitch, bearing: CAMERA.bearing };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      map.jumpTo(end);
      return;
    }

    map.jumpTo({ center: target.center, zoom: CAMERA.introStartZoom, pitch: 0, bearing: 0 });
    map.easeTo({ ...end, duration: CAMERA.introDurationMs, easing: easeOutCubic });
  }, [map, data, isError, line, direction]);

  return null;
}