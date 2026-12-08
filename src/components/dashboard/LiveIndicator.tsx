import { cn } from "@/lib/utils";
import { formatClock } from "@/lib/format";

interface LiveIndicatorProps {
  updatedAt: number; // 0 tant qu'aucune donnée n'est arrivée
  isFetching: boolean;
  isError: boolean;
}

export function LiveIndicator({ updatedAt, isFetching, isError }: LiveIndicatorProps) {
  const label = isError
    ? "Connexion perdue"
    : updatedAt
      ? `Mis à jour à ${formatClock(updatedAt)}`
      : "Chargement…";

  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <span className="relative flex size-2">
        {!isError && (
          <span
            className={cn(
              "absolute inline-flex size-full rounded-full bg-emerald-500 opacity-60",
              isFetching && "animate-ping",
            )}
          />
        )}
        <span
          className={cn(
            "relative inline-flex size-2 rounded-full",
            isError ? "bg-red-500" : "bg-emerald-500",
          )}
        />
      </span>
      {label}
    </div>
  );
}