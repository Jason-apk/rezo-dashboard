/**
 * Tracé prêt pour l'animation. Les distances sont en degrés planaires, comme PostGIS
 * (ST_LineLocatePoint) : la `frac` du serveur correspond donc exactement ici.
 */
export interface Route {
  coords: [number, number][];
  cumulative: number[];
  total: number;
}

export function buildRoute(coords: [number, number][]): Route {
  const cumulative = [0];
  for (let i = 1; i < coords.length; i++) {
    const dx = coords[i][0] - coords[i - 1][0];
    const dy = coords[i][1] - coords[i - 1][1];
    cumulative.push(cumulative[i - 1] + Math.hypot(dx, dy));
  }
  return { coords, cumulative, total: cumulative[cumulative.length - 1] };
}

/** Position [lng, lat] à une fraction (0 à 1) du tracé, par recherche dichotomique. */
export function pointAt(route: Route, fraction: number): [number, number] {
  const { coords, cumulative, total } = route;
  const target = Math.min(Math.max(fraction, 0), 1) * total;

  let lo = 0;
  let hi = cumulative.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cumulative[mid] <= target) lo = mid;
    else hi = mid;
  }

  const span = cumulative[hi] - cumulative[lo];
  const t = span === 0 ? 0 : (target - cumulative[lo]) / span;
  return [
    coords[lo][0] + (coords[hi][0] - coords[lo][0]) * t,
    coords[lo][1] + (coords[hi][1] - coords[lo][1]) * t,
  ];
}