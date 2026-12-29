import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as L from '../src/games/werwolf/logik';
import { NIEMAND, type Optionen, type Rolle, type WS } from '../src/games/werwolf/logik';

/** Zufall mit Startwert, damit Fehler wiederholbar sind */
const wuerfel = (a: number) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mischer = (z: () => number) => <X>(a: readonly X[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const ids = (n: number) => Array.from({ length: n }, (_, i) => 'p' + (i + 1));
const ALLE: Optionen = { woelfe: 0, seherin: 1, hexe: 1, jaeger: 1, beschuetzer: 1, amor: 1 }, KEINE: Optionen = { woelfe: 0, seherin: 0, hexe: 0, jaeger: 0, beschuetzer: 0, amor: 0 };
const zahl = (l: string[], r: string) => l.filter(x => x === r).length;
/** Dorf mit fester Verteilung, bereit für Nacht 1. Namen: p1, p2, ... in dieser Reihenfolge */
function dorf(rollen: Rolle[], mehr: Partial<WS> = {}): WS {
  const i = ids(rollen.length), s = L.neuesSpiel(i, KEINE, a => [...a]);
  return { ...L.nachtBeginn(s), rollen: Object.fromEntries(i.map((id, x) => [id, rollen[x]])), schon: false, ...mehr };
}
/** Spult bis zum Handlungsteil des Schritts vor (oder bis die Nacht vorbei ist) */
function zu(s: WS, x: L.Schritt): WS { for (let i = 0; i < 40 && s.phase === 'nacht'; i++) { if (L.schrittVon(s) === x && s.teil === 'tun') return s; s = L.weiterTeil(s, () => 0); } return s; }
const bisMorgen = (s: WS) => { for (let i = 0; i < 40 && s.phase === 'nacht'; i++) s = L.weiterTeil(s, () => 0); return s; };
const tot = (s: WS) => [...s.tot].sort();
const urteil = (s: WS, id: string) => L.nachTod(L.entscheiden({ ...s, phase: 'wahl' }, [id]));

describe('Aufstellung', () => {
  it('passt für 3 bis 20 Leute in allen Einstellungen', () => {
    for (let n = 3; n <= 20; n++) for (let w = 0; w <= 12; w++) for (let m = 0; m < 32; m++) {
      const o = { woelfe: w, seherin: m & 1, hexe: m >> 1 & 1, jaeger: m >> 2 & 1, beschuetzer: m >> 3 & 1, amor: m >> 4 & 1 }, a = L.aufstellung(n, o), wolf = zahl(a.liste, 'wolf');
      expect(a.liste).toHaveLength(n); expect(wolf).toBeGreaterThanOrEqual(1); expect(wolf).toBeLessThan(n - wolf); if (w) expect(wolf).toBe(Math.min(w, L.maxWoelfe(n)));
      expect(zahl(a.liste, 'dorf')).toBeGreaterThanOrEqual(1);
      for (const r of L.WICHTIG) { expect(zahl(a.liste, r)).toBe(o[r] && !a.fehlt.includes(r) ? 1 : 0); if (a.fehlt.includes(r)) expect(o[r]).toBe(1); }
      expect(L.aufstellung(n, o)).toEqual(a);
    }
  });
  it('kürzt verständlich: 3 Leute sind Wolf, Seherin, Dorfbewohner', () => {
    expect(L.aufstellung(3, ALLE)).toEqual({ liste: ['wolf', 'seherin', 'dorf'], fehlt: ['hexe', 'jaeger', 'beschuetzer', 'amor'], schon: true });
    expect(L.aufstellung(5, ALLE).liste).toEqual(['wolf', 'seherin', 'hexe', 'jaeger', 'dorf']);
    expect(L.aufstellung(3, { ...KEINE, jaeger: 1 }).liste).toEqual(['wolf', 'jaeger', 'dorf']);
  });
  it('wählt eine sinnvolle Zahl Wölfe', () => expect([3, 6, 7, 11, 12, 16, 17, 20].map(n => zahl(L.aufstellung(n, ALLE).liste, 'wolf'))).toEqual([1, 1, 2, 2, 3, 3, 4, 4]));
  it('verteilt zufällig: jede Person wird mal Wolf', () => {
    const z = wuerfel(7);
    for (const n of [3, 8, 20]) {
      const wolf: Record<string, number> = {};
      for (let i = 0; i < 1500; i++) { const s = L.neuesSpiel(ids(n), ALLE, mischer(z)); expect(Object.keys(s.rollen).sort()).toEqual(ids(n).sort()); for (const id of L.mit(s, 'wolf')) wolf[id] = (wolf[id] ?? 0) + 1; }
      const soll = 1500 * zahl(L.aufstellung(n, ALLE).liste, 'wolf') / n; for (const id of ids(n)) { expect(wolf[id]).toBeGreaterThan(soll * .7); expect(wolf[id]).toBeLessThan(soll * 1.3); }
    }
  });
  it('ist reines JSON', () => { const s = L.neuesSpiel(ids(9), ALLE, a => [...a]); expect(JSON.parse(JSON.stringify(s))).toEqual(s); });
});

describe('Ablauf der Nacht', () => {
  const R: Rolle[] = ['wolf', 'wolf', 'seherin', 'hexe', 'jaeger', 'beschuetzer', 'amor', 'dorf', 'dorf'];
  it('ruft in fester Reihenfolge auf, Amor nur in der ersten Nacht', () => {
    const s = dorf(R);
    expect(L.nachtFolge(s)).toEqual(['einschlafen', 'amor', 'liebende', 'einschlafen', 'beschuetzer', 'werwoelfe', 'seherin', 'hexe']);
    expect(L.nachtFolge({ ...s, nr: 2 })).toEqual(['einschlafen', 'beschuetzer', 'werwoelfe', 'seherin', 'hexe']);
    expect(L.nachtFolge(dorf(['wolf', 'dorf', 'dorf', 'dorf']))).toEqual(['einschlafen', 'werwoelfe']);
  });
  it('ruft tote Rollen genauso auf wie lebende, nur ohne Handlung', () => {
    const spur = (s: WS) => { const l: string[] = []; for (let i = 0; i < 60 && s.phase === 'nacht'; i++) { const x = L.schrittVon(s); l.push(`${x}-${s.teil}`); if (s.teil === 'tun') { expect(s.warte).toBeGreaterThanOrEqual(6); expect(s.warte).toBeLessThanOrEqual(14); } s = L.weiterTeil(s, Math.random); } return l; };
    const leb = dorf(R, { nr: 2 }), t = dorf(R, { nr: 2, tot: ['p3', 'p4', 'p6'] });
    expect(spur(t)).toEqual(spur(leb));
    for (const x of ['seherin', 'hexe', 'beschuetzer'] as const) { expect(zu(leb, x).fertig).toBe(false); expect(zu(t, x).fertig).toBe(true); }
    expect(zu(t, 'werwoelfe').fertig).toBe(false);
  });
  it('gibt der Hexe ohne Tränke nichts zu tun, ruft sie aber auf', () => {
    const s = zu(dorf(R, { nr: 2, heil: false, gift: false }), 'hexe'); expect(s.phase).toBe('nacht'); expect(s.fertig).toBe(true);
    expect(zu(dorf(R, { nr: 2, heil: false }), 'hexe').fertig).toBe(false);
  });
  it('lässt nur die aufgerufene Rolle und nur einmal handeln', () => {
    const s = zu(dorf(R), 'seherin'); expect(L.reissen(s, 'p8')).toBe(s); expect(L.schuetzen(s, 'p8')).toBe(s); expect(L.hexen(s, { gift: 'p8' })).toBe(s);
    const g = L.sehen(s, 'p1'); expect(g.gesehen).toBe('p1'); expect(L.sehen(g, 'p2')).toBe(g);
    const w = L.reissen(zu(dorf(R), 'werwoelfe'), 'p8'); expect(L.reissen(w, 'p9')).toBe(w);
    expect(L.reissen(zu(dorf(R, { tot: ['p8'] }), 'werwoelfe'), 'p8').opfer).toBe(null);
  });
  it('ruft nach einer Unterbrechung noch einmal auf und behält Erledigtes', () => {
    const w = L.reissen(zu(dorf(R), 'werwoelfe'), 'p8'), n = L.nochmalAufrufen(w); expect(n.teil).toBe('auf'); const d = L.weiterTeil(n, () => 0); expect([d.teil, d.fertig, d.opfer]).toEqual(['tun', true, 'p8']);
  });
  it('bewacht nie zweimal nacheinander dieselbe Tür', () => {
    let s = L.schuetzen(zu(dorf(R), 'beschuetzer'), 'p8'); expect(s.schutz).toBe('p8');
    s = zu(L.nachtBeginn(bisMorgen(s)), 'beschuetzer'); expect(L.schuetzen(s, 'p8')).toBe(s); s = L.schuetzen(s, 'p9'); expect(s.schutz).toBe('p9');
    s = zu(L.nachtBeginn(bisMorgen(s)), 'beschuetzer'); expect(L.schuetzen(s, 'p8').schutz).toBe('p8');
  });
  it('Schonnacht: bei 3 Leuten stirbt in der ersten Nacht niemand, danach geht es normal weiter', () => {
    let s = L.nachtBeginn(L.neuesSpiel(ids(3), ALLE, a => [...a])); expect(L.schonnacht(s)).toBe(true);
    s = zu(s, 'werwoelfe'); expect(L.reissen(s, 'p2')).toBe(s); s = L.augenZu(s); s = bisMorgen(s); expect([s.phase, s.tot.length]).toEqual(['morgen', 0]); s = L.nachTod(s); expect(s.phase).toBe('diskussion');
    expect(urteil(s, 'p1').sieg).toBe('dorf'); expect(urteil(s, 'p2').sieg).toBe('woelfe');
    const n = urteil(s, NIEMAND); expect([n.phase, n.nr]).toEqual(['nacht', 2]); expect(L.nachTod(bisMorgen(L.reissen(zu(n, 'werwoelfe'), 'p3'))).sieg).toBe('woelfe');
    const h = zu(dorf(['wolf', 'hexe', 'dorf'], { schon: true }), 'hexe'), h2 = L.hexen(h, { gift: 'p1' }); expect([h2.gift, h2.vergiftet, h2.fertig]).toEqual([true, null, true]);
  });
});

describe('Schutz, Heilung, Gift', () => {
  const R: Rolle[] = ['wolf', 'hexe', 'beschuetzer', 'dorf', 'dorf', 'dorf', 'dorf'];
  const nacht = (o: { schutz?: string; opfer: string; heilen?: boolean; gift?: string }) => {
    let s = zu(dorf(R), 'beschuetzer'); if (o.schutz) s = L.schuetzen(s, o.schutz); s = L.reissen(zu(s, 'werwoelfe'), o.opfer); return bisMorgen(L.hexen(zu(s, 'hexe'), { heilen: o.heilen, gift: o.gift ?? null }));
  };
  it.each([
    [{ opfer: 'p4' }, ['p4']], [{ opfer: 'p4', schutz: 'p4' }, []], [{ opfer: 'p4', schutz: 'p5' }, ['p4']], [{ opfer: 'p4', heilen: true }, []], [{ opfer: 'p4', heilen: true, schutz: 'p4' }, []],
    [{ opfer: 'p4', gift: 'p5' }, ['p4', 'p5']], [{ opfer: 'p4', heilen: true, gift: 'p5' }, ['p5']], [{ opfer: 'p4', heilen: true, gift: 'p4' }, ['p4']], [{ opfer: 'p4', gift: 'p4' }, ['p4']],
    [{ opfer: 'p4', schutz: 'p5', gift: 'p5' }, ['p4', 'p5']], [{ opfer: 'p2', heilen: true }, []], [{ opfer: 'p2', gift: 'p1' }, ['p1', 'p2']], [{ opfer: 'p1' }, ['p1']],
  ])('%j', (o, soll) => { const s = nacht(o); expect(s.phase).toBe('morgen'); expect(tot(s)).toEqual(soll); expect(s.neu.map(x => x.id)).toEqual(s.tot); });
  it('verbraucht jeden Trank genau einmal', () => {
    let s = nacht({ opfer: 'p4', heilen: true, gift: 'p5' }); expect([s.heil, s.gift]).toEqual([false, false]);
    s = L.nachtBeginn(s); s = L.reissen(zu({ ...s, heil: false, gift: true }, 'werwoelfe'), 'p4'); s = L.hexen(zu(s, 'hexe'), { heilen: true }); expect(s.geheilt).toBe(false); expect(tot(bisMorgen(s))).toEqual(['p4', 'p5']);
    const u = nacht({ opfer: 'p4' }); expect([u.heil, u.gift]).toEqual([true, true]);
  });
  it('verrät durch die Reihenfolge nicht, wer vergiftet wurde', () => { expect(nacht({ opfer: 'p6', gift: 'p4' }).neu).toEqual(nacht({ opfer: 'p4', gift: 'p6' }).neu); });
});

describe('Jäger und Liebende', () => {
  const R: Rolle[] = ['wolf', 'wolf', 'jaeger', 'dorf', 'dorf', 'dorf', 'dorf', 'dorf'];
  const reisst = (s: WS, id: string) => L.nachTod(bisMorgen(L.reissen(zu(s, 'werwoelfe'), id)));
  it('Jäger schießt nach Tod in der Nacht, danach ist Tag', () => { let s = reisst(dorf(R), 'p3'); expect(s.phase).toBe('jaeger'); expect(L.schiessen(s, 'p3')).toBe(s); s = L.schiessen(s, 'p1'); expect([s.phase, tot(s)]).toEqual(['schuss', ['p1', 'p3']]); s = L.nachTod(s); expect(s.phase).toBe('diskussion'); });
  it('Jäger schießt nach dem Urteil, danach ist Nacht', () => { let s = urteil(dorf(R), 'p3'); expect(s.phase).toBe('jaeger'); s = L.nachTod(L.schiessen(s, 'p4')); expect([s.phase, s.nr]).toEqual(['nacht', 2]); });
  it('Jäger darf danebenschießen, aber nur einmal schießen', () => { let s = L.schiessen(reisst(dorf(R), 'p3'), null); expect([s.phase, s.schuss, s.neu]).toEqual(['diskussion', true, []]); s = urteil(s, 'p4'); expect(s.phase).toBe('nacht'); });
  it('Liebeskummer: beide sterben, Grund steht dabei', () => { const s = bisMorgen(L.reissen(zu(dorf(R, { liebe: ['p4', 'p5'] }), 'werwoelfe'), 'p5')); expect(s.neu).toEqual([{ id: 'p5', kummer: false }, { id: 'p4', kummer: true }]); });
  it('Kette: Opfer, Kummer des Jägers, Schuss', () => { let s = reisst(dorf(R, { liebe: ['p4', 'p3'] }), 'p4'); expect([s.phase, tot(s)]).toEqual(['jaeger', ['p3', 'p4']]); s = L.nachTod(L.schiessen(s, 'p1')); expect([s.phase, s.tot.length]).toEqual(['diskussion', 3]); });
  it('Kette: Jäger trifft eine liebende Person', () => { let s = reisst(dorf(R, { liebe: ['p1', 'p4'] }), 'p3'); s = L.schiessen(s, 'p4'); expect(s.neu).toEqual([{ id: 'p4', kummer: false }, { id: 'p1', kummer: true }]); expect(L.nachTod(s).phase).toBe('diskussion'); });
  it('Schuss entscheidet vor der Siegprüfung', () => { // Gleichstand nach dem Biss, aber der Jäger trifft den letzten Wolf
    const s = reisst(dorf(['wolf', 'jaeger', 'dorf']), 'p2'); expect(s.phase).toBe('jaeger'); expect(L.nachTod(L.schiessen(s, 'p1')).sieg).toBe('dorf'); expect(L.nachTod(L.schiessen(s, 'p3')).sieg).toBe('woelfe'); expect(L.schiessen(s, null).sieg).toBe('woelfe');
  });
  it('kein Schuss mehr, wenn kein Wolf übrig ist', () => { const s = urteil(dorf(['wolf', 'jaeger', 'dorf', 'dorf'], { liebe: ['p1', 'p2'] }), 'p1'); expect([s.phase, s.sieg]).toEqual(['ende', 'dorf']); });
  it('Amor verliebt genau zwei verschiedene Lebende', () => { const s = zu(dorf(['wolf', 'amor', 'dorf', 'dorf']), 'amor'); expect(L.verlieben(s, 'p3', 'p3')).toBe(s); expect(L.verlieben(s, 'p2', 'p1').liebe).toEqual(['p2', 'p1']); });
});

describe('Sieg und Punkte', () => {
  const x = (r: Rolle[], t: string[], m: Partial<WS> = {}) => L.sieg(dorf(r, { tot: t, ...m }));
  it('Dorf, Wölfe, niemand', () => {
    expect(x(['wolf', 'dorf', 'dorf'], ['p1'])).toBe('dorf'); expect(x(['wolf', 'dorf', 'dorf'], [])).toBe(null); expect(x(['wolf', 'dorf', 'dorf'], ['p2'])).toBe('woelfe');
    expect(x(['wolf', 'wolf', 'dorf', 'dorf', 'dorf'], ['p5'])).toBe('woelfe'); expect(x(['wolf', 'dorf'], ['p2'])).toBe('woelfe'); expect(x(['wolf', 'dorf', 'dorf'], ['p1', 'p2', 'p3'])).toBe('niemand');
  });
  it('Gleichstand ist offen, solange Hexe mit Gift oder Jäger lebt', () => {
    expect(x(['wolf', 'hexe', 'dorf'], ['p3'])).toBe(null); expect(x(['wolf', 'hexe', 'dorf'], ['p3'], { gift: false })).toBe('woelfe'); expect(x(['wolf', 'hexe', 'dorf'], ['p2'])).toBe('woelfe');
    expect(x(['wolf', 'jaeger', 'dorf'], ['p3'])).toBe(null); expect(x(['wolf', 'jaeger', 'dorf'], ['p2'], { schuss: true })).toBe('woelfe'); expect(x(['wolf', 'jaeger', 'hexe'], ['p2', 'p3'])).toBe('woelfe');
  });
  it('Liebende gewinnen nur gemischt und nur zu zweit', () => {
    expect(x(['wolf', 'dorf', 'dorf'], ['p3'], { liebe: ['p1', 'p2'] })).toBe('liebende'); expect(x(['wolf', 'dorf', 'dorf', 'dorf'], ['p3'], { liebe: ['p1', 'p2'] })).toBe(null);
    expect(x(['wolf', 'wolf', 'dorf'], [], { liebe: ['p1', 'p3'] })).toBe(null); expect(x(['wolf', 'dorf', 'dorf'], ['p1'], { liebe: ['p2', 'p3'] })).toBe('dorf'); expect(x(['wolf', 'wolf', 'dorf'], ['p3'], { liebe: ['p1', 'p2'] })).toBe('woelfe');
  });
  it('Punkte: 3 für die Seite, 1 fürs Überleben', () => {
    const p = (r: Rolle[], m: Partial<WS>) => L.punkte(dorf(r, m));
    expect(p(['wolf', 'dorf', 'seherin'], { tot: ['p1', 'p2'], sieg: 'dorf' })).toEqual({ p2: 3, p3: 4 }); expect(p(['wolf', 'wolf', 'dorf'], { tot: ['p3', 'p1'], sieg: 'woelfe' })).toEqual({ p1: 3, p2: 4 });
    expect(p(['wolf', 'dorf', 'dorf'], { tot: ['p3'], liebe: ['p1', 'p2'], sieg: 'liebende' })).toEqual({ p1: 4, p2: 4 }); expect(p(['wolf', 'dorf', 'dorf'], { tot: ['p1', 'p2'], liebe: ['p1', 'p2'], sieg: 'dorf' })).toEqual({ p3: 4 }); expect(p(['wolf', 'dorf'], { tot: ['p1', 'p2'], sieg: 'niemand' })).toEqual({});
  });
});

describe('Abstimmung', () => {
  const s = dorf(['wolf', 'dorf', 'dorf', 'dorf', 'dorf', 'dorf'], { phase: 'wahl' });
  it('zählt und erkennt Gleichstand', () => { expect(L.zaehlen({ a: 'p1', b: 'p1', c: 'p2' })).toEqual({ zahl: { p1: 2, p2: 1 }, vorn: ['p1'] }); expect(L.zaehlen({ a: 'p1', b: NIEMAND }).vorn).toEqual(['p1', NIEMAND]); expect(L.zaehlen({}).vorn).toEqual([]); });
  it('Gleichstand führt einmal zur Stichwahl, danach zu keinem Urteil', () => {
    const a = L.entscheiden(s, ['p1', 'p2']); expect([a.phase, a.stich, a.tot]).toEqual(['wahl', ['p1', 'p2'], []]); const b = L.entscheiden(a, ['p1', 'p2']); expect([b.phase, b.neu]).toEqual(['urteil', []]); expect(L.nachTod(b).nr).toBe(2); expect(L.nachTod(b).stich).toBe(null); expect(L.entscheiden(a, ['p2']).tot).toEqual(['p2']);
  });
  it('niemand ist wählbar', () => { const a = L.entscheiden(s, [NIEMAND]); expect([a.phase, a.tot]).toEqual(['urteil', []]); expect(L.entscheiden(s, [])).toBe(s); });
});

describe('Komplette Zufallsspiele', () => {
  it('enden immer mit einem gültigen Sieger und halten alle Regeln ein', () => {
    const ausgang: Record<string, number> = {};
    for (let nr = 0; nr < 6000; nr++) {
      const z = wuerfel(nr), n = 3 + nr % 18, w = <X>(a: X[]) => a[Math.floor(z() * a.length)], o: Optionen = { woelfe: Math.floor(z() * 5), seherin: +(z() < .7), hexe: +(z() < .7), jaeger: +(z() < .7), beschuetzer: +(z() < .7), amor: +(z() < .7) };
      let s = L.neuesSpiel(ids(n), o, mischer(z)), schritte = 0, folge = ''; s = L.nachtBeginn(s);
      while (s.phase !== 'ende') {
        if (++schritte > 4000) throw new Error(`Spiel ${nr} endet nicht`);
        const l = L.lebende(s), vor = s, wer = w(l);
        expect(new Set(s.tot).size).toBe(s.tot.length); if (s.liebe.length) expect(L.lebt(s, s.liebe[0])).toBe(L.lebt(s, s.liebe[1]));
        if (s.phase === 'nacht') {
          const f = L.nachtFolge(s).join(); if (s.nr > 1) { if (folge) expect(f).toBe(folge); folge = f; }
          if (s.teil === 'tun' && !s.fertig) {
            const x = L.schrittVon(s);
            if (x === 'amor') s = L.verlieben(s, wer, w(l.filter(y => y !== wer))); else if (x === 'beschuetzer') s = L.schuetzen(s, w(l.filter(y => y !== s.schutzAlt)));
            else if (x === 'werwoelfe') s = L.schonnacht(s) ? L.augenZu(s) : L.reissen(s, wer); else if (x === 'seherin') s = L.augenZu(L.sehen(s, wer)); else if (x === 'hexe') s = L.hexen(s, { heilen: z() < .3, gift: z() < .3 ? wer : null }); else s = L.weiterTeil(s, z);
            expect(s).not.toBe(vor); if (z() < .1) s = L.nochmalAufrufen(s);
          } else s = L.weiterTeil(s, z);
        } else if (s.phase === 'jaeger') { expect(s.schuss).toBe(false); s = L.schiessen(s, z() < .1 ? null : wer); }
        else if (s.phase === 'diskussion') { expect(l.length).toBeGreaterThan(1); s = { ...s, phase: 'wahl' }; }
        else if (s.phase === 'wahl') { const kand = s.stich ?? [...l, NIEMAND]; s = L.entscheiden(s, L.zaehlen(Object.fromEntries(l.map(id => [id, w(kand)]))).vorn); }
        else s = L.nachTod(s);
        s = JSON.parse(JSON.stringify(s));
      }
      ausgang[s.sieg!] = (ausgang[s.sieg!] ?? 0) + 1; expect(s.sieg).toBe(L.sieg(s)); if (n < 5 && L.aufstellung(n, o).schon) expect(s.nr > 1 || s.phase === 'ende').toBe(true);
      const p = L.punkte(s); if (s.sieg !== 'niemand') expect(Object.keys(p).length).toBeGreaterThan(0); for (const v of Object.values(p)) expect([3, 4]).toContain(v);
    }
    for (const x of ['dorf', 'woelfe', 'liebende', 'niemand']) expect(ausgang[x], x).toBeGreaterThan(10);
  }, 60000);
});

describe('Stimme', () => {
  beforeEach(() => { vi.resetModules(); vi.useFakeTimers(); localStorage.clear(); });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  const laden = () => import('../src/games/werwolf/stimme');
  it('hat für jeden Aufruf und jedes Ende Texte', async () => {
    const { TEXTE } = await laden(); for (const x of Object.keys(L.ROLLE_VON)) for (const t of ['auf', 'zu']) expect((TEXTE as any)[`${x}-${t}`]?.length, x).toBeGreaterThan(0);
    for (const k of ['rollen', 'start', 'einschlafen', 'liebende', 'aufwachen', 'morgen-ruhig', 'morgen-tot', 'morgen-tote', 'jaeger', 'diskussion', 'abstimmung', 'stichwahl', 'urteil', 'kein-urteil', 'sieg-dorf', 'sieg-woelfe', 'sieg-liebende', 'sieg-niemand']) expect((TEXTE as any)[k]?.length, k).toBeGreaterThan(0);
  });
  it('wählt nie zweimal dieselbe Variante', async () => { const { variante } = await laden(); let a = -1; for (let i = 0; i < 200; i++) { const b = variante('start'); expect(b).not.toBe(a); a = b; } expect(variante('sieg-niemand')).toBe(0); expect(variante('sieg-niemand')).toBe(0); });
  it('läuft bei fehlender Datei nach der Lesezeit still weiter', async () => {
    vi.stubGlobal('AudioContext', class { state = 'running'; }); vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 404 })));
    const { sprich, lesezeit } = await laden(); let text = '', fertig: boolean | null = null; void sprich('sieg-niemand', t => { text = t; }).then(x => { fertig = x; }); expect(text).toContain('Stille');
    await vi.advanceTimersByTimeAsync(lesezeit(text) * 1000 - 200); expect(fertig).toBe(null); await vi.advanceTimersByTimeAsync(300); expect(fertig).toBe(true);
  });
  it('lädt nichts, wenn Stimme oder Ton aus ist oder die Uhr schneller läuft', async () => {
    const f = vi.fn(); vi.stubGlobal('fetch', f); localStorage.setItem('splashh-tempo', '30'); const m = await laden(); await m.vorladen(); void m.nachtklang(true); let fertig = false; void m.sprich('urteil').then(() => { fertig = true; }); await vi.advanceTimersByTimeAsync(400); expect(fertig).toBe(true);
    localStorage.removeItem('splashh-tempo'); const { db } = await import('../src/core/store'); db.opt.stimme = false; expect(m.hoerbar()).toBe(false); db.opt.stimme = true; db.opt.ton = false; expect(m.hoerbar()).toBe(false); await m.vorladen(); expect(f).not.toHaveBeenCalled();
  });
  it('bricht ab und meldet das', async () => { localStorage.setItem('splashh-tempo', '30'); const { sprich, schweig } = await laden(); const p = sprich('urteil'); schweig(); expect(await p).toBe(false); const q = sprich('urteil'), r = sprich('start'); expect(await q).toBe(false); await vi.advanceTimersByTimeAsync(500); expect(await r).toBe(true); });
});
