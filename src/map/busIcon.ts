import { BUS_STATUS_STYLE } from "@/config/statusStyles";
import type { BusStatus } from "@/types/api";

// Bus pseudo-3D : ombre au sol, face supérieure éclaircie, fenêtres, roues.
// La couleur du statut passe par la variable CSS --bus-color.
const BUS_SVG = `
<svg width="46" height="34" viewBox="0 0 46 34" aria-hidden="true">
  <ellipse cx="23" cy="31.4" rx="17" ry="2.6" fill="rgba(15,23,42,.25)"/>
  <path d="M10 4.5H38L43 9H12Z" style="fill:var(--bus-color)"/>
  <path d="M10 4.5H38L43 9H12Z" fill="#fff" opacity=".38"/>
  <rect x="5" y="9" width="37" height="18" rx="4" style="fill:var(--bus-color)"/>
  <rect x="5" y="9" width="37" height="18" rx="4" fill="none" stroke="#fff" stroke-width="1.6"/>
  <rect x="8.5" y="12" width="7" height="7" rx="1.6" fill="#eaf2ff"/>
  <rect x="17" y="12" width="7" height="7" rx="1.6" fill="#eaf2ff"/>
  <rect x="25.5" y="12" width="7" height="7" rx="1.6" fill="#eaf2ff"/>
  <rect x="34" y="12" width="5.5" height="9" rx="1.6" fill="#cfe0ff"/>
  <rect x="5" y="21.5" width="37" height="2" fill="#fff" opacity=".35"/>
  <rect x="40.2" y="22.5" width="2.6" height="2.8" rx=".8" fill="#fde68a"/>
  <circle cx="15" cy="27.2" r="3.7" fill="#1f2937"/>
  <circle cx="15" cy="27.2" r="1.4" fill="#cbd5e1"/>
  <circle cx="33" cy="27.2" r="3.7" fill="#1f2937"/>
  <circle cx="33" cy="27.2" r="1.4" fill="#cbd5e1"/>
</svg>`;

export interface BusViewState {
  status: BusStatus;
  /** "L18 · AC52" */
  idText: string;
  /** "3 min" ou "Terminus" */
  etaText: string;
  /** Infobulle : prochain arrêt */
  title: string;
  dimmed: boolean;
  selected: boolean;
}

export interface BusElement {
  element: HTMLDivElement;
  update: (state: BusViewState) => void;
}

/**
 * Deux niveaux d'éléments : MapLibre applique un `transform` sur la racine pour la placer.
 * Les effets (survol, sélection) vont donc sur l'élément intérieur.
 * Les textes viennent de la base : toujours via `textContent`, jamais en HTML.
 */
export function createBusElement(onSelect: () => void): BusElement {
  const root = document.createElement("div");
  root.className = "rezo-bus";
  root.setAttribute("role", "button");
  root.tabIndex = 0;

  const inner = document.createElement("div");
  inner.className = "rezo-bus__inner";

  const label = document.createElement("div");
  label.className = "rezo-bus__label";
  const idEl = document.createElement("span");
  idEl.className = "rezo-bus__id";
  const etaEl = document.createElement("span");
  etaEl.className = "rezo-bus__eta";
  label.append(idEl, etaEl);

  const icon = document.createElement("div");
  icon.innerHTML = BUS_SVG;

  inner.append(label, icon);
  root.append(inner);

  // Un clic sur un bus ne doit pas désélectionner la ligne (clic "dans le vide" de la carte)
  root.addEventListener("click", (event) => {
    event.stopPropagation();
    onSelect();
  });
  root.addEventListener("dblclick", (event) => event.stopPropagation());
  root.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect();
    }
  });

  // Mémorise le dernier état : on ne touche au DOM que si quelque chose change
  let last: BusViewState | null = null;

  const update = (state: BusViewState) => {
    if (!last || last.status !== state.status) {
      root.style.setProperty("--bus-color", BUS_STATUS_STYLE[state.status].color);
    }
    if (!last || last.idText !== state.idText) idEl.textContent = state.idText;
    if (!last || last.etaText !== state.etaText) etaEl.textContent = state.etaText;
    if (!last || last.title !== state.title) root.title = state.title;
    if (!last || last.dimmed !== state.dimmed) root.classList.toggle("rezo-bus--dim", state.dimmed);
    if (!last || last.selected !== state.selected) {
      root.classList.toggle("rezo-bus--selected", state.selected);
      root.setAttribute("aria-pressed", String(state.selected));
    }
    last = state;
  };

  return { element: root, update };
}