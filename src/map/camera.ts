export const CAMERA = {
  /** Vue de repli (Lomé) [lng, lat], utilisée si le réseau est indisponible */
  fallbackCenter: [1.22, 6.17] as [number, number],
  fallbackZoom: 12,
  /** Zoom de départ de l'animation d'entrée (vue lointaine) */
  introStartZoom: 6.2,
  introDurationMs: 4500,
  /** Inclinaison (0 = vue du dessus) et rotation de la vue 3D */
  pitch: 58,
  bearing: -14,
  /** Zoom ajouté après le cadrage du réseau : plus grand = plus proche de Lomé */
  networkCloseness: 0.9,
  maxZoom: 15,
  padding: 56,
};