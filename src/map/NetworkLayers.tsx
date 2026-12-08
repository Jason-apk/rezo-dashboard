import type { ExpressionSpecification, Map as MapLibreMap, MapMouseEvent } from "maplibre-gl";
import { useEffect, useMemo, useRef } from "react";
import { IDLE_LINE_COLOR } from "@/config/lineColors";
import { useConnectedLineKeys } from "@/hooks/useConnectedLineKeys";
import { useLineColors } from "@/hooks/useLineColors";
import { useNetwork } from "@/hooks/useNetwork";
import { coordinatesBounds } from "@/map/geo";
import { useMap } from "@/map/MapContext";
import { buildNetworkGeoJson, type NetworkFeatureProps } from "@/map/networkGeoJson";
import { useMapSelection } from "@/map/useMapSelection";

const SOURCE_ID = "network";
const LAYER = {
  casingAll: "network-casing-all",
  base: "network-base",
  casing: "network-selected-casing",
  active: "network-selected",
  hit: "network-hit",
} as const;

interface StyleParams {
  connectedKeys: string[];
  selectedLine: string | null;
  selectedKey: string | null;
}

/** Met à jour l'apparence des couches sans toucher à la géométrie (appelé à chaque polling). */
function applyNetworkStyle(map: MapLibreMap, p: StyleParams) {
  if (!map.getLayer(LAYER.base)) return;

  const isConnected: ExpressionSpecification = ["in", ["get", "key"], ["literal", p.connectedKeys]];

  // Une ligne est sélectionnée : les autres s'estompent (les deux sens de la ligne restent nets)
  const opacity: ExpressionSpecification | number = p.selectedLine
    ? ["case", ["==", ["get", "line_number"], p.selectedLine], 0.95, 0.3]
    : 0.95;

  // Les lignes connectées sont dessinées par-dessus les lignes au repos
  for (const id of [LAYER.casingAll, LAYER.base]) {
    map.setLayoutProperty(id, "line-sort-key", ["case", isConnected, 1, 0]);
    map.setPaintProperty(id, "line-opacity", opacity);
  }

  map.setPaintProperty(LAYER.base, "line-color", [
    "case",
    isConnected,
    ["get", "color"],
    IDLE_LINE_COLOR,
  ]);
  map.setPaintProperty(LAYER.base, "line-width", [
    "interpolate", ["linear"], ["zoom"],
    9, ["case", isConnected, 2.2, 1.6],
    14, ["case", isConnected, 4.5, 3.2],
    18, ["case", isConnected, 9, 6.5],
  ]);
  map.setPaintProperty(LAYER.casingAll, "line-width", [
    "interpolate", ["linear"], ["zoom"],
    9, ["case", isConnected, 4.8, 3.8],
    14, ["case", isConnected, 8, 6.5],
    18, ["case", isConnected, 13, 10.5],
  ]);

  const selectedFilter: ExpressionSpecification = ["==", ["get", "key"], p.selectedKey ?? ""];
  map.setFilter(LAYER.casing, selectedFilter);
  map.setFilter(LAYER.active, selectedFilter);
}

