import { useCallback } from "react";
import { useSearchParams } from "react-router";
import { lineKey } from "@/map/networkGeoJson";
import type { Direction } from "@/types/api";

function parseDirection(raw: string | null): Direction | null {
  return raw === "0" ? 0 : raw === "1" ? 1 : null;
}

/** Applique une ligne/sens ; si la ligne change, le bus sélectionné n'a plus de sens. */
function applyLine(next: URLSearchParams, lineNumber: string, direction: Direction) {
  const changed =
    next.get("line") !== lineNumber || next.get("direction") !== String(direction);
  next.set("line", lineNumber);
  next.set("direction", String(direction));
  if (changed) next.delete("bus");
}

/**
 * Source de vérité de la sélection : l'URL.
 *   /map?line=L18&direction=0            -> ligne mise en évidence
 *   /map?line=L18&direction=0&detail=1   -> + panneau de détail
 *   /map?...&bus=ab12cd34                -> + bus sélectionné dans le panneau
 */
export function useMapSelection() {
  const [params, setParams] = useSearchParams();

  const lineParam = params.get("line");
  const directionParam = parseDirection(params.get("direction"));
  const hasSelection = lineParam !== null && lineParam !== "" && directionParam !== null;

  const line = hasSelection ? lineParam : null;
  const direction = hasSelection ? directionParam : null;
  const selectedKey = line !== null && direction !== null ? lineKey(line, direction) : null;
  const busKey = hasSelection ? params.get("bus") : null;
  const detailOpen = hasSelection && params.get("detail") === "1";

  const write = useCallback(
    (mutate: (next: URLSearchParams) => void) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          mutate(next);
          return next;
        },
        { replace: true }, // pas de pollution de l'historique à chaque clic
      );
    },
    [setParams],
  );

  const select = useCallback(
    (lineNumber: string, dir: Direction) => write((next) => applyLine(next, lineNumber, dir)),
    [write],
  );

  const openDetail = useCallback(
    (lineNumber: string, dir: Direction) =>
      write((next) => {
        applyLine(next, lineNumber, dir);
        next.set("detail", "1");
      }),
    [write],
  );

  const closeDetail = useCallback(
    () =>
      write((next) => {
        next.delete("detail");
        next.delete("bus");
      }),
    [write],
  );

  const selectBus = useCallback(
    (key: string) =>
      write((next) => {
        next.set("bus", key);
        next.set("detail", "1");
      }),
    [write],
  );

  const clearBus = useCallback(() => write((next) => next.delete("bus")), [write]);

  const clear = useCallback(
    () =>
      write((next) => {
        for (const name of ["line", "direction", "bus", "detail"]) next.delete(name);
      }),
    [write],
  );

    const openBus = useCallback(
    (lineNumber: string, dir: Direction, key: string) =>
      write((next) => {
        applyLine(next, lineNumber, dir);
        next.set("bus", key);
        next.set("detail", "1");
      }),
    [write],
  );

  return {
    line,
    direction,
    selectedKey,
    busKey,
    detailOpen,
    select,
    openDetail,
    closeDetail,
    selectBus,
    clearBus,
    clear,
    openBus
  };
}