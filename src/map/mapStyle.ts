import type { StyleSpecification } from "maplibre-gl";

const ATTRIBUTION =
  '<a href="https://openfreemap.org" target="_blank" rel="noreferrer">OpenFreeMap</a> ' +
  '<a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">© OpenMapTiles</a> ' +
  'Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>';

export const SOURCE = "openmaptiles";
// Palette Wave-like : tout est pâle, pour que les lignes de bus soient le seul élément coloré
const COLORS = {
  background: "#f3f4f1",
  water: "#cfe1ee",
  roadMinor: "#dcddd6",
  roadMajor: "#c6c8c0",
};

export const mapStyle: StyleSpecification = {
  version: 8,
  name: "rezo-minimal",
  sources: {
    [SOURCE]: {
      type: "vector",
      url: "https://tiles.openfreemap.org/planet",
      attribution: ATTRIBUTION,
    },
  },
  layers: [
    {
      id: "background",
      type: "background",
      paint: { "background-color": COLORS.background },
    },
    {
      id: "water",
      type: "fill",
      source: SOURCE,
      "source-layer": "water",
      paint: { "fill-color": COLORS.water },
    },
    {
      id: "roads-minor",
      type: "line",
      source: SOURCE,
      "source-layer": "transportation",
      minzoom: 12,
      filter: ["match", ["get", "class"], ["minor", "tertiary"], true, false],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": COLORS.roadMinor,
// dans roads-minor
"line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 11, 0.6, 15, 1.8, 18, 9],      },
    },
    {
      id: "roads-major",
      type: "line",
      source: SOURCE,
      "source-layer": "transportation",
      minzoom: 8,
      filter: [
        "match",
        ["get", "class"],
        ["motorway", "trunk", "primary", "secondary"],
        true,
        false,
      ],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": COLORS.roadMajor,
// dans roads-major
"line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 8, 0.8, 12, 2, 15, 4, 18, 14],      },
    },
  ],
};