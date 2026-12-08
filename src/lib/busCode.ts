/** Code court affiché pour un bus : même formule que l'étiquette de la carte. */
export function busCode(busKey: string): string {
  return busKey.slice(0, 4).toUpperCase();
}