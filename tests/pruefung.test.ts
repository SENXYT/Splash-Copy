import { beforeEach, describe, expect, it } from 'vitest';
import { makeG, S, starten } from '../src/core/sitzung';
import { ladeSpiel } from '../src/games';
import { save } from '../src/core/store';
import { ziehen } from '../src/core/inhalte';
import { werte } from '../src/core/settings';
const leute = (n: number) => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'N' + i }));
const los = async (id: string, n: number, opt: Record<string, number> = {}) => { const m = await ladeSpiel(id); starten(id, m, leute(n), { ...werte(m.settings, {}, n), ...opt }); return { m, g: makeG(m) }; };
const nur = async (id: string, an: string) => { const m = await ladeSpiel(id); save(d => { d.pakete[id] = Object.fromEntries([...(m.pakete ?? []).map(p => [p.id, p.id === an]), ['eigene', an === 'eigene']]); }); };
beforeEach(() => save(d => { d.pakete = {}; d.eigene = {}; d.benutzt = {}; }));

describe('Funde der Prüfung', () => {
  it('Scharade: beide Teams gleich oft dran, über Runden gerecht verteilt', async () => {
    for (const n of [3, 5, 9, 11, 20]) {
      const { g } = await los('scharade', n, { teams: 2, runden: 5 }); const doppelt = new Set<string>();
      for (let r = 0; r < 3; r++) { const s = S!.state, zahl = s.teams.map((t: string[]) => s.reihe.filter((x: string) => t.includes(x)).length); expect(zahl[0]).toBe(zahl[1]); expect(new Set(s.reihe).size).toBe(n); const z = s.reihe.filter((x: string, i: number) => s.reihe.indexOf(x) !== i); if (z[0]) doppelt.add(z[0]); g.weiter(); }
      if (n % 2 && n > 5) expect(doppelt.size).toBe(3);
    }
  });
  it('Fragen: nur Quatsch gewählt bleibt Quatsch', async () => {
    await nur('fragen', 'quatsch'); const { g } = await los('fragen', 4, { tiefe: 0, runden: 20 });
    for (let i = 0; i < 20; i++) { expect(JSON.stringify(S!.state)).toContain('Quatsch'); g.weiter(); }
  });
  it('Spion: eigene Orte stehen alle in der Liste', async () => {
    save(d => { d.eigene.spion = ['Proberaum', 'Omas Garten', 'Baumhaus', 'Schulhof X'].map((o, i) => ({ id: 'e' + i, f: { o, r: 'A, B, C, D' } })); });
    await nur('spion', 'eigene'); await los('spion', 5); const l: string[] = S!.state.liste; for (const o of ['Proberaum', 'Omas Garten', 'Baumhaus', 'Schulhof X']) expect(l).toContain(o);
  });
  it('Abgewählte und Saison-Kategorien kommen erst, wenn sonst nichts da ist', async () => {
    save(d => { d.eigene.zeichnen = Array.from({ length: 30 }, (_, i) => ({ id: 'e' + i, f: { w: 'Eigenes ' + i } })); }); await nur('zeichnen', 'eigene'); const m = await ladeSpiel('zeichnen');
    for (let i = 0; i < 60; i++) for (const k of ziehen('zeichnen', m, 1, 0)) expect(k.paketId).toBe('eigene');
  });
});
