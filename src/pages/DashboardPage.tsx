import { Eye, Navigation, Smartphone } from "lucide-react";
import { BusFleetDonut } from "@/components/dashboard/BusFleetDonut";
import { LiveIndicator } from "@/components/dashboard/LiveIndicator";
import { LiveWatchersTile } from "@/components/dashboard/LiveWatchersTile";
import { MetricTile } from "@/components/dashboard/MetricTile";
import { PingsChart } from "@/components/dashboard/PingsChart";
import { UsersSplitTile } from "@/components/dashboard/UsersSplitTile";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { ActiveLinesPanel } from "@/components/dashboard/ActiveLinesPanel";

// Grille à 13 colonnes (nombre de Fibonacci) : 8+5 en ligne 1, 5+3+3+2 en ligne 2
const GRID_13 = "lg:grid-cols-[repeat(13,minmax(0,1fr))]";

export default function DashboardPage() {
  const { data, isError, error, isFetching, dataUpdatedAt } = useDashboardStats();
  const kpis = data?.kpis;

  return (
    <div className="mx-auto flex w-full max-w-[1597px] flex-col gap-[21px] p-[21px] md:p-[34px]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold tracking-tight">Vue d'ensemble</h2>
        <LiveIndicator updatedAt={dataUpdatedAt} isFetching={isFetching} isError={isError} />
      </div>

      {isError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {(error as Error).message}
        </p>
      )}

      {/* Ligne 1 : 8 + 5, le chart principal suit le ratio 1,618 sur grand écran */}
      <div className={`grid grid-cols-1 gap-[13px] ${GRID_13}`}>
        <PingsChart
          data={data?.hourly_pings}
          total={kpis?.pings_today}
          className="min-h-[377px] lg:col-span-8 xl:aspect-[1.618]"
        />

        <div className="grid gap-[13px] lg:col-span-5 lg:grid-rows-[3fr_2fr]">
          <BusFleetDonut
            normal={kpis?.buses_normal}
            full={kpis?.buses_full}
            breakdown={kpis?.buses_breakdown}
            className="min-h-[233px]"
          />
          <LiveWatchersTile watching={kpis?.eta_watchers_live} />
        </div>
      </div>

      {/* Ligne 2 : 5 + 3 + 3 + 2 */}
      <div className={`grid grid-cols-1 gap-[13px] sm:grid-cols-2 ${GRID_13}`}>
        <UsersSplitTile
          online={kpis?.online_users}
          sharing={kpis?.sharing_users}
          watching={kpis?.eta_watchers_live}
          className="sm:col-span-2 lg:col-span-5"
        />
        <MetricTile
          title="Partagent leur position"
          icon={Navigation}
          value={kpis?.sharing_users}
          caption="Ping reçu dans les 2 dernières minutes"
          className="lg:col-span-3"
        />
        <MetricTile
          title="Ont utilisé l'ETA aujourd'hui"
          icon={Smartphone}
          value={kpis?.eta_users_today}
          caption="Appareils distincts depuis minuit"
          className="lg:col-span-3"
        />
        <MetricTile
          title="Consultations"
          icon={Eye}
          value={kpis?.eta_views_today}
          caption="Écrans ETA ouverts"
          className="sm:col-span-2 lg:col-span-2"
        />

      </div>

        <ActiveLinesPanel className="min-h-[233px]" />

    </div>
  );
}