import type { Saison } from './types';
export const SAISON_NAME: Record<Saison, string> = { weihnachten: 'Weihnachten', silvester: 'Silvester', karneval: 'Karneval', ostern: 'Ostern', sommer: 'Sommer', halloween: 'Halloween' };
/** Zeiträume als MMTT, dürfen über den Jahreswechsel gehen */
const Z: Record<Saison, [number, number]> = { weihnachten: [1120, 106], silvester: [1226, 102], karneval: [201, 310], ostern: [315, 430], sommer: [601, 831], halloween: [1001, 1102] };
export function saisonAktiv(s: Saison, d = new Date()) {
  const n = (d.getMonth() + 1) * 100 + d.getDate(), [a, b] = Z[s];
  return a <= b ? n >= a && n <= b : n >= a || n <= b;
}
