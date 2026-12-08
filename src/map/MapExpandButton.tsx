import { Maximize2 } from "lucide-react";
import { useMapSelection } from "@/map/useMapSelection";

/** Visible seulement quand le panneau de détail est ouvert : referme le panneau, la carte reprend tout l'écran. */
export function MapExpandButton() {
  const { detailOpen, closeDetail } = useMapSelection();
  if (!detailOpen) return null;

  return (
    <button
      type="button"
      onClick={closeDetail}
      aria-label="Remettre la carte en plein écran"
      title="Carte en plein écran"
      className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-lg border bg-background/95 text-foreground shadow-md backdrop-blur transition hover:bg-background"
    >
      <Maximize2 className="size-4" />
    </button>
  );
}