export function NetworkLayers() {
  const map = useMap();
  const { data: network } = useNetwork();
  const colors = useLineColors();
  const connectedKeys = useConnectedLineKeys();
  const { select, openDetail, clear, selectedKey, line: selectedLine, direction } = useMapSelection();

  const collection = useMemo(
    () => (network ? buildNetworkGeoJson(network, colors) : null),
    [network, colors],
  );

  const styleParams = useRef<StyleParams>({ connectedKeys: [], selectedLine: null, selectedKey: null });
  // true quand la sélection vient d'un clic sur la carte : on ne recadre pas la caméra
  const skipFit = useRef(false);
  // Le premier cadrage est géré par <CameraIntro />
  const cameraInitialised = useRef(false);

  // 1. Apparence : à chaque changement de connexion ou de sélection
  useEffect(() => {
    styleParams.current = { connectedKeys, selectedLine, selectedKey };
    applyNetworkStyle(map, styleParams.current);
  }, [map, connectedKeys, selectedLine, selectedKey]);

  // 2. Création de la source et des couches (une seule fois, quand le réseau est chargé)
  useEffect(() => {
    if (!collection) return;

    map.addSource(SOURCE_ID, { type: "geojson", data: collection });

    const layout = { "line-cap": "round", "line-join": "round" } as const;

    // Liseré blanc sous toutes les lignes : elles se détachent des routes du fond de carte
    map.addLayer({
      id: LAYER.casingAll,
      type: "line",
      source: SOURCE_ID,
      layout,
      paint: { "line-color": "#ffffff", "line-width": 4, "line-opacity": 0.95 },
    });

    map.addLayer({
      id: LAYER.base,
      type: "line",
      source: SOURCE_ID,
      layout,
      paint: { "line-color": IDLE_LINE_COLOR, "line-width": 2, "line-opacity": 0.95 },
    });

    map.addLayer({
      id: LAYER.casing,
      type: "line",
      source: SOURCE_ID,
      filter: ["==", ["get", "key"], ""],
      layout,
      paint: {
        "line-color": "#ffffff",
        "line-width": ["interpolate", ["linear"], ["zoom"], 9, 6, 14, 11, 18, 20],
      },
    });

    map.addLayer({
      id: LAYER.active,
      type: "line",
      source: SOURCE_ID,
      filter: ["==", ["get", "key"], ""],
      layout,
      paint: {
        "line-color": ["get", "color"],
        "line-width": ["interpolate", ["linear"], ["zoom"], 9, 3, 14, 6.5, 18, 12],
      },
    });

    // Zone de clic invisible et large : cliquer sur un trait fin devient facile
    map.addLayer({
      id: LAYER.hit,
      type: "line",
      source: SOURCE_ID,
      layout,
      paint: { "line-color": "#000000", "line-opacity": 0, "line-width": 18 },
    });

    applyNetworkStyle(map, styleParams.current);

    return () => {
      try {
        for (const id of [LAYER.hit, LAYER.active, LAYER.casing, LAYER.base, LAYER.casingAll]) {
          if (map.getLayer(id)) map.removeLayer(id);
        }
        if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID);
      } catch {
        // la carte a déjà été détruite (changement de page) : rien à nettoyer
      }
    };
  }, [map, collection]);

  // 3. Interactions : clic = sélection, double-clic = détail, vide / Échap = désélection
  useEffect(() => {
    map.doubleClickZoom.disable();

    const pickLine = (event: MapMouseEvent): NetworkFeatureProps | undefined => {
      if (!map.getLayer(LAYER.hit)) return undefined;
      const feature = map.queryRenderedFeatures(event.point, { layers: [LAYER.hit] })[0];
      return feature?.properties as NetworkFeatureProps | undefined;
    };

    const onClick = (event: MapMouseEvent) => {
      const props = pickLine(event);
      if (!props) {
        clear();
        return;
      }
      if (props.key !== selectedKey) skipFit.current = true;
      select(props.line_number, props.direction);
    };

    const onDblClick = (event: MapMouseEvent) => {
      const props = pickLine(event);
      if (!props) return;
      if (props.key !== selectedKey) skipFit.current = true;
      openDetail(props.line_number, props.direction);
    };

    const onMove = (event: MapMouseEvent) => {
      map.getCanvas().style.cursor = pickLine(event) ? "pointer" : "";
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") clear();
    };

    map.on("click", onClick);
    map.on("dblclick", onDblClick);
    map.on("mousemove", onMove);
    window.addEventListener("keydown", onKey);

    return () => {
      map.off("click", onClick);
      map.off("dblclick", onDblClick);
      map.off("mousemove", onMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [map, selectedKey, select, openDetail, clear]);

  // 4. Caméra : quand la sélection change depuis l'extérieur (retour arrière du navigateur...)
  useEffect(() => {
    if (!network) return;

    if (!cameraInitialised.current) {
      cameraInitialised.current = true; // premier passage : <CameraIntro /> s'en charge
      return;
    }

    if (!selectedLine || direction === null) return;

    if (skipFit.current) {
      skipFit.current = false;
      return;
    }

    const geometry = network
      .find((l) => l.line_number === selectedLine)
      ?.directions.find((d) => d.direction === direction)?.geometry;
    const bounds = geometry ? coordinatesBounds(geometry.coordinates) : null;
    if (!bounds) return;

    map.fitBounds(bounds, { padding: 72, maxZoom: 15, duration: 700 });
  }, [map, network, selectedLine, direction]);

  return null;
}