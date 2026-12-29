import type { GameModule, Karte, Paket } from './types';
import { db, save } from './store';
import { saisonAktiv } from './saison';

export function shuffle<X>(a: readonly X[]): X[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
export function hash(t: unknown) {
  const s = JSON.stringify(t); let h = 5381;
  for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
export const paketAn = (game: string, p: Paket) => db.pakete[game]?.[p.id] ?? (!p.saison || saisonAktiv(p.saison));
export const EIGENE = 'eigene';
/** Alle Kategorien inkl. eigener Inhalte */
export function allePakete(game: string, m: GameModule): Paket[] {
  const e = (db.eigene[game] ?? []).map(x => m.eigene?.bauen(x.f)).filter(x => x != null);
  return [...(m.pakete ?? []), ...(e.length ? [{ id: EIGENE, name: 'Eigene', items: e }] : [])];
}
export function ziehen(game: string, m: GameModule, n: number, schwer: number, filter?: (t: any) => boolean): Karte[] {
  const alle = allePakete(game, m); let an = alle.filter(p => paketAn(game, p));
  if (!an.length) an = alle.filter(p => !p.saison);
  if (!an.length) an = alle;
  const karten = (ps: Paket[]) => ps.flatMap(p => p.items.map(v => ({ v, paket: p.name, paketId: p.id })));
  let pool = karten(an).filter(k => !filter || filter(k.v));
  if (pool.length < n) pool = karten(alle).filter(k => !filter || filter(k.v));
  if (schwer) { const s = pool.filter(k => k.paketId === EIGENE || (k.v?.d ?? 2) === schwer); if (s.length >= n) pool = s; }
  const weg = new Set(db.benutzt[game] ?? []);
  const frisch = shuffle(pool.filter(k => !weg.has(hash(k.v))));
  let aus = frisch.slice(0, n);
  const neu = aus.length < n; // Vorrat leer: Rest aus schon Gespieltem, danach neu zählen
  if (neu) { const hab = new Set(aus.map(k => hash(k.v))); aus = [...aus, ...shuffle(pool.filter(k => !hab.has(hash(k.v)))).slice(0, n - aus.length)]; }
  const poolHash = neu ? new Set(pool.map(k => hash(k.v))) : null;
  save(d => { d.benutzt[game] = [...(d.benutzt[game] ?? []).filter(h => !poolHash?.has(h)), ...aus.map(k => hash(k.v))]; });
  return aus;
}
