import { useEffect, useReducer } from 'preact/hooks';
import type { Player } from './types';

const KEY = 'splashh1';
export interface Begegnung { id: string; a: string; b: string; tore?: [number, number]; tipps: Record<string, [number, number]> }
export interface Ergebnis { game: string; am: number; punkte: { id: string; name: string; p: number; platz: number }[] }
export interface DB {
  spieler: Player[]; dabei: string[];
  gruppen: { id: string; name: string; ids: string[] }[];
  favoriten: string[];
  opt: { ton: boolean; vibration: boolean; gross: boolean; wach: boolean; stimme: boolean };
  spielOpt: Record<string, Record<string, number>>;
  pakete: Record<string, Record<string, boolean>>;
  eigene: Record<string, { id: string; f: Record<string, string> }[]>;
  benutzt: Record<string, string[]>;
  verlauf: Ergebnis[];
  tipp: { runden: { id: string; name: string; spiele: Begegnung[] }[] };
}
const leer = (): DB => ({
  spieler: [], dabei: [], gruppen: [], favoriten: [],
  opt: { ton: true, vibration: true, gross: false, wach: true, stimme: true },
  spielOpt: {}, pakete: {}, eigene: {}, benutzt: {}, verlauf: [], tipp: { runden: [] },
});
function laden(): DB {
  const d = leer();
  try {
    const r = JSON.parse(localStorage.getItem(KEY) || '{}');
    for (const k of Object.keys(d) as (keyof DB)[]) {
      const std = d[k], v = r[k];
      if (v == null || Array.isArray(std) !== Array.isArray(v) || typeof v !== 'object') continue;
      (d as any)[k] = Array.isArray(std) ? v : { ...std, ...v };
    }
  } catch { /* beschädigter Speicher: mit Standardwerten starten */ }
  return d;
}
export let db: DB = laden();
const subs = new Set<() => void>();
export const melden = () => subs.forEach(f => f());
export const abo = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export function save(m: (d: DB) => void) {
  m(db);
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* Speicher voll: weiter im Arbeitsspeicher */ }
  melden();
}
export function ersetzen(d: Partial<DB>) { db = { ...leer(), ...d }; save(() => {}); }
/** Komponente bei jeder Datenänderung neu zeichnen */
export function useDB(): DB {
  const [, f] = useReducer((x: number) => x + 1, 0);
  useEffect(() => abo(() => f(0)), []);
  return db;
}
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
