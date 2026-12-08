import { Marker } from "maplibre-gl";
import { useEffect, useRef } from "react";
import { LIVE_POLL_MS, useLiveBuses } from "@/hooks/useLiveBuses";
import { useRoutes, type RouteInfo } from "@/hooks/useRoutes";
import { env } from "@/lib/env";
import { createBusElement, type BusElement } from "@/map/busIcon";
import { nextStopEta } from "@/map/eta";
import { useMap } from "@/map/MapContext";
import { lineKey } from "@/map/networkGeoJson";
import { pointAt } from "@/map/routeMath";
import { useMapSelection } from "@/map/useMapSelection";
import type { LiveBus } from "@/types/api";

/** Au-delà de ce recul (en fraction du tracé, ~240 m sur 12 km), on considère que le bus a vraiment reculé : on le replace. */
const BACKWARD_SNAP_FRACTION = 0.02;

interface BusAnimation {
  marker: Marker;
  view: BusElement;
  info: RouteInfo;
  bus: LiveBus;
  from: number;
  to: number;
  current: number;
  start: number;
  duration: number;
}

export function BusMarkers() {
  const map = useMap();
  const { data } = useLiveBuses();
  const routes = useRoutes();
  const { line, busKey, openBus } = useMapSelection();

  const animations = useRef(new Map<string, BusAnimation>());
  // Dernières valeurs lues par la boucle d'animation, sans la relancer à chaque rendu
  const latest = useRef({ line, busKey, openBus });
  useEffect(() => {
    latest.current = { line, busKey, openBus };
  });

  // 1. Synchronise les markers avec les données reçues (toutes les 10 s)
  useEffect(() => {
    const now = performance.now();
    const seen = new Set<string>();

    for (const bus of data ?? []) {
      if (!env.includeSim && bus.is_sim) continue;
      const info = routes.get(lineKey(bus.line_number, bus.direction));
      if (!info) continue;

      const id = bus.bus_key;
      seen.add(id);
      const existing = animations.current.get(id);

      if (!existing) {
        const view = createBusElement(() => {
          const current = animations.current.get(id);
          if (current) {
            latest.current.openBus(current.bus.line_number, current.bus.direction, current.bus.bus_key);
          }
        });
        const marker = new Marker({ element: view.element, anchor: "bottom" })
          .setLngLat(pointAt(info.route, bus.frac))
          .addTo(map);

        animations.current.set(id, {
          marker,
          view,
          info,
          bus,
          from: bus.frac,
          to: bus.frac,
          current: bus.frac,
          start: now,
          duration: LIVE_POLL_MS,
        });
        continue;
      }

      // Un bus n'avance que vers l'avant : le bruit GPS ne le fait pas reculer
      const snapBack = existing.current - bus.frac > BACKWARD_SNAP_FRACTION;
      existing.to = snapBack ? bus.frac : Math.max(bus.frac, existing.current);
      existing.from = snapBack ? bus.frac : existing.current;
      existing.start = now;
      existing.duration = LIVE_POLL_MS;
      existing.bus = bus;
      existing.info = info;
    }

    // Bus qui ont cessé d'émettre : on les retire
    for (const [id, animation] of animations.current) {
      if (!seen.has(id)) {
        animation.marker.remove();
        animations.current.delete(id);
      }
    }
  }, [map, data, routes]);

  // 2. Boucle d'animation : position fluide, ETA et état visuel de chaque bus
  useEffect(() => {
    let frame = 0;

    const tick = (time: number) => {
      const now = Date.now();
      const { line: selectedLine, busKey: selectedBus } = latest.current;

      for (const a of animations.current.values()) {
        const progress =
          a.duration > 0 ? Math.min(Math.max((time - a.start) / a.duration, 0), 1) : 1;
        a.current = a.from + (a.to - a.from) * progress;
        a.marker.setLngLat(pointAt(a.info.route, a.current));

        const eta = nextStopEta(a.bus, a.info, now);
        a.view.update({
          status: a.bus.status,
          idText: `${a.bus.line_number} · ${a.bus.bus_key.slice(0, 4).toUpperCase()}`,
          etaText: eta.minutes === null ? "Terminus" : `${eta.minutes} min`,
          title: eta.stopName ? `Prochain arrêt : ${eta.stopName}` : "Terminus",
          dimmed: selectedLine !== null && a.bus.line_number !== selectedLine,
          selected: a.bus.bus_key === selectedBus,
        });
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  // 3. Nettoyage à la sortie de la page
  useEffect(() => {
    const store = animations.current;
    return () => {
      for (const animation of store.values()) {
        try {
          animation.marker.remove();
        } catch {
          // carte déjà détruite
        }
      }
      store.clear();
    };
  }, []);

  return null;
}