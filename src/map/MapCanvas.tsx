import { Map as MapLibreMap, NavigationControl, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { MapContext } from "@/map/MapContext";
import { SOURCE, mapStyle } from "@/map/mapStyle";
//import "@/map/map.css";

// MapLibre v6 + Vite : indique au navigateur où trouver le worker (une seule fois, au chargement du module)
setWorkerUrl(workerUrl);

// Vue de repli avant l'ajustement sur le réseau : centre de Lomé [lng, lat]
const LOME_CENTER: [number, number] = [1.22, 6.17];

interface MapCanvasProps {
  className?: string;
  children?: ReactNode;
}

export function MapCanvas({ className, children }: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const log = (message: string) => setLogs((prev) => [...prev.slice(-7), message]);

    log(`conteneur : ${container.clientWidth} x ${container.clientHeight} px`);
    log(`WebGL2 : ${document.createElement("canvas").getContext("webgl2") ? "oui" : "NON"}`);

    let instance: MapLibreMap;
    try {
      instance = new MapLibreMap({
        container,
        style: mapStyle,
        center: LOME_CENTER,
        zoom: 11,
        minZoom: 8,
        maxPitch: 70,
        attributionControl: { compact: true },
      });
    } catch (error) {
      log(`ERREUR création : ${(error as Error).message}`);
      console.error("[map] création impossible", error);
      return;
    }

    instance.addControl(
      new NavigationControl({ showCompass: false, visualizePitch: false }),
      "top-left",
    );

        if (import.meta.env.DEV) {
      (window as unknown as { __map?: MapLibreMap }).__map = instance;
    }

    let disposed = false;

    instance.on("error", (event) => {
      const message = (event.error as Error | undefined)?.message ?? "erreur inconnue";
      log(`ERREUR carte : ${message}`);
      console.error("[map]", event.error);
    });
    instance.on("sourcedata", (event) => {
      if (event.sourceId === SOURCE && event.isSourceLoaded) log("tuiles : source chargée");
    });
    instance.on("idle", () => log("carte : rendu terminé (idle)"));
    instance.once("style.load", () => {
      log("style chargé");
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

  return (
    <div className={cn("absolute inset-0 overflow-hidden bg-neutral-200", className)}>
      <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />
      {import.meta.env.DEV && (
        <pre className="pointer-events-none absolute right-2 top-2 z-20 max-w-[60%] whitespace-pre-wrap rounded-md bg-black/80 p-2 text-[11px] leading-tight text-green-300">
          {logs.join("\n") || "aucun log"}
        </pre>
      )}

      {map && <MapContext.Provider value={map}>{children}</MapContext.Provider>}
    </div>
  );
}