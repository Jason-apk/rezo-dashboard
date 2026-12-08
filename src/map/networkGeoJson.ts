import type { Direction, LineStringGeometry, NetworkLine } from "@/types/api";

// `type` (et non `interface`) : requis pour que l'objet soit compatible avec les types GeoJSON
export type NetworkFeatureProps = {
  key: string;
  line_number: string;
  direction: Direction;
  color: string;
};

export type NetworkFeature = {
  type: "Feature";
  properties: NetworkFeatureProps;
  geometry: LineStringGeometry;
};

export type NetworkCollection = {
  type: "FeatureCollection";
  features: NetworkFeature[];
};

export function lineKey(lineNumber: string, direction: Direction): string {
  return `${lineNumber}-${direction}`;
}

/** Un feature par ligne ET par sens. */
export function buildNetworkGeoJson(
  network: NetworkLine[],
  colors: Map<string, string>,
): NetworkCollection {
  return {
    type: "FeatureCollection",
    features: network.flatMap((line) =>
      line.directions.map(
        (dir): NetworkFeature => ({
          type: "Feature",
          properties: {
            key: lineKey(line.line_number, dir.direction),
            line_number: line.line_number,
            direction: dir.direction,
            color: colors.get(line.line_number) ?? "#4f46e5",
          },
          geometry: dir.geometry,
        }),
      ),
    ),
  };
}