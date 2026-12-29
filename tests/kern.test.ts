import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Ergebnis } from '../src/core/store';
import { db, ersetzen, save } from '../src/core/store';
import { hash, ziehen } from '../src/core/inhalte';
import { saisonAktiv } from '../src/core/saison';
import { runden, schwierigkeit, timer, werte, ziel } from '../src/core/settings';
import { beenden, fortsetzen, gespeichert, istLetzte, makeG, S, starten, verlassen } from '../src/core/sitzung';
import type { GameModule, SettingDef } from '../src/core/types';
import { tippPunkte } from '../src/app/Tipp';
import { berechne } from '../src/app/Rangliste';

beforeEach(() => { localStorage.clear(); ersetzen({}); beenden(); });

describe('Tipp-Punkte', () => {
  it.each<[[number, number], [number, number], number]>([
    [[2, 1], [2, 1], 3], [[0, 0], [0, 0], 3], [[3, 2], [2, 1], 2], [[0, 1], [2, 3], 2],
    [[1, 1], [0, 0], 2], [[0, 0], [3, 3], 2], [[5, 0], [2, 1], 1], [[0, 4], [1, 2], 1],
    [[1, 0], [0, 1], 0], [[0, 0], [1, 0], 0], [[2, 0], [1, 1], 0], [[0, 1], [0, 0], 0],
  ])('Tipp %j bei %j gibt %i', (t, e, p) => expect(tippPunkte(t, e)).toBe(p));
});

