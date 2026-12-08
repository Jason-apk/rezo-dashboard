const numberFormat = new Intl.NumberFormat("fr-FR");

export function formatNumber(n: number | null | undefined): string {
  return n === null || n === undefined ? "–" : numberFormat.format(n);
}

const clockFormat = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  timeZone: "Africa/Lome",
});

export function formatClock(timestamp: number | Date): string {
  return clockFormat.format(timestamp);
}

const hourFormat = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  hourCycle: "h23",
  timeZone: "Africa/Lome",
});

/** Même format que la fonction SQL : "09h", "14h"... */
export function currentHourLabel(now: Date = new Date()): string {
  const hour = hourFormat.formatToParts(now).find((p) => p.type === "hour")?.value ?? "00";
  return `${hour}h`;
}

const arrivalFormat = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Africa/Lome",
});

/** "14h32", comme dans l'app mobile. */
export function formatArrival(timestamp: number): string {
  return arrivalFormat.format(timestamp).replace(":", "h");
}

/** "340 m" ou "1,2 km". */
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.max(Math.round(meters / 10) * 10, 10)} m`;
  return `${(meters / 1000).toFixed(1).replace(".", ",")} km`;
}