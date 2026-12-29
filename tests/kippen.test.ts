import { describe, expect, it } from 'vitest';
import { kippSchritt, kippStart, neigung, type Aktion, type Kipp } from '../src/games/scharade/kippen';

/* Messwerte je Haltung: [beta, gamma] bei gegebener Neigung p (+ = Bildschirm zur Decke) */
const lage = {
  hoch: (p: number) => neigung(90 - p, 0),
  querLinks: (p: number) => p >= 0 ? neigung(0, -(90 - p)) : neigung(180, 90 + p),
  querRechts: (p: number) => p >= 0 ? neigung(0, 90 - p) : neigung(180, -(90 + p)),
};
/** Haltungen nacheinander für je n Messwerte, liefert die ausgelösten Aktionen */
function lauf(f: (p: number) => number, folge: number[], n = 12, rauschen = 0) {
  let k: Kipp = kippStart(), i = 0; const aus: Aktion[] = [];
  for (const p of folge) for (let x = 0; x < n; x++) { const r = rauschen * Math.sin(i++ * 2.7); const [neu, a] = kippSchritt(k, f(p + r)); k = neu; if (a) aus.push(a); }
  return aus;
}

describe('neigung', () => {
  it('ist in allen Haltungen gleich', () => {
    for (const f of Object.values(lage)) for (const p of [-60, -30, 0, 30, 60]) expect(f(p)).toBeCloseTo(p, 5);
  });
});
describe.each(Object.entries(lage))('Kippen %s', (_, f) => {
  it('nach unten ist richtig, nach oben weiter', () => { expect(lauf(f, [0, -60, 0, 60, 0])).toEqual(['richtig', 'weiter']); });
  it('löst beim Halten nicht doppelt aus', () => { expect(lauf(f, [0, -60, -60, -70, -60], 30)).toEqual(['richtig']); });
  it('löst erst nach Rückkehr zur Mitte wieder aus', () => {
    expect(lauf(f, [0, -60, -30, -60])).toEqual(['richtig']);
    expect(lauf(f, [0, -60, 0, -60])).toEqual(['richtig', 'richtig']);
  });
  it('ignoriert Rauschen und kleine Bewegungen', () => { expect(lauf(f, [0, 20, -20, 25, -25, 0], 40, 8)).toEqual([]); });
  it('kalibriert auf eine schiefe Ausgangslage', () => { expect(lauf(f, [25, -25, 25, 75, 25])).toEqual(['richtig', 'weiter']); });
});
describe('Sonderfälle', () => {
  it('ein einzelner Ausreißer löst nicht aus', () => {
    let k = kippStart(); for (let i = 0; i < 10; i++) k = kippSchritt(k, 0)[0];
    const [k2, a] = kippSchritt(k, -80); expect(a).toBeNull(); expect(kippSchritt(k2, 0)[1]).toBeNull();
  });
  it('kalibriert nicht, solange das Gerät flach liegt oder wackelt', () => {
    let k = kippStart(); for (let i = 0; i < 20; i++) k = kippSchritt(k, 85)[0];
    expect(k.mitte).toBeNull();
    for (let i = 0; i < 20; i++) k = kippSchritt(k, i % 2 ? 30 : -30)[0];
    expect(k.mitte).toBeNull();
    for (let i = 0; i < 8; i++) k = kippSchritt(k, 5)[0];
    expect(k.mitte).toBeCloseTo(5);
  });
  it('überspringt fehlende Werte', () => { const k = kippStart(); expect(kippSchritt(k, NaN)[0]).toBe(k); });
});
