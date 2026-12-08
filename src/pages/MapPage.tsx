import { FitToNetwork } from "@/map/FitToNetwork";
import { MapCanvas } from "@/map/MapCanvas";
import { NetworkLayers } from "@/map/NetworkLayers";
import { StopMarkers } from "@/map/StopMarkers";

export default function MapPage() {
  return (
    <MapCanvas>
      <FitToNetwork />
      <NetworkLayers />
      <StopMarkers />
    </MapCanvas>
  );
}