import { Activity } from "lucide-react";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { Panel } from "@/components/dashboard/Panel";
import { StatValue } from "@/components/dashboard/StatValue";
import { currentHourLabel, formatNumber } from "@/lib/format";
import type { HourlyPings } from "@/types/api";

interface PingsChartProps {
  data: HourlyPings[] | undefined;
  total: number | undefined;
  className?: string;
}

interface HourTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ value?: number | string }>;
  label?: string | number;
}

function HourTooltip({ active, payload, label }: HourTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border bg-popover px-2.5 py-1.5 text-xs shadow-md">
      <p className="font-medium">{label}</p>
      <p className="tabular-nums text-muted-foreground">
        {formatNumber(Number(payload[0].value ?? 0))} pings
      </p>
    </div>
  );
}

export function PingsChart({ data, total, className }: PingsChartProps) {
  const current = currentHourLabel();

  return (
    <Panel
      title="Pings reçus aujourd'hui"
      icon={Activity}
      className={className}
      action={<span className="text-xs text-muted-foreground">par heure · Lomé</span>}
    >
      <StatValue value={total} />

      {/* Conteneur "relative + absolute inset-0" : donne à Recharts une hauteur définie */}
      <div className="relative mt-[13px] min-h-[144px] flex-1">
        <div className="absolute inset-0">
          {!data ? (
            <div className="h-full w-full animate-pulse rounded-md bg-muted" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <XAxis
                  dataKey="hour"
                  tickLine={false}
                  axisLine={false}
                  interval={2}
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                />
                <Tooltip cursor={{ fill: "var(--muted)", opacity: 0.5 }} content={<HourTooltip />} />
                <Bar dataKey="pings" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                  {data.map((d) => (
                    <Cell
                      key={d.hour}
                      fill={d.hour === current ? "var(--primary)" : "var(--muted-foreground)"}
                      fillOpacity={d.hour === current ? 1 : 0.35}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {total === 0 && (
          <p className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
            Aucun ping reçu pour l'instant
          </p>
        )}
      </div>
    </Panel>
  );
}