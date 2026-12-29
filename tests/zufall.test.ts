import { describe, expect, it } from 'vitest';
import { segmentBei, ziehIndex, zielWinkel } from '../src/games/zufall/winkel';

describe('Zufallswahl: Winkel', () => {
  it('Zeiger landet für 3 bis 20 im gezogenen Segment, auch am Rand und aus jeder Lage', () => {
    for (let n = 3; n <= 20; n++) for (let i = 0; i < n; i++) for (const versatz of [-.4, 0, .4]) for (const von of [0, 17.3, 359.9, 7200.5]) {
      const w = zielWinkel(von, i, n, 5, versatz);
      expect(segmentBei(w, n)).toBe(i);
      expect(w - von).toBeGreaterThanOrEqual(5 * 360);
      expect(w - von).toBeLessThan(6 * 360);
    }
  });
  it('ziehIndex bleibt im Bereich', () => {
    for (let n = 1; n <= 20; n++) { expect(ziehIndex(n, () => 0)).toBe(0); expect(ziehIndex(n, () => .999999)).toBe(n - 1); }
  });
  it('ist grob gleichverteilt', () => {
    for (const n of [3, 7, 20]) {
      const z = Array(n).fill(0), laeufe = n * 2000;
      for (let k = 0; k < laeufe; k++) z[ziehIndex(n)]++;
      for (const x of z) { expect(x).toBeGreaterThan(1700); expect(x).toBeLessThan(2300); }
    }
  });
});
