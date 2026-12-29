/** Winkelrechnung für Glücksrad und Pfeil. Winkel in Grad, im Uhrzeigersinn, Zeiger oben. Segment i liegt bei [i, i+1) * 360/n. */
export const ziehIndex = (n: number, zufall: () => number = Math.random) => Math.min(n - 1, Math.floor(zufall() * n));
const rest = (w: number) => ((w % 360) + 360) % 360;
/** Welches Segment steht unter dem Zeiger, wenn das Rad um `winkel` gedreht ist? */
export const segmentBei = (winkel: number, n: number) => Math.min(n - 1, Math.floor(rest(-winkel) / (360 / n)));
/**
 * Drehwinkel, bei dem Segment `index` unter dem Zeiger landet, mindestens `drehungen` volle Umläufe weiter als `aktuell`.
 * versatz: Abstand von der Segmentmitte in Segmentbreiten, sicher zwischen -0.4 und 0.4.
 */
export function zielWinkel(aktuell: number, index: number, n: number, drehungen = 5, versatz = 0) {
  return aktuell + drehungen * 360 + rest(-(index + .5 + versatz) * (360 / n) - aktuell);
}
