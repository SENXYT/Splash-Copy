import { describe, expect, it } from 'vitest';
import { anzahlParteien, dran, GELD, machbar, nehmbar, PLAETZE, waehlbar } from '../src/games/draft/logik';
import { AUSHILFEN, MAERKTE } from '../src/games/draft/markt';
import { pakete } from '../src/games/draft/inhalt';

const summe = (p: number[], t: number[]) => t.reduce((a, i) => a + p[i], 0);
/** fester Zufall, damit Fehler wiederholbar sind */
const zufall = (saat: number) => () => (saat = (saat * 48271) % 2147483647) / 2147483647;

describe('Budget-Draft Inhalte', () => {
  it('hat 14 Märkte mit je 16 Figuren und gültigen Preisen', () => {
    const m = Object.values(MAERKTE); expect(m.length).toBeGreaterThanOrEqual(14);
    for (const x of m) expect(x.length).toBe(16);
    const alle = [...m.flat(), ...AUSHILFEN]; expect(alle.length).toBeGreaterThanOrEqual(220);
    for (const f of alle) { expect(f.p).toBeGreaterThanOrEqual(1); expect(f.p).toBeLessThanOrEqual(9); expect(f.s.length).toBeGreaterThan(5); expect(Number.isInteger(f.p)).toBe(true); }
    expect(new Set(alle.map(f => f.n)).size).toBe(alle.length);
  });
  it('jeder Auftrag zeigt auf einen Markt, je Markt 7 oder 8 ohne Saison', () => {
    const fest = pakete.filter(p => !p.saison).flatMap(p => p.items);
    for (const a of pakete.flatMap(p => p.items)) expect(MAERKTE[a.markt]).toBeDefined();
    for (const k of Object.keys(MAERKTE)) { const n = fest.filter(a => a.markt === k).length; expect(n).toBeGreaterThanOrEqual(7); expect(n).toBeLessThanOrEqual(8); }
  });
});

describe('Freier Markt', () => {
  it('sperrt, womit man nicht mehr auf vier käme', () => {
    const p = [9, 9, 9, 1, 1, 1];
    expect(waehlbar(p, [])).toEqual([true, true, true, true, true, true]);
    expect(waehlbar(p, [0])).toEqual([false, true, true, true, true, true]);
    expect(waehlbar(p, [0, 1])).toEqual([false, false, false, true, true, true]);
    expect(waehlbar(p, [0, 1, 3, 4])).toEqual([false, false, false, false, false, false]);
    expect(waehlbar([9, 9, 9, 9], [])).toEqual([false, false, false, false]);
  });
  it('führt in jedem Markt immer zu genau vier Karten im Budget', () => {
    const r = zufall(7);
    for (const m of Object.values(MAERKTE)) for (let v = 0; v < 200; v++) {
      const p = m.map(f => f.p), t: number[] = [];
      while (t.length < PLAETZE) {
        const w = waehlbar(p, t).flatMap((ok, i) => ok ? [i] : []); expect(w.length).toBeGreaterThan(0);
        // mal wahllos, mal immer das Teuerste
        t.push(v % 2 ? w[Math.floor(r() * w.length)] : w.sort((a, b) => p[b] - p[a])[0]);
      }
      expect(summe(p, t)).toBeLessThanOrEqual(GELD); expect(new Set(t).size).toBe(4);
    }
  });
});

describe('Wer zuerst kommt', () => {
  it('Schlange geht hin und zurück', () => { expect([0, 1, 2, 3, 4, 5, 6, 7].map(z => dran(z, 3))).toEqual([0, 1, 2, 2, 1, 0, 0, 1]); });
  it('erkennt, ob es für alle noch reicht', () => {
    expect(machbar([5, 5, 5, 5], [{ geld: 10, offen: 2 }, { geld: 10, offen: 2 }])).toBe(true);
    expect(machbar([9, 9, 1, 1], [{ geld: 10, offen: 2 }, { geld: 10, offen: 2 }])).toBe(true);
    expect(machbar([9, 9, 1, 1], [{ geld: 18, offen: 2 }, { geld: 2, offen: 2 }])).toBe(true);
    expect(machbar([9, 9, 1, 1], [{ geld: 17, offen: 2 }, { geld: 3, offen: 2 }])).toBe(false);
    expect(machbar([1], [{ geld: 20, offen: 2 }])).toBe(false);
  });
  it('bleibt mit 2 bis 6 Parteien in jedem Markt nie stecken', () => {
    const r = zufall(11);
    for (const m of Object.values(MAERKTE)) for (let parteien = 2; parteien <= 6; parteien++) for (let v = 0; v < 6; v++) {
      const p = [...m, ...AUSHILFEN].map(f => f.p), picks: number[][] = Array.from({ length: parteien }, () => []);
      for (let z = 0; z < parteien * PLAETZE; z++) {
        const t = dran(z, parteien), w = nehmbar(p, picks, t).flatMap((ok, i) => ok ? [i] : []); expect(w.length).toBeGreaterThan(0);
        w.sort((a, b) => p[b] - p[a]); picks[t].push(v % 3 === 0 ? w[0] : v % 3 === 1 ? w[w.length - 1] : w[Math.floor(r() * w.length)]);
      }
      for (const t of picks) { expect(t.length).toBe(4); expect(summe(p, t)).toBeLessThanOrEqual(GELD); }
      expect(new Set(picks.flat()).size).toBe(parteien * 4);
    }
  });
});

describe('Parteien', () => {
  it('automatisch ab 7 Leuten Teams von 2 bis 4', () => {
    for (let n = 3; n <= 20; n++) { const k = anzahlParteien(n, 0, false); if (n <= 6) expect(k).toBe(n); else { expect(Math.floor(n / k)).toBeGreaterThanOrEqual(2); expect(Math.ceil(n / k)).toBeLessThanOrEqual(4); } expect(anzahlParteien(n, 0, true)).toBeLessThanOrEqual(6); }
  });
  it('hat nie weniger als zwei und offen nie mehr als sechs', () => { for (let n = 3; n <= 20; n++) for (const w of [0, 1, 2, 3, 4]) { expect(anzahlParteien(n, w, false)).toBeGreaterThanOrEqual(2); expect(anzahlParteien(n, w, true)).toBeLessThanOrEqual(6); } });
});
