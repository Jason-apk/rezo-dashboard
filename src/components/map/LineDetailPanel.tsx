import { useMemo } from "react";
import { BusEtaView } from "@/components/map/BusEtaView";
import { LineOverview } from "@/components/map/LineOverview";
import { useLineColors } from "@/hooks/useLineColors";
import { useNetwork } from "@/hooks/useNetwork";
import { useMapSelection } from "@/map/useMapSelection";

interface LineDetailPanelProps {
  onFocusStop: (lng: number, lat: number) => void;
}

export function LineDetailPanel({ onFocusStop }: LineDetailPanelProps) {
  const { line, direction, busKey, closeDetail } = useMapSelection();
  const { data: network, isLoading } = useNetwork();
  const colors = useLineColors();

  const lineData = network?.find((l) => l.line_number === line);

  // stop_id -> coordonnées, pour centrer la carte depuis la liste d'ETA
  const stopCoords = useMemo(() => {
    const coords = new Map<string, { lng: number; lat: number }>();
    const stops = lineData?.directions.find((d) => d.direction === direction)?.stops ?? [];
    for (const stop of stops) coords.set(stop.stop_id, { lng: stop.lng, lat: stop.lat });
    return coords;
  }, [lineData, direction]);

  return (
    <aside
      aria-label="Détail de la ligne"
      className="rezo-panel absolute inset-0 z-20 flex flex-col overflow-hidden border-l bg-background md:relative md:inset-auto md:w-1/3 md:min-w-[340px] md:max-w-[520px] md:shrink-0"
    >
      {isLoading ? (
        <div className="space-y-3 p-[21px]">
          <div className="h-10 animate-pulse rounded-lg bg-muted" />
          <div className="h-24 animate-pulse rounded-lg bg-muted" />
          <div className="h-32 animate-pulse rounded-lg bg-muted" />
        </div>
      ) : !lineData || direction === null ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-[21px] text-center">
          <p className="text-sm text-muted-foreground">Cette ligne est introuvable.</p>
          <button
            type="button"
            onClick={closeDetail}
            className="rounded-md border px-3 py-1.5 text-sm transition-colors hover:bg-muted"
          >
            Fermer
          </button>
        </div>
      ) : busKey ? (
        <BusEtaView
          key={busKey}
          lineNumber={lineData.line_number}
          direction={direction}
          busKey={busKey}
          color={colors.get(lineData.line_number) ?? "#4f46e5"}
          onFocusStop={onFocusStop}
          stopCoords={stopCoords}
        />
      ) : (
        <LineOverview
          line={lineData}
          direction={direction}
          onFocusStop={onFocusStop}
          onClose={closeDetail}
        />
      )}
    </aside>
  );
}