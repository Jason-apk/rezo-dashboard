import { ChevronLeft, WifiOff, X } from "lucide-react";
import { useEffect, useRef, type Ref } from "react";
import { BUS_STATUS_STYLE, STOP_STATUS_STYLE } from "@/config/statusStyles";
import { useNow } from "@/hooks/useNow";
import { useStopEtas } from "@/hooks/useStopEtas";
import { busCode } from "@/lib/busCode";
import { formatArrival, formatDistance } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useMapSelection } from "@/map/useMapSelection";
import type { Direction, StopEta } from "@/types/api";

interface BusEtaViewProps {
  lineNumber: string;
  direction: Direction;
  busKey: string;
  color: string;
  onFocusStop: (lng: number, lat: number) => void;
  /** Coordonnées des arrêts, indexées par stop_id (pour centrer la carte sur un arrêt) */
  stopCoords: Map<string, { lng: number; lat: number }>;
}

function minutesText(minutes: number | null): string {
  if (minutes === null) return "–";
  return minutes === 0 ? "< 1 min" : `${minutes} min`;
}

interface SummaryTileProps {
  label: string;
  stop: StopEta | null | undefined;
}

function SummaryTile({ label, stop }: SummaryTileProps) {
  const color = stop ? STOP_STATUS_STYLE[stop.status].color : "#94a3b8";
  return (
    <div className="min-w-0 rounded-lg border p-3">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums" style={{ color }}>
        {stop ? minutesText(stop.minutes) : "–"}
      </p>
      <p className="truncate text-xs text-muted-foreground">{stop ? stop.name : "Aucun arrêt"}</p>
    </div>
  );
}

interface StopItemProps {
  stop: StopEta;
  isNext: boolean;
  isFirst: boolean;
  isLast: boolean;
  /** Instant du dernier relevé serveur : sert à calculer l'heure d'arrivée sans qu'elle bouge à chaque rendu */
  baseTime: number;
  onFocus: () => void;
  itemRef?: Ref<HTMLLIElement>;
}

function StopItem({ stop, isNext, isFirst, isLast, baseTime, onFocus, itemRef }: StopItemProps) {
  const style = STOP_STATUS_STYLE[stop.status];

  return (
    <li ref={itemRef} className="relative">
      {/* Frise : segment qui relie l'arrêt au suivant */}
      <span
        aria-hidden
        className="absolute left-[8px] w-0.5"
        style={{
          backgroundColor: style.color,
          opacity: stop.passed ? 0.3 : 0.45,
          top: isFirst ? "50%" : 0,
          bottom: isLast ? "50%" : 0,
        }}
      />
      <span
        aria-hidden
        className="absolute left-[3px] top-1/2 size-3 -translate-y-1/2 rounded-full border-2 bg-background"
        style={{
          borderColor: style.color,
          backgroundColor: stop.passed ? undefined : style.color,
        }}
      />

      <button
        type="button"
        onClick={onFocus}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg py-2.5 pl-8 pr-3 text-left transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-ring",
          isNext && "bg-muted/60 ring-1 ring-border",
          stop.passed && "opacity-55",
        )}
      >
        <span className="min-w-0 flex-1">
          {isNext && (
            <span className="block text-[10px] font-semibold uppercase tracking-wide" style={{ color: style.color }}>
              Prochain arrêt
            </span>
          )}
          <span className={cn("block truncate text-sm", stop.passed && "line-through", isNext && "font-semibold")}>
            {stop.name}
          </span>
          <span className="block text-xs text-muted-foreground">
            {stop.passed
              ? "Déjà passé"
              : stop.distance_m !== null
                ? `à ${formatDistance(stop.distance_m)}`
                : ""}
          </span>
        </span>

        {!stop.passed && (
          <span className="shrink-0 text-right">
            <span
              className="inline-block rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums"
              style={{ color: style.color, backgroundColor: `${style.color}1f` }}
            >
              {minutesText(stop.minutes)}
            </span>
            {stop.minutes !== null && (
              <span className="mt-0.5 block text-[11px] tabular-nums text-muted-foreground">
                {formatArrival(baseTime + stop.minutes * 60_000)}
              </span>
            )}
          </span>
        )}
      </button>
    </li>
  );
}

