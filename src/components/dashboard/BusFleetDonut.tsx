import { Bus } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { Panel } from "@/components/dashboard/Panel";
import { BUS_STATUS_STYLE } from "@/config/statusStyles";
import { formatNumber } from "@/lib/format";
import type { BusStatus } from "@/types/api";

interface BusFleetDonutProps {
  normal: number | undefined;
  full: number | undefined;
  breakdown: number | undefined;
  className?: string;
}

const ORDER: BusStatus[] = ["NORMAL", "FULL", "BREAKDOWN"];

export function BusFleetDonut({ normal, full, breakdown, className }: BusFleetDonutProps) {
  const loading = normal === undefined;
  const counts: Record<BusStatus, number> = {
    NORMAL: normal ?? 0,
    FULL: full ?? 0,
    BREAKDOWN: breakdown ?? 0,
  };
  const total = ORDER.reduce((sum, s) => sum + counts[s], 0);

  const slices = ORDER.map((status) => ({
    status,
    value: counts[status],
    color: BUS_STATUS_STYLE[status].color,
  })).filter((s) => s.value > 0);

  // Anneau gris quand il n'y a aucun bus
  const pieData = slices.length ? slices : [{ status: "EMPTY", value: 1, color: "var(--muted)" }];

  return (
    <Panel title="Bus identifiés en ligne" icon={Bus} className={className}>
      <div className="relative min-h-[144px] flex-1">
        <div className="absolute inset-0 flex items-center gap-[21px]">
          <div className="relative aspect-square h-full max-h-[233px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="status"
                  innerRadius="68%"
                  outerRadius="100%"
                  paddingAngle={slices.length > 1 ? 3 : 0}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {pieData.map((s) => (
                    <Cell key={s.status} fill={s.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-semibold tabular-nums">
                {loading ? "–" : formatNumber(total)}
              </span>
              <span className="text-[11px] text-muted-foreground">bus</span>
            </div>
          </div>

          <ul className="flex flex-1 flex-col gap-2 text-sm">
            {ORDER.map((status) => (
              <li key={status} className="flex items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: BUS_STATUS_STYLE[status].color }}
                />
                <span className="flex-1 text-muted-foreground">{BUS_STATUS_STYLE[status].label}</span>
                <span className="font-medium tabular-nums">{loading ? "–" : formatNumber(counts[status])}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  );
}