import { useEffect, useReducer, useRef } from 'preact/hooks';
import type { G, GameModule, Player } from './types';
import { db, save } from './store';
import { shuffle, ziehen } from './inhalte';
import { sfx, vibrieren } from './ton';

const KEY = 'splashh1:spiel';
export interface Uhrwerk { left: number; run: boolean; aus?: boolean }
export interface Sitzung {
  v: 1; gameId: string; players: Player[]; settings: Record<string, number>; runde: number; state: any;
  scores: Record<string, number>; rundenPunkte: Record<string, number>; uhren: Record<string, Uhrwerk>; ui: Record<string, any>;
  phase: 'spiel' | 'ende'; am: number;
}
export let S: Sitzung | null = null;
const subs = new Set<() => void>();
const melden = () => subs.forEach(f => f());
export function sichern() { try { S ? localStorage.setItem(KEY, JSON.stringify(S)) : localStorage.removeItem(KEY); } catch { /* voll */ } }
const neu = () => { sichern(); melden(); };

/** Gespeichertes Spiel lesen, ohne es zu starten */
export function gespeichert(): Sitzung | null {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s?.v === 1 && s.gameId && s.players?.length && s.state != null && s.phase !== 'ende' ? s : null; } catch { return null; }
}
export function starten(gameId: string, m: GameModule, players: Player[], settings: Record<string, number>) {
  S = { v: 1, gameId, players: players.map(p => ({ ...p })), settings, runde: 1, state: null, scores: Object.fromEntries(players.map(p => [p.id, 0])), rundenPunkte: {}, uhren: {}, ui: {}, phase: 'spiel', am: Date.now() };
  S.state = m.start(makeG(m)); neu();
}
export function fortsetzen() { S = gespeichert(); melden(); return S; }
export function beenden() { S = null; neu(); }
export function verlassen() { sichern(); S = null; melden(); }

export function istLetzte(s: Sitzung) {
  const z = s.settings.ziel, r = s.settings.runden;
  return (!!r && s.runde >= r) || (!!z && Object.values(s.scores).some(p => p >= z));
}
export function rangliste(s: Pick<Sitzung, 'players' | 'scores'>) {
  const l = s.players.map(p => ({ id: p.id, name: p.name, p: s.scores[p.id] ?? 0 })).sort((a, b) => b.p - a.p);
  return l.map(x => ({ ...x, platz: l.findIndex(y => y.p === x.p) + 1 }));
}
export function makeG(m: GameModule): G {
  const s = () => S!;
  const g: G = {
    get players() { return s().players; }, get settings() { return s().settings; }, get runde() { return s().runde; }, get state() { return s().state; },
    get scores() { return s().scores; }, get rundenPunkte() { return s().rundenPunkte; },
    name: id => s().players.find(p => p.id === id)?.name ?? '?',
    set(p) { if (!S) return; S.state = { ...S.state, ...(typeof p === 'function' ? p(S.state) : p) }; neu(); },
    draw: (n = 1, f, weich) => ziehen(s().gameId, m, n, s().settings.schwierigkeit ?? 0, f, weich),
    punkt(id, n) { if (!S || !n) return; for (const i of Array.isArray(id) ? id : [id]) { S.scores[i] = (S.scores[i] ?? 0) + n; S.rundenPunkte[i] = (S.rundenPunkte[i] ?? 0) + n; } neu(); },
    shuffle, pick: a => a[Math.floor(Math.random() * a.length)], sfx, buzz: vibrieren,
    istLetzte: () => istLetzte(s()),
    weiter() {
      if (!S) return; if (istLetzte(S)) return g.ende();
      S.runde++; S.uhren = {}; S.ui = {}; S.rundenPunkte = {}; S.state = m.start(g); neu();
    },
    ende() {
      if (!S || S.phase === 'ende') return; S.phase = 'ende'; S.uhren = {};
      const l = rangliste(S), id = S.gameId;
      if (m.punkte !== false && l.some(x => x.p !== 0)) save(d => { d.verlauf = [...d.verlauf, { game: id, am: Date.now(), punkte: l }].slice(-300); });
      neu();
    },
    ui: (k, std) => (s().ui[k] ?? std) as any,
    setUi(k, v) { if (!S) return; S.ui[k] = v; neu(); },
  };
  return g;
}
/** Gleiche Runde nochmal mit denselben Leuten */
export function nochmal(m: GameModule) { if (S) starten(S.gameId, m, S.players, S.settings); }
export function useSitzung() {
  const [, f] = useReducer((x: number) => x + 1, 0);
  useEffect(() => { const h = () => f(0); subs.add(h); return () => { subs.delete(h); }; }, []);
  return S;
}

/* ---- Uhren ---- */
let halt = false; const haltSubs = new Set<() => void>();
export const angehalten = () => halt;
/** Alle Uhren anhalten, z. B. wenn die App in den Hintergrund geht */
export function anhalten(x: boolean) { halt = x; if (x) sichern(); haltSubs.forEach(f => f()); melden(); }
export function useHalt() { const [, f] = useReducer((x: number) => x + 1, 0); useEffect(() => { const h = () => f(0); haltSubs.add(h); return () => { haltSubs.delete(h); }; }, []); return halt; }
const tempo = () => { try { return Number(localStorage.getItem('splashh-tempo')) || 1; } catch { return 1; } };
export interface Uhr { left: number; total: number; run: boolean; aus: boolean; start(): void; stop(): void; reset(sek?: number): void; plus(sek: number): void }
/**
 * Timer, der Schließen und Fortsetzen übersteht. Pro Schlüssel nur an EINER Stelle benutzen.
 * Nach g.weiter() sind alle Uhren gelöscht. Für mehrere Durchgänge pro Runde den Schlüssel wechseln, z. B. `dran-3`.
 */
export function useUhr(g: G, key: string, sek: number, o: { auto?: boolean; onEnde?: () => void; tick?: boolean } = {}): Uhr {
  const [, f] = useReducer((x: number) => x + 1, 0); const opt = useRef(o); opt.current = o;
  if (S && !S.uhren[key]) S.uhren[key] = { left: sek, run: !!o.auto };
  const u = S?.uhren[key] ?? { left: sek, run: false };
  useEffect(() => {
    let last = performance.now(), letzteS = -1, seit = 0;
    const fertig = (w: Uhrwerk) => { w.run = false; w.aus = true; w.left = 0; sichern(); f(0); opt.current.onEnde?.(); };
    const iv = setInterval(() => {
      const t = performance.now(), dt = Math.min(1, (t - last) / 1000) * tempo(); last = t;
      const w = S?.uhren[key]; if (!w || !w.run || halt) return;
      w.left = Math.max(0, w.left - dt); const c = Math.ceil(w.left); seit += dt;
      if (c !== letzteS) { letzteS = c; if (opt.current.tick !== false && c > 0 && c <= 5) sfx('tickHart'); }
      if (w.left <= 0) return fertig(w);
      if (seit > 1) { seit = 0; sichern(); }
      f(0);
    }, 100);
    return () => clearInterval(iv);
  }, [key]);
  const mut = (h: (w: Uhrwerk) => void) => { const w = S?.uhren[key]; if (w) { h(w); sichern(); f(0); } };
  return { left: u.left, total: sek, run: u.run, aus: !!u.aus, start: () => mut(w => { if (!w.aus) w.run = true; }), stop: () => mut(w => { w.run = false; }), reset: (n = sek) => mut(w => { w.left = n; w.aus = false; w.run = false; }), plus: n => mut(w => { w.left = Math.max(.1, w.left + n); }) };
}
