import { useMemo } from "react";
import { useNetwork } from "@/hooks/useNetwork";
import { lineKey } from "@/map/networkGeoJson";
import { buildRoute, type Route } from "@/map/routeMath";
import type { NetworkStop } from "@/types/api";

export interface RouteInfo {
  route: Route;
  lengthM: number;
  stops: NetworkStop[];
}

/** Un tracé par ligne et par sens, indexé par "L18-0". */
export function useRoutes(): Map<string, RouteInfo> {
  const { data } = useNetwork();

  return useMemo(() => {
    const routes = new Map<string, RouteInfo>();
    for (const line of data ?? []) {
      for (const dir of line.directions) {
        if (dir.geometry.coordinates.length < 2) continue;
        routes.set(lineKey(line.line_number, dir.direction), {
          route: buildRoute(dir.geometry.coordinates),
          lengthM: dir.length_m,
          stops: dir.stops,
        });
      }
    }
    return routes;
  }, [data]);
}