import { List, X } from "lucide-react";
import { useState } from "react";
import { BusRow } from "@/components/map/BusRow";
import { StopsOverlay } from "@/components/map/StopsOverlay";
import { useLineBuses } from "@/hooks/useLineBuses";
import { useLineColors } from "@/hooks/useLineColors";
import { useNow } from "@/hooks/useNow";
import { useRoutes } from "@/hooks/useRoutes";
import { cn } from "@/lib/utils";
import { lineKey } from "@/map/networkGeoJson";
import { useMapSelection } from "@/map/useMapSelection";
import type { Direction, NetworkLine } from "@/types/api";

interface LineOverviewProps {
  line: NetworkLine;
  direction: Direction;
  onFocusStop: (lng: number, lat: number) => void;
  onClose: () => void;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
      {children}
    </h3>
  );
}

export function LineOverview({ line, direction, onFocusStop, onClose }: LineOverviewProps) {
  const { select, selectBus } = useMapSelection();
  const colors = useLineColors();
  const buses = useLineBuses(line.line_number);
  const routes = useRoutes();
  const now = useNow(5000);
  const [stopsOpen, setStopsOpen] = useState(false);

  const color = colors.get(line.line_number) ?? "#4f46e5";
  const current = line.directions.find((d) => d.direction === direction);
  const stops = current?.stops ?? [];
  const origin = stops[0]?.name ?? null;
  const terminus = stops[stops.length - 1]?.name ?? null;
  const info = routes.get(lineKey(line.line_number, direction));
  const directionBuses = buses.byDirection[direction];
  const connected = buses.total > 0;

  return (
    <>
      <header className="flex items-start gap-3 border-b p-[21px]">
        <span
          className="flex h-10 min-w-14 shrink-0 items-center justify-center rounded-lg px-2.5 text-base font-semibold text-white"
          style={{ backgroundColor: color }}
        >
          {line.line_number}
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold">{line.line_name}</h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              className={cn(
                "size-2 rounded-full",
                connected ? "bg-emerald-500" : "bg-muted-foreground/40",
              )}
            />
            {connected
              ? `Ligne connectée · ${buses.total} bus`
              : "Hors ligne · aucun bus connecté"}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer le détail de la ligne"
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </header>

      <div className="flex-1 space-y-[21px] overflow-auto p-[21px]">
        <section className="space-y-2">
          <SectionTitle>Sens</SectionTitle>
          <div role="tablist" className="grid grid-cols-2 gap-2">
            {line.directions.map((d) => {
              const active = d.direction === direction;
              const end = d.stops[d.stops.length - 1];
              return (
                <button
                  key={d.direction}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => select(line.line_number, d.direction)}
                  className={cn(
                    "rounded-lg border-2 p-2.5 text-left transition-colors",
                    active ? "bg-muted/50" : "border-transparent bg-muted/30 hover:bg-muted/60",
                  )}
                  style={active ? { borderColor: color } : undefined}
                >
                  <span className="block text-[11px] text-muted-foreground">Sens {d.direction}</span>
                  <span className="block truncate text-sm font-medium">→ {end?.name ?? "–"}</span>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {buses.byDirection[d.direction].length} bus
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <SectionTitle>
              Arrêts <span className="tabular-nums">· {stops.length}</span>
            </SectionTitle>
            <button
              type="button"
              onClick={() => setStopsOpen(true)}
              aria-label="Voir la liste complète des arrêts"
              title="Voir tous les arrêts"
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <List className="size-4" />
            </button>
          </div>

          {stops.length > 0 && (
            <div className="rounded-lg border p-3 text-sm">
              <p className="flex items-center gap-2.5">
                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                <span className="truncate">{origin}</span>
              </p>
              <span
                aria-hidden
                className="my-0.5 ml-[4px] block h-3 w-0.5 opacity-40"
                style={{ backgroundColor: color }}
              />
              <p className="flex items-center gap-2.5">
                <span
                  className="size-2.5 shrink-0 rounded-full border-2 bg-background"
                  style={{ borderColor: color }}
                />
                <span className="truncate font-medium">{terminus}</span>
              </p>
            </div>
          )}
        </section>

        <section className="space-y-2">
          <SectionTitle>
            Bus connectés <span className="tabular-nums">· {directionBuses.length}</span>
          </SectionTitle>

          {directionBuses.length === 0 ? (
            <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
              Aucun bus connecté sur ce sens pour l'instant.
            </p>
          ) : (
            <ul className="space-y-2">
              {directionBuses.map((bus) => (
                <BusRow
                  key={bus.bus_key}
                  bus={bus}
                  info={info}
                  now={now}
                  onSelect={() => selectBus(bus.bus_key)}
                />
              ))}
            </ul>
          )}
        </section>
      </div>

      {stopsOpen && (
        <StopsOverlay
          lineNumber={line.line_number}
          color={color}
          destination={terminus}
          stops={stops}
          onFocusStop={onFocusStop}
          onClose={() => setStopsOpen(false)}
        />
      )}
    </>
  );
}