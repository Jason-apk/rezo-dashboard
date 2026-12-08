interface StopElementOptions {
  color: string;
  name: string;
  /** Étiquette toujours visible (terminus) ; sinon, au survol. */
  showLabel: boolean;
}

function stopSvg(color: string): string {
  return `
<svg width="28" height="38" viewBox="0 0 28 38" aria-hidden="true">
  <ellipse cx="14" cy="35.6" rx="8" ry="2.4" fill="rgba(15,23,42,.22)"/>
  <rect x="12.4" y="15" width="3.2" height="20.6" rx="1.6" fill="#7b8494"/>
  <rect x="12.4" y="15" width="1.3" height="20.6" rx=".65" fill="#aeb6c3"/>
  <rect x="2" y="1.5" width="24" height="18" rx="5.5" fill="${color}"/>
  <path d="M2 7a5.5 5.5 0 0 1 5.5-5.5h13A5.5 5.5 0 0 1 26 7v3H2z" fill="#fff" opacity=".2"/>
  <rect x="2" y="1.5" width="24" height="18" rx="5.5" fill="none" stroke="#fff" stroke-width="1.8"/>
  <rect x="8" y="5" width="12" height="9.5" rx="2.4" fill="#fff"/>
  <rect x="9.6" y="6.6" width="8.8" height="3.4" rx=".9" fill="${color}"/>
  <circle cx="11.2" cy="15.2" r="1.4" fill="#fff"/>
  <circle cx="16.8" cy="15.2" r="1.4" fill="#fff"/>
</svg>`;
}

/**
 * Deux niveaux d'éléments : MapLibre applique un `transform` sur l'élément racine pour le
 * positionner. Les effets de survol vont donc sur l'élément intérieur, pour ne pas l'écraser.
 */
export function createStopElement({ color, name, showLabel }: StopElementOptions): HTMLDivElement {
  const root = document.createElement("div");
  root.className = "rezo-stop";
  if (showLabel) root.classList.add("rezo-stop--labeled");
  root.setAttribute("role", "img");
  root.setAttribute("aria-label", `Arrêt ${name}`);

  const inner = document.createElement("div");
  inner.className = "rezo-stop__inner";
  inner.innerHTML = stopSvg(color);

  const label = document.createElement("span");
  label.className = "rezo-stop__label";
  label.textContent = name;

  inner.appendChild(label);
  root.appendChild(inner);

  // Un clic sur un arrêt ne doit pas désélectionner la ligne (le clic "dans le vide" de la carte)
  for (const type of ["click", "dblclick"] as const) {
    root.addEventListener(type, (event) => event.stopPropagation());
  }

  return root;
}