export function BusEtaView({
  lineNumber,
  direction,
  busKey,
  color,
  onFocusStop,
  stopCoords,
}: BusEtaViewProps) {
  const { clearBus, closeDetail } = useMapSelection();
  const { data, isLoading, isError, error, dataUpdatedAt } = useStopEtas({
    lineNumber,
    direction,
    busKey,
  });
  const now = useNow(5000);

  const containerRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLLIElement | null>(null);
  const scrolledFor = useRef<string | null>(null);

  const stops = data?.stops ?? [];
  const bus = data?.bus ?? null;
  const next = stops.find((s) => !s.passed) ?? null;
  const terminus = stops.length > 0 ? stops[stops.length - 1] : null;
  const nextKey = next ? String(next.sequence) : null;

  // Recentre la liste sur le prochain arrêt : à l'ouverture, puis chaque fois que le bus en passe un
  useEffect(() => {
    if (!nextKey || scrolledFor.current === nextKey) return;
    const container = containerRef.current;
    const element = nextRef.current;
    if (!container || !element) return;

    scrolledFor.current = nextKey;
    container.scrollTo({
      top: element.offsetTop - container.clientHeight / 2 + element.offsetHeight / 2,
      behavior: "smooth",
    });
  }, [nextKey]);

  const busStyle = bus ? BUS_STATUS_STYLE[bus.status] : null;
  const secondsSinceSignal = bus
    ? Math.max(Math.round((now - Date.parse(bus.last_ping_at)) / 1000), 0)
    : 0;

  return (
    <>
      <header className="flex items-center gap-3 border-b p-[21px]">
        <button
          type="button"
          onClick={clearBus}
          aria-label="Retour au détail de la ligne"
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ChevronLeft className="size-5" />
        </button>

        <span
          className="flex h-8 min-w-12 shrink-0 items-center justify-center rounded-md px-2 text-sm font-semibold text-white"
          style={{ backgroundColor: color }}
        >
          {lineNumber}
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            Bus {busCode(busKey)}
            {busStyle && (
              <span
                className="rounded-full px-1.5 py-0.5 text-[11px] font-semibold"
                style={{ color: busStyle.color, backgroundColor: `${busStyle.color}1f` }}
              >
                {busStyle.label}
              </span>
            )}
          </h2>
          {bus && (
            <p className="truncate text-xs text-muted-foreground">
              {bus.stalled
                ? "À l'arrêt"
                : bus.speed_kmh !== null
                  ? `${Math.round(bus.speed_kmh)} km/h`
                  : "Vitesse inconnue"}
              {" · "}signal il y a {secondsSinceSignal} s
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={closeDetail}
          aria-label="Fermer le détail"
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </header>

      {isLoading ? (
        <div className="space-y-3 p-[21px]">
          <div className="grid grid-cols-2 gap-2">
            <div className="h-20 animate-pulse rounded-lg bg-muted" />
            <div className="h-20 animate-pulse rounded-lg bg-muted" />
          </div>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : isError && !data ? (
        <p role="alert" className="p-[21px] text-sm text-red-600">
          {(error as Error).message}
        </p>
      ) : !bus ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-[21px] text-center">
          <WifiOff className="size-8 text-muted-foreground/60" />
          <div>
            <p className="text-sm font-medium">Signal perdu</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Ce bus n'émet plus sa position depuis plus de 2 minutes.
            </p>
          </div>
          <button
            type="button"
            onClick={clearBus}
            className="rounded-md border px-3 py-1.5 text-sm transition-colors hover:bg-muted"
          >
            Retour à la ligne
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 p-[21px] pb-3">
            <SummaryTile label="Prochain arrêt" stop={next} />
            <SummaryTile label="Terminus" stop={terminus} />
          </div>

          {/* Liste défilante : flou en haut et en bas, comme un sélecteur à molette */}
          <div className="relative min-h-0 flex-1">
            <div
              ref={containerRef}
              className="absolute inset-0 overflow-auto px-[21px]"
              style={{ scrollbarWidth: "thin" }}
            >
              <ol className="py-[120px]">
                {stops.map((stop, index) => (
                  <StopItem
                    key={stop.stop_id}
                    stop={stop}
                    isNext={next?.sequence === stop.sequence}
                    isFirst={index === 0}
                    isLast={index === stops.length - 1}
                    baseTime={dataUpdatedAt}
                    itemRef={next?.sequence === stop.sequence ? nextRef : undefined}
                    onFocus={() => {
                      const coords = stopCoords.get(stop.stop_id);
                      if (coords) onFocusStop(coords.lng, coords.lat);
                    }}
                  />
                ))}
              </ol>
            </div>
            <div aria-hidden className="rezo-edge rezo-edge--top" />
            <div aria-hidden className="rezo-edge rezo-edge--bottom" />
          </div>
        </>
      )}
    </>
  );
}