const jetzt = new Date(2026, 5, 10, 20, 0).getTime(), gestern = new Date(2026, 5, 9, 23, 59).getTime();
const erg = (game: string, am: number, ...p: [string, number][]): Ergebnis => ({ game, am, punkte: p.map(([id, platz]) => ({ id, name: id.toUpperCase(), p: 1, platz })) });
describe('Rangliste', () => {
  const v = [erg('imposter', jetzt, ['a', 1], ['b', 1], ['c', 3], ['d', 4]), erg('bombe', gestern, ['c', 1], ['a', 2], ['b', 3])];
  it('zählt Siege, Rangpunkte und Spiele, geteilter Platz 1 zählt für alle', () => {
    expect(berechne(v).map(x => [x.id, x.platz, x.rp, x.siege, x.spiele])).toEqual([['a', 1, 5, 1, 2], ['b', 2, 4, 1, 2], ['c', 2, 4, 1, 2], ['d', 4, 0, 0, 1]]);
  });
  it('sortiert bei Punktgleichheit nach Siegen', () => {
    const l = berechne([erg('x', 1, ['a', 1]), erg('x', 2, ['b', 3]), erg('x', 3, ['b', 3]), erg('x', 4, ['b', 3])]);
    expect(l.map(x => [x.id, x.rp, x.siege, x.platz])).toEqual([['a', 3, 1, 1], ['b', 3, 0, 2]]);
  });
  it('filtert nach Spiel und Tag', () => {
    expect(berechne(v, { game: 'bombe' }, jetzt).map(x => x.id)).toEqual(['c', 'a', 'b']);
    expect(berechne(v, { heute: true }, jetzt).map(x => x.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(berechne(v, { heute: true, game: 'bombe' }, jetzt)).toEqual([]);
    expect(berechne([])).toEqual([]);
  });
});

describe('werte', () => {
  const defs: SettingDef[] = [runden(5, 20), ziel(), timer(60, 10, 300), schwierigkeit(), { key: 'imp', label: 'I', typ: 'zahl', std: 1, min: 1, max: n => Math.floor((n - 1) / 2) }];
  it('nimmt Standardwerte', () => expect(werte(defs, undefined, 5)).toEqual({ runden: 5, ziel: 0, timer: 60, schwierigkeit: 0, imp: 1 }));
  it('klemmt auf Grenzen, auch abhängig von der Spielerzahl', () => {
    expect(werte(defs, { runden: 99, ziel: -3, timer: 1, schwierigkeit: 7, imp: 9 }, 7)).toEqual({ runden: 20, ziel: 0, timer: 10, schwierigkeit: 0, imp: 3 });
    expect(werte(defs, { imp: 9 }, 3).imp).toBe(1);
  });
  it('ersetzt Unsinn durch den Standard', () => expect(werte(defs, { runden: NaN, timer: 'x' as any }, 5)).toMatchObject({ runden: 5, timer: 60 }));
});

const mini: GameModule<{ n: number; wort: string }, any> = {
  settings: [], regeln: ['a', 'b', 'c'], View: () => null,
  pakete: [
    { id: 'eins', name: 'Eins', items: [1, 2, 3, 4].map(i => ({ w: 'a' + i, d: 1 })) },
    { id: 'zwei', name: 'Zwei', items: [1, 2, 3].map(i => ({ w: 'b' + i, d: 3 })) },
  ],
  eigene: { felder: [{ key: 'w', label: 'Wort' }], bauen: f => f.w ? { w: f.w } : null, zeigen: t => t.w },
  start: g => ({ n: g.runde, wort: g.draw(1)[0].v.w }),
};
const worte = (k: { v: any }[]) => k.map(x => x.v.w);

describe('ziehen', () => {
  it('wiederholt nichts, bis der Vorrat leer ist, und beginnt dann neu', () => {
    const a = worte(ziehen('m', mini, 3, 0)), b = worte(ziehen('m', mini, 3, 0));
    expect(new Set([...a, ...b]).size).toBe(6);
    const c = worte(ziehen('m', mini, 3, 0));
    expect(new Set([...a, ...b, ...c]).size).toBe(7);
    expect(new Set(c).size).toBe(3);
    expect(db.benutzt.m.length).toBeLessThanOrEqual(7);
  });
  it('beachtet den Filter', () => {
    for (let i = 0; i < 5; i++) expect(ziehen('m', mini, 2, 0, t => t.w.startsWith('b')).every(k => k.paketId === 'zwei')).toBe(true);
  });
  it('liefert bei zu großem n jeden Eintrag genau einmal', () => {
    const k = worte(ziehen('m', mini, 50, 0));
    expect(k.length).toBe(7); expect(new Set(k).size).toBe(7);
  });
  it('beachtet Schwierigkeit, wenn genug da ist, sonst nicht', () => {
    for (let i = 0; i < 5; i++) expect(ziehen('m', mini, 3, 3).every(k => k.v.d === 3)).toBe(true);
    expect(ziehen('m', mini, 5, 3).length).toBe(5);
  });
  it('zieht nur aus aktiven Kategorien und mischt eigene dazu', () => {
    save(d => { d.pakete.m = { eins: false, zwei: false }; d.eigene.m = [{ id: 'x', f: { w: 'meins' } }]; });
    const [k] = ziehen('m', mini, 1, 0);
    expect(k.v.w).toBe('meins'); expect(k.paket).toBe('Eigene');
    expect(db.benutzt.m).toContain(hash(k.v));
  });
});

describe('saisonAktiv', () => {
  const am = (m: number, t: number) => new Date(2026, m - 1, t);
  it('geht über den Jahreswechsel', () => {
    for (const d of [am(11, 20), am(12, 31), am(1, 1), am(1, 6)]) expect(saisonAktiv('weihnachten', d)).toBe(true);
    for (const d of [am(11, 19), am(1, 7), am(7, 1)]) expect(saisonAktiv('weihnachten', d)).toBe(false);
    expect([am(12, 25), am(12, 26), am(1, 2), am(1, 3)].map(d => saisonAktiv('silvester', d))).toEqual([false, true, true, false]);
    expect([am(5, 31), am(6, 1), am(8, 31), am(9, 1)].map(d => saisonAktiv('sommer', d))).toEqual([false, true, true, false]);
  });
});

describe('Sitzung', () => {
  const leute = ['a', 'b', 'c'].map(id => ({ id, name: id.toUpperCase() }));
  it('startet, sichert, setzt fort, zählt weiter und erkennt die letzte Runde', () => {
    starten('m', mini, leute, { runden: 3, ziel: 0 });
    expect(S!.runde).toBe(1); expect(S!.state.n).toBe(1); expect(gespeichert()?.gameId).toBe('m');
    let g = makeG(mini); g.punkt(['a', 'b'], 2); g.setUi('schritt', 2);
    const vor = JSON.stringify(S);
    verlassen(); expect(S).toBeNull();
    fortsetzen(); expect(JSON.stringify(S)).toBe(vor);
    g = makeG(mini); expect(g.ui('schritt', 0)).toBe(2); expect(g.istLetzte()).toBe(false);
    g.weiter(); expect(S!.runde).toBe(2); expect(S!.state.n).toBe(2); expect(g.ui('schritt', 0)).toBe(0); expect(g.rundenPunkte).toEqual({}); expect(g.scores.a).toBe(2);
    g.weiter(); expect(g.istLetzte()).toBe(true);
    g.weiter(); expect(S!.phase).toBe('ende');
    expect(db.verlauf).toHaveLength(1); expect(db.verlauf[0].punkte.map(x => x.platz)).toEqual([1, 1, 3]);
    g.ende(); expect(db.verlauf).toHaveLength(1);
  });
  it('beendet beim Punkteziel', () => {
    starten('m', mini, leute, { runden: 10, ziel: 5 });
    expect(istLetzte(S!)).toBe(false); makeG(mini).punkt('c', 5); expect(istLetzte(S!)).toBe(true);
  });
  it('ignoriert kaputte Spielstände', () => {
    for (const x of ['{kaputt', 'null', '{"v":1}', '42']) { localStorage.setItem('splashh1:spiel', x); expect(gespeichert()).toBeNull(); expect(fortsetzen()).toBeNull(); }
  });
});

describe('kaputter Speicher', () => {
  afterEach(() => { vi.restoreAllMocks(); vi.resetModules(); });
  it.each(['{nicht json', 'null', '"text"', '[1,2]', '{"spieler":5,"opt":"x","dabei":{},"tipp":null}'])('lädt Standardwerte bei %s', async roh => {
    localStorage.setItem('splashh1', roh); vi.resetModules();
    const s = await import('../src/core/store');
    expect(s.db.spieler).toEqual([]); expect(s.db.dabei).toEqual([]); expect(s.db.opt.ton).toBe(true); expect(s.db.tipp.runden).toEqual([]);
  });
  it('stürzt nicht ab, wenn Schreiben scheitert', () => {
    vi.spyOn(Object.getPrototypeOf(localStorage), 'setItem').mockImplementation(() => { throw new Error('voll'); });
    expect(() => { save(d => { d.favoriten = ['x']; }); starten('m', mini, [{ id: 'a', name: 'A' }], {}); }).not.toThrow();
    expect(db.favoriten).toEqual(['x']);
  });
});
