import { Bus, Route } from "lucide-react";
import { Link } from "react-router";
import { Panel } from "@/components/dashboard/Panel";
import { BUS_STATUS_STYLE } from "@/config/statusStyles";
import { useActiveLines, type ActiveLineRow } from "@/hooks/useActiveLines";
import { formatNumber } from "@/lib/format";
import type { BusStatus } from "@/types/api";

const LEGEND_ORDER: BusStatus[] = ["NORMAL", "FULL", "BREAKDOWN"];

function mapLink(row: ActiveLineRow, busKey: string): string {
  const params = new URLSearchParams({
    line: row.lineNumber,
    direction: String(row.direction),
    bus: busKey,
    detail: "1",

  });
  return `/map?${params}`;
}

function lineLink(row: ActiveLineRow): string {
  const params = new URLSearchParams({
    line: row.lineNumber,
    direction: String(row.direction),
    detail: "1",
  });
  return `/map?${params}`;
}

function Legend() {
  return (
    <ul className="hidden items-center gap-3 text-xs text-muted-foreground sm:flex">
      {LEGEND_ORDER.map((status) => (
        <li key={status} className="flex items-center gap-1.5">
          <Bus className="size-3.5" style={{ color: BUS_STATUS_STYLE[status].color }} />
          {BUS_STATUS_STYLE[status].label}
        </li>
      ))}
    </ul>
  );
}

function LineRow({ row }: { row: ActiveLineRow }) {
  return (
    <li className="flex flex-wrap items-center gap-x-[13px] gap-y-2 rounded-lg border bg-background/50 p-[13px]">
      <Link
        to={lineLink(row)}
        aria-label={`Voir la ligne ${row.lineNumber} sur la carte`}
        className="flex min-w-0 flex-1 basis-[200px] items-center gap-[13px] rounded-md transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-ring"
      >
        <span className="flex h-8 min-w-12 items-center justify-center rounded-md bg-primary px-2 text-sm font-semibold text-primary-foreground">
          {row.lineNumber}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">
            {row.destination ? `→ ${row.destination}` : `Sens ${row.direction}`}
          </span>
          {row.lineName && (
            <span className="block truncate text-xs text-muted-foreground">{row.lineName}</span>
          )}
        </span>
      </Link>

      <div className="flex flex-wrap items-center gap-1">
        {row.buses.map((bus) => {
          const style = BUS_STATUS_STYLE[bus.status];
          return (
            <Link
              key={bus.bus_key}
              to={mapLink(row, bus.bus_key)}
              title={`Bus ${bus.bus_key} · ${style.label}`}
              aria-label={`Voir le bus ${bus.bus_key} sur la carte (${style.label})`}
              className="rounded-md p-1 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Bus className="size-5" style={{ color: style.color }} />
            </Link>
          );
        })}
      </div>

      <span className="w-14 text-right text-sm tabular-nums text-muted-foreground">
        {row.buses.length} bus
      </span>
    </li>
  );
}
export function ActiveLinesPanel({ className }: { className?: string }) {
  const { rows, totalBuses, isLoading, isError, error } = useActiveLines();

  return (
    <Panel
      title="Lignes en partage de position"
      icon={Route}
      className={className}
      action={<Legend />}
    >
      {isError ? (
        <p role="alert" className="text-sm text-red-600">
          {(error as Error).message}
        </p>
      ) : isLoading ? (
        <div className="flex flex-col gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[56px] animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-8 text-center text-muted-foreground">
          <Bus className="size-8 opacity-40" />
          <p className="text-sm">Aucune ligne ne partage sa position pour l'instant</p>
        </div>
      ) : (
        <>
          <ul className="flex max-h-[377px] flex-col gap-2 overflow-auto pr-1">
            {rows.map((row) => (
              <LineRow key={row.key} row={row} />
            ))}
          </ul>
          <p className="mt-[13px] text-xs text-muted-foreground">
            {formatNumber(rows.length)} ligne{rows.length > 1 ? "s" : ""} ·{" "}
            {formatNumber(totalBuses)} bus
          </p>
        </>
      )}
    </Panel>
  );
}