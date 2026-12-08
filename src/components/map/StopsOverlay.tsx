import { X } from "lucide-react";
import { useEffect } from "react";
import type { NetworkStop } from "@/types/api";

interface StopsOverlayProps {
  lineNumber: string;
  color: string;
  destination: string | null;
  stops: NetworkStop[];
  onFocusStop: (lng: number, lat: number) => void;
  onClose: () => void;
}

export function StopsOverlay({
  lineNumber,
  color,
  destination,
  stops,
  onFocusStop,
  onClose,
}: StopsOverlayProps) {
  // Échap ferme l'overlay seul : l'écoute en phase de capture passe avant celle de la carte,
  // qui désélectionnerait la ligne.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  const last = stops.length - 1;

  return (
    <div
      role="dialog"
      aria-label={`Arrêts de la ligne ${lineNumber}`}
      className="rezo-overlay absolute inset-0 z-10 flex flex-col bg-background"
    >
      <header className="flex items-center gap-3 border-b p-[21px]">
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold">
            Arrêts · {lineNumber}
            <span className="ml-1.5 font-normal text-muted-foreground tabular-nums">
              ({stops.length})
            </span>
          </h2>
          {destination && (
            <p className="truncate text-xs text-muted-foreground">→ {destination}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la liste des arrêts"
          className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </header>

      <p className="px-[21px] pt-3 text-xs text-muted-foreground">
        Touchez un arrêt pour le situer sur la carte.
      </p>

      <ol className="flex-1 overflow-auto px-[21px] py-3">
        {stops.map((stop, index) => {
          const isTerminus = index === 0 || index === last;
          return (
            <li key={stop.stop_id} className="relative">
              {/* Frise verticale : segment reliant chaque arrêt au suivant */}
              <span
                aria-hidden
                className="absolute left-[8px] w-0.5"
                style={{
                  backgroundColor: color,
                  opacity: 0.35,
                  top: index === 0 ? "50%" : 0,
                  bottom: index === last ? "50%" : 0,
                }}
              />
              <span
                aria-hidden
                className="absolute left-[3px] top-1/2 size-3 -translate-y-1/2 rounded-full border-2 bg-background"
                style={{
                  borderColor: color,
                  backgroundColor: isTerminus ? color : undefined,
                }}
              />
              <button
                type="button"
                onClick={() => onFocusStop(stop.lng, stop.lat)}
                className="flex w-full items-center gap-3 rounded-md py-2 pl-8 pr-2 text-left transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="w-6 shrink-0 text-xs tabular-nums text-muted-foreground">
                  {stop.sequence}
                </span>
                <span className={isTerminus ? "text-sm font-semibold" : "text-sm"}>
                  {stop.name}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}