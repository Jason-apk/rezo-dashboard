import type { StyleSpecification } from "maplibre-gl";

const ATTRIBUTION =
  '<a href="https://openfreemap.org" target="_blank" rel="noreferrer">OpenFreeMap</a> ' +
  '<a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">© OpenMapTiles</a> ' +
  'Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>';

export const SOURCE = "openmaptiles";

// Fond volontairement très pâle : les lignes de bus doivent être le seul élément marqué
const COLORS = {
  background: "#f3f4f1",
  water: "#d4e3ee",
  roadMinor: "#e6e7e2",
  roadMajor: "#d9dbd5",
  building: "#e1e3dd",
};

export const mapStyle: StyleSpecification = {
  version: 8,
  name: "rezo-minimal-3d",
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
      minzoom: 11,
      filter: ["match", ["get", "class"], ["minor", "tertiary"], true, false],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": COLORS.roadMinor,
        "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 11, 0.5, 15, 1.4, 18, 8],
      },
    },
    {
      id: "roads-major",
      type: "line",
      source: SOURCE,
      "source-layer": "transportation",
      minzoom: 8,
      filter: ["match", ["get", "class"], ["motorway", "trunk", "primary", "secondary"], true, false],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": COLORS.roadMajor,
        "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 8, 0.6, 12, 1.6, 15, 3.4, 18, 13],
      },
    },
    {
      id: "buildings-3d",
      type: "fill-extrusion",
      source: SOURCE,
      "source-layer": "building",
      minzoom: 13,
      paint: {
        "fill-extrusion-color": COLORS.building,
        "fill-extrusion-height": ["coalesce", ["get", "render_height"], 5],
        "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
        "fill-extrusion-opacity": 0.85,
      },
    },
  ],
};