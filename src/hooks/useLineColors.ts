import { useMemo } from "react";
import { LINE_PALETTE } from "@/config/lineColors";
import { useNetwork } from "@/hooks/useNetwork";

/** Une couleur stable par ligne : attribuée dans l'ordre numérique des lignes du réseau. */
export function useLineColors(): Map<string, string> {
  const { data } = useNetwork();

  return useMemo(() => {
    const names = (data ?? [])
      .map((line) => line.line_number)
      .sort((a, b) => a.localeCompare(b, "fr", { numeric: true }));

    return new Map(names.map((name, i) => [name, LINE_PALETTE[i % LINE_PALETTE.length]]));
  }, [data]);
}