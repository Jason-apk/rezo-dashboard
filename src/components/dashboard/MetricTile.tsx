import type { LucideIcon } from "lucide-react";
import { Panel } from "@/components/dashboard/Panel";
import { StatValue } from "@/components/dashboard/StatValue";

interface MetricTileProps {
  title: string;
  icon: LucideIcon;
  value: number | undefined;
  caption?: string;
  className?: string;
}

export function MetricTile({ title, icon, value, caption, className }: MetricTileProps) {
  return (
    <Panel title={title} icon={icon} className={className}>
      <StatValue value={value} />
      {caption && <p className="mt-auto pt-[13px] text-xs text-muted-foreground">{caption}</p>}
    </Panel>
  );
}