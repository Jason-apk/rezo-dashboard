import { Users } from "lucide-react";
import { Panel } from "@/components/dashboard/Panel";
import { StatValue } from "@/components/dashboard/StatValue";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

interface UsersSplitTileProps {
  online: number | undefined;
  sharing: number | undefined;
  watching: number | undefined;
  className?: string;
}

export function UsersSplitTile({ online, sharing, watching, className }: UsersSplitTileProps) {
  const sharingCount = sharing ?? 0;
  const watchingCount = watching ?? 0;
  const total = online ?? 0;
  const other = Math.max(total - sharingCount - watchingCount, 0);
  // Base du calcul des largeurs : jamais au-dessus de 100 %, même si les groupes se recoupent
  const base = Math.max(total, sharingCount + watchingCount, 1);

  const segments = [
    { key: "sharing", label: "Partagent leur position", value: sharingCount, dot: "bg-emerald-500" },
    { key: "watching", label: "Suivent l'ETA", value: watchingCount, dot: "bg-blue-500" },
    { key: "other", label: "Autres", value: other, dot: "bg-muted-foreground/40" },
  ];

  return (
    <Panel title="Utilisateurs connectés" icon={Users} className={className}>
      <StatValue value={online} />

      <div className="mt-auto pt-[21px]">
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
          {segments.map((s) => (
            <div
              key={s.key}
              className={cn("h-full transition-[width] duration-700", s.dot)}
              style={{ width: `${(s.value / base) * 100}%` }}
            />
          ))}
        </div>

        <ul className="mt-[13px] flex flex-wrap gap-x-[21px] gap-y-1 text-xs text-muted-foreground">
          {segments.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span className={cn("size-2 rounded-full", s.dot)} />
              {s.label}
              <span className="font-medium tabular-nums text-foreground">{formatNumber(s.value)}</span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}