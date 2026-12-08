import { Bus, ChevronRight } from "lucide-react";
import { BUS_STATUS_STYLE } from "@/config/statusStyles";
import type { RouteInfo } from "@/hooks/useRoutes";
import { busCode } from "@/lib/busCode";
import { nextStopEta } from "@/map/eta";
import type { LiveBus } from "@/types/api";

interface BusRowProps {
  bus: LiveBus;
  info: RouteInfo | undefined;
  now: number;
  onSelect: () => void;
}

export function BusRow({ bus, info, now, onSelect }: BusRowProps) {
  const style = BUS_STATUS_STYLE[bus.status];
  const eta = info ? nextStopEta(bus, info, now) : { minutes: null, stopName: null };

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className="flex w-full items-center gap-3 rounded-lg border bg-card p-3 text-left transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-ring"
      >
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-md"
          style={{ backgroundColor: `${style.color}22` }}
        >
          <Bus className="size-5" style={{ color: style.color }} />
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-sm font-medium">
            Bus {busCode(bus.bus_key)}
            <span
              className="rounded-full px-1.5 py-0.5 text-[11px] font-semibold"
              style={{ color: style.color, backgroundColor: `${style.color}1f` }}
            >
              {style.label}
            </span>
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {eta.stopName ? `Prochain arrêt : ${eta.stopName}` : "Terminus atteint"}
          </span>
        </span>

        <span className="shrink-0 text-right">
          <span className="block text-sm font-semibold tabular-nums">
            {eta.minutes === null ? "–" : `${eta.minutes} min`}
          </span>
          <ChevronRight className="ml-auto size-4 text-muted-foreground" aria-hidden />
        </span>
      </button>
    </li>
  );
}