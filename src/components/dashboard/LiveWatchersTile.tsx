import { Radio } from "lucide-react";
import { Panel } from "@/components/dashboard/Panel";
import { StatValue } from "@/components/dashboard/StatValue";

interface LiveWatchersTileProps {
  watching: number | undefined;
  className?: string;
}

export function LiveWatchersTile({ watching, className }: LiveWatchersTileProps) {
  return (
    <Panel title="Suivent l'ETA en direct" icon={Radio} className={className}>
      <div className="flex items-center gap-[13px]">
        <StatValue value={watching} />
        {!!watching && (
          <span className="relative flex size-3">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-blue-500 opacity-60" />
            <span className="relative inline-flex size-3 rounded-full bg-blue-500" />
          </span>
        )}
      </div>
      <p className="mt-auto pt-[13px] text-xs text-muted-foreground">
        Appareils sur l'écran d'attente ces 90 dernières secondes
      </p>
    </Panel>
  );
}