import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/format";

interface StatValueProps {
  /** undefined = chargement en cours */
  value: number | undefined;
  className?: string;
}

export function StatValue({ value, className }: StatValueProps) {
  if (value === undefined) {
    return <div className={cn("h-10 w-24 animate-pulse rounded-md bg-muted", className)} />;
  }
  return (
    <p className={cn("text-4xl font-semibold tabular-nums tracking-tight", className)}>
      {formatNumber(value)}
    </p>
  );
}