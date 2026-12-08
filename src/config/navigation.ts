import { LayoutDashboard, Map as MapIcon, type LucideIcon } from "lucide-react";

export interface NavChild {
  title: string;
  to: string;
}

export interface NavItem {
  title: string;
  icon: LucideIcon;
  /** Route directe. Absente si l'item est un groupe avec `children`. */
  to?: string;
  /** Sous-routes : l'item devient un dropdown. */
  children?: NavChild[];
}

export const NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", icon: LayoutDashboard, to: "/" },
  { title: "Carte", icon: MapIcon, to: "/map" },
  // Exemple pour plus tard :
  // { title: "Lignes", icon: Route, children: [
  //   { title: "Liste", to: "/lines" },
  //   { title: "Arrêts", to: "/lines/stops" },
  // ]},
];

export function isRouteActive(pathname: string, to: string): boolean {
  return to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);
}

export function getPageTitle(pathname: string): string {
  for (const item of NAV_ITEMS) {
    if (item.to && isRouteActive(pathname, item.to)) return item.title;
    const child = item.children?.find((c) => isRouteActive(pathname, c.to));
    if (child) return child.title;
  }
  return "REZO";
}