/* Auswertung der Kippbewegung an der Stirn. Reine Funktionen, unabhängig von Sensor und Oberfläche. */
export type Aktion = 'richtig' | 'weiter';
export interface Kipp { proben: number[]; mitte: number | null; glatt: number; scharf: boolean }

/** Ab dieser Abweichung von der Ausgangslage wird ausgelöst (Grad) */
export const SCHWELLE = 38;
/** So nah muss das Gerät wieder an der Ausgangslage sein, bevor es erneut auslöst */
export const TOTZONE = 18;
const PROBEN = 8, RUHE = 12, MAX_MITTE = 50, GLAETTEN = .4;

export const kippStart = (): Kipp => ({ proben: [], mitte: null, glatt: 0, scharf: true });

/**
 * Wohin der Bildschirm zeigt: +90 zur Decke, 0 zur Wand, -90 zum Boden. Aus den Winkeln von DeviceOrientation.
 * Hängt nur von der Senkrechten ab, gilt also hochkant und in beiden Querlagen gleich.
 */
export function neigung(beta: number, gamma: number) {
  const r = Math.PI / 180, z = Math.cos(beta * r) * Math.cos(gamma * r);
  return Math.asin(Math.max(-1, Math.min(1, z))) / r;
}

/** Ein Messwert hinein, neuer Stand und eventuell eine Aktion heraus. Nach unten = richtig, nach oben = weiter. */
export function kippSchritt(k: Kipp, n: number): [Kipp, Aktion | null] {
  if (!Number.isFinite(n)) return [k, null];
  if (k.mitte == null) {
    // Erst kalibrieren, wenn das Gerät ruhig und halbwegs aufrecht gehalten wird
    const proben = [...k.proben, n].slice(-PROBEN);
    if (proben.length === PROBEN && Math.max(...proben) - Math.min(...proben) <= RUHE) {
      const m = proben.reduce((a, b) => a + b, 0) / PROBEN;
      if (Math.abs(m) <= MAX_MITTE) return [{ proben: [], mitte: m, glatt: m, scharf: true }, null];
    }
    return [{ ...k, proben }, null];
  }
  const glatt = k.glatt + (n - k.glatt) * GLAETTEN, ab = glatt - k.mitte;
  if (k.scharf && Math.abs(ab) >= SCHWELLE) return [{ ...k, glatt, scharf: false }, ab < 0 ? 'richtig' : 'weiter'];
  return [{ ...k, glatt, scharf: k.scharf || Math.abs(ab) <= TOTZONE }, null];
}
