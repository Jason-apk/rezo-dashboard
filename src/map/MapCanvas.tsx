import {
  GPUInitializationError,
  Map as MapLibreMap,
  NavigationControl,
  setWorkerUrl,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import "@/map/map.css";
import { CAMERA } from "@/map/camera";
import { MapContext } from "@/map/MapContext";
import { SOURCE, mapStyle } from "@/map/mapStyle";

// MapLibre v6 + Vite : emplacement du worker (une seule fois, au chargement du module)
setWorkerUrl(workerUrl);

interface MapCanvasProps {
  className?: string;
  /** Appelé quand la carte est prête (instance) ou détruite (null). */
  onMapChange?: (map: MapLibreMap | null) => void;
  /** Couches et overlays : rendus seulement quand le style est chargé. */
  children?: ReactNode;
}

export function MapCanvas({ className, onMapChange, children }: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const [baseMapError, setBaseMapError] = useState(false);
  const [fatalError, setFatalError] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let instance: MapLibreMap;
    try {
      instance = new MapLibreMap({
        container,
        style: mapStyle,
        center: CAMERA.fallbackCenter,
        zoom: CAMERA.introStartZoom,
        minZoom: 5,
        maxPitch: 75,
        attributionControl: { compact: true },
      });
    } catch (error) {
      console.error("[map] création impossible", error);
      setFatalError(
        error instanceof GPUInitializationError
          ? "Votre navigateur ne supporte pas WebGL2, nécessaire pour afficher la carte. Activez l'accélération matérielle ou essayez un autre navigateur."
          : "La carte n'a pas pu démarrer.",
      );
      return;
    }

    instance.addControl(
      new NavigationControl({ showCompass: true, visualizePitch: true }),
      "top-left",
    );

    if (import.meta.env.DEV) {
      (window as unknown as { __map?: MapLibreMap }).__map = instance;
    }

    instance.on("error", (event) => {
      console.error("[map]", event.error);
      const sourceId = (event as unknown as { sourceId?: string }).sourceId;
      if (sourceId === SOURCE) setBaseMapError(true);
    });
    instance.on("sourcedata", (event) => {
      if (event.sourceId === SOURCE && event.isSourceLoaded) setBaseMapError(false);
    });

    let disposed = false;
    instance.once("style.load", () => {
      if (!disposed) setMap(instance);
    });

    const observer = new ResizeObserver(() => instance.resize());
    observer.observe(container);

    return () => {
      disposed = true;
      observer.disconnect();
      setMap(null);
      instance.remove();
    };
  }, []);

  useEffect(() => {
    onMapChange?.(map);
  }, [map, onMapChange]);

  return (
    <div className={cn("absolute inset-0 overflow-hidden bg-neutral-200", className)}>
      {/* Style inline volontaire : le CSS de MapLibre impose position: relative à ce conteneur */}
      <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />

      {fatalError && (
        <div
          role="alert"
          className="absolute inset-0 z-20 flex items-center justify-center bg-background p-6 text-center"
        >
          <p className="max-w-sm text-sm text-muted-foreground">{fatalError}</p>
        </div>
      )}

      {baseMapError && !fatalError && (
        <div className="pointer-events-none absolute inset-x-0 bottom-12 z-10 flex justify-center">
          <p className="rounded-md bg-background/90 px-3 py-1.5 text-xs text-muted-foreground shadow">
            Fond de carte indisponible (réseau ?)
          </p>
        </div>
      )}

      {map && <MapContext.Provider value={map}>{children}</MapContext.Provider>}
    </div>
  );
}