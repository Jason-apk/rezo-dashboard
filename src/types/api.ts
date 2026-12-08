export type Direction = 0 | 1;
export type BusStatus = "NORMAL" | "FULL" | "BREAKDOWN";
export type StopStatus = "GREEN" | "ORANGE" | "RED" | "PASSED";

// --- get_live_buses ---
export interface LiveBus {
  bus_key: string;
  line_number: string;
  direction: Direction;
  lat: number;
  lng: number;
  frac: number;
  speed_kmh: number | null;
  contributors: number;
  last_ping_at: string;
  stalled: boolean;
  is_sim: boolean;
  status: BusStatus;
}

// --- get_dashboard_stats ---
export interface DashboardKpis {
  online_users: number;
  sharing_users: number;
  pings_today: number;
  active_buses: number;
  buses_normal: number;
  buses_full: number;
  buses_breakdown: number;
  eta_watchers_live: number;
  eta_users_today: number;
  eta_views_today: number;
}

export interface HourlyPings {
  hour: string;
  pings: number;
}

export interface LineActivity {
  line_number: string;
  direction: Direction;
  buses: number;
  normal: number;
  full: number;
  breakdown: number;
}

export interface DashboardStats {
  generated_at: string;
  kpis: DashboardKpis;
  hourly_pings: HourlyPings[];
  lines: LineActivity[];
}

// --- get_network ---
export interface LineStringGeometry {
  type: "LineString";
  coordinates: [number, number][]; // [lng, lat]
}

export interface NetworkStop {
  stop_id: string;
  name: string;
  sequence: number;
  fraction: number;
  lat: number;
  lng: number;
}

export interface NetworkDirection {
  direction: Direction;
  length_m: number;
  geometry: LineStringGeometry;
  stops: NetworkStop[];
}

export interface NetworkLine {
  line_number: string;
  line_name: string;
  directions: NetworkDirection[];
}

// --- get_stop_etas ---
export interface StopEta {
  stop_id: string;
  name: string;
  sequence: number;
  passed: boolean;
  distance_m: number | null;
  minutes: number | null;
  status: StopStatus;
}

export interface StopEtas {
  bus: LiveBus | null; // null = bus disparu (signal perdu)
  stops: StopEta[];
}