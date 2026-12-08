import type { Map as MapLibreMap } from "maplibre-gl";
import { useCallback, useState } from "react";
import { LineDetailPanel } from "@/components/map/LineDetailPanel";
import { BusMarkers } from "@/map/BusMarkers";
import { CameraIntro } from "@/map/CameraIntro";
import { MapCanvas } from "@/map/MapCanvas";
import { MapExpandButton } from "@/map/MapExpandButton";
import { MapStatus } from "@/map/MapStatus";
import { NetworkLayers } from "@/map/NetworkLayers";
import { StopMarkers } from "@/map/StopMarkers";
import { useMapSelection } from "@/map/useMapSelection";

export default function MapPage() {
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const { detailOpen } = useMapSelection();

  const focusStop = useCallback(
    (lng: number, lat: number) => {
      map?.flyTo({ center: [lng, lat], zoom: Math.max(map.getZoom(), 15.5), duration: 900 });
    },
    [map],
  );

  return (
    <div className="absolute inset-0 flex">
      {/* La carte occupe la place restante : elle se rétracte quand le panneau s'ouvre */}
      <div className="relative min-w-0 flex-1">
        <MapCanvas onMapChange={setMap}>
          <CameraIntro />
          <NetworkLayers />
          <StopMarkers />
          <BusMarkers />
          <MapExpandButton />
        </MapCanvas>
        <MapStatus />
      </div>

      {detailOpen && <LineDetailPanel onFocusStop={focusStop} />}
    </div>
  );
}