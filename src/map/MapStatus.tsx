import { Bus, CloudOff, RefreshCw } from "lucide-react";
import { useActiveLines } from "@/hooks/useActiveLines";
import { useLiveBuses } from "@/hooks/useLiveBuses";
import { useNetwork } from "@/hooks/useNetwork";
import { formatClock } from "@/lib/format";

const CHIP =
  "pointer-events-auto flex items-center gap-2 rounded-lg border bg-background/95 px-3 py-2 text-xs shadow-md backdrop-blur";

export function MapStatus() {
  const live = useLiveBuses();
  const network = useNetwork();
  const { totalBuses, isLoading } = useActiveLines();

  let content: React.ReactNode = null;

  if (network.isError) {
    content = (
      <div role="alert" className={CHIP}>
        <CloudOff className="size-4 shrink-0 text-red-500" />
        <span>Réseau de lignes indisponible.</span>
        <button
          type="button"
          onClick={() => network.refetch()}
          disabled={network.isFetching}
          className="flex items-center gap-1 rounded-md border px-2 py-1 font-medium transition-colors hover:bg-muted disabled:opacity-50"
        >
          <RefreshCw className={network.isFetching ? "size-3 animate-spin" : "size-3"} />
          Réessayer
        </button>
      </div>
    );
  } else if (live.isError) {
    content = (
      <div role="status" className={CHIP}>
        <CloudOff className="size-4 shrink-0 text-amber-500" />
        <span>
          Connexion perdue
          {live.dataUpdatedAt ? ` · dernières données à ${formatClock(live.dataUpdatedAt)}` : ""}
        </span>
      </div>
    );
  } else if (!isLoading && totalBuses === 0) {
    content = (
      <div role="status" className={CHIP}>
        <Bus className="size-4 shrink-0 text-muted-foreground" />
        <span className="text-muted-foreground">Aucun bus ne partage sa position pour l'instant</span>
      </div>
    );
  }

  if (!content) return null;
  return <div className="pointer-events-none absolute bottom-3 left-3 z-10">{content}</div>;
}