/* Reine Spielregeln für Werwolf: kein Bildschirm, kein Ton, keine Uhr. Jede Funktion liefert einen neuen Zustand (reines JSON).
 *
 * Festgelegte Regeln
 * - Aufstellung: Sonderrollen werden nach WICHTIG gekürzt, sodass immer mindestens ein einfacher Dorfbewohner bleibt.
 * - Schonnacht: Würde schon ein einziges Opfer den Wölfen Gleichstand bringen (z. B. 3 Leute), bleibt die erste Nacht ohne Opfer und ohne Tränke.
 * - Schutz und Heiltrank wirken nur gegen die Wölfe, nie gegen Gift. Beides zusammen schadet nicht. Die Hexe erfährt nicht, dass jemand geschützt war.
 * - Stirbt der Jäger (auch vor Kummer), schießt er, bevor der Sieg geprüft wird. Ist kein Wolf mehr übrig, entfällt der Schuss.
 * - Wölfe gewinnen, wenn sie mindestens so viele sind wie alle anderen. Diese Abkürzung gilt nicht, solange noch jemand das Blatt wenden kann:
 *   eine lebende Hexe mit Gift, ein lebender Jäger oder ein lebendes Liebespaar aus Wolf und Dorf. Dann wird weitergespielt.
 * - Liebespaar aus Wolf und Dorf: eigene Seite. Es gewinnt nur zu zweit und bekommt sonst keine Punkte. Gleiches Lager: normaler Sieg der Seite.
 */
export type Rolle = 'wolf' | 'seherin' | 'hexe' | 'jaeger' | 'beschuetzer' | 'amor' | 'dorf';
export type Sieg = 'dorf' | 'woelfe' | 'liebende' | 'niemand';
export type Schritt = 'einschlafen' | 'amor' | 'liebende' | 'beschuetzer' | 'werwoelfe' | 'seherin' | 'hexe';
export type Zufall = () => number;
export interface Optionen { woelfe: number; seherin: number; hexe: number; jaeger: number; beschuetzer: number; amor: number }
export interface Toter { id: string; kummer: boolean }
export interface WS {
  phase: 'aufstellung' | 'karten' | 'start' | 'nacht' | 'morgen' | 'jaeger' | 'schuss' | 'diskussion' | 'wahl' | 'urteil' | 'ende';
  /** Alle Mitspieler in Sitzreihenfolge */ ids: string[]; rollen: Record<string, Rolle>; fehlt: Rolle[]; schon: boolean;
  nr: number; schritt: number; teil: 'auf' | 'tun' | 'zu';
  /** So lange dauert der Schritt mindestens (Sekunden), egal ob jemand handelt */ warte: number;
  /** Es gibt nichts (mehr) zu tun, der Bildschirm zeigt die neutrale Nachtseite */ fertig: boolean;
  liebe: string[]; schutz: string | null; schutzAlt: string | null; opfer: string | null; gesehen: string | null;
  /** Trank noch da */ heil: boolean; gift: boolean; geheilt: boolean; vergiftet: string | null;
  tot: string[]; neu: Toter[]; schuss: boolean; danach: 'tag' | 'nacht';
  stich: string[] | null; stimmen: Record<string, number> | null; sieg: Sieg | null;
}
export const NIEMAND = 'niemand';
/** Reihenfolge, in der Sonderrollen ins Dorf kommen, wenn nicht alle passen */
export const WICHTIG = ['seherin', 'hexe', 'jaeger', 'beschuetzer', 'amor'] as const;
export const autoWoelfe = (n: number) => n < 7 ? 1 : n < 12 ? 2 : n < 17 ? 3 : 4;
export const maxWoelfe = (n: number) => Math.max(1, Math.floor((n - 1) / 2));

export function aufstellung(n: number, o: Optionen) {
  const wolf = Math.min(maxWoelfe(n), o.woelfe > 0 ? Math.round(o.woelfe) : autoWoelfe(n));
  const will = WICHTIG.filter(r => o[r]), da: Rolle[] = will.slice(0, Math.max(0, n - wolf - 1)), fehlt: Rolle[] = will.slice(da.length);
  const liste: Rolle[] = [...Array<Rolle>(wolf).fill('wolf'), ...da, ...Array<Rolle>(n - wolf - da.length).fill('dorf')];
  return { liste, fehlt, schon: wolf >= n - wolf - 1 };
}
export function neuesSpiel(ids: string[], o: Optionen, mische: <X>(a: readonly X[]) => X[]): WS {
  const a = aufstellung(ids.length, o), l = mische(a.liste);
  return {
    phase: 'aufstellung', ids: [...ids], rollen: Object.fromEntries(ids.map((id, i) => [id, l[i]])), fehlt: a.fehlt, schon: a.schon,
    nr: 0, schritt: 0, teil: 'auf', warte: 0, fertig: false, liebe: [], schutz: null, schutzAlt: null, opfer: null, gesehen: null,
    heil: true, gift: true, geheilt: false, vergiftet: null, tot: [], neu: [], schuss: false, danach: 'tag', stich: null, stimmen: null, sieg: null,
  };
}

/* ---------- Abfragen ---------- */
export const lebt = (s: WS, id: string) => !s.tot.includes(id);
export const lebende = (s: WS) => s.ids.filter(id => lebt(s, id));
export const mit = (s: WS, r: Rolle) => s.ids.filter(id => s.rollen[id] === r);
const wach = (s: WS, r: Rolle) => mit(s, r).some(id => lebt(s, id));
export const gemischt = (s: WS) => s.liebe.length === 2 && (s.rollen[s.liebe[0]] === 'wolf') !== (s.rollen[s.liebe[1]] === 'wolf');
export const schonnacht = (s: WS) => s.schon && s.nr === 1;
export const ROLLE_VON: Partial<Record<Schritt, Rolle>> = { amor: 'amor', beschuetzer: 'beschuetzer', werwoelfe: 'wolf', seherin: 'seherin', hexe: 'hexe' };

/** Alle Schritte dieser Nacht. Hängt nur von der öffentlichen Aufstellung ab, nie davon, wer noch lebt. */
export function nachtFolge(s: WS): Schritt[] {
  const da = (r: Rolle) => mit(s, r).length > 0, f: Schritt[] = ['einschlafen'];
  if (s.nr === 1 && da('amor')) f.push('amor', 'liebende', 'einschlafen');
  if (da('beschuetzer')) f.push('beschuetzer');
  f.push('werwoelfe'); if (da('seherin')) f.push('seherin'); if (da('hexe')) f.push('hexe');
  return f;
}
export const schrittVon = (s: WS) => nachtFolge(s)[s.schritt];
/** Hat die aufgerufene Rolle jetzt etwas auf dem Bildschirm zu tun oder zu lesen? */
export function kannHandeln(s: WS, x: Schritt): boolean {
  const r = ROLLE_VON[x]; if (!r) return true;
  return wach(s, r) && !(r === 'hexe' && !s.heil && !s.gift);
}

/* ---------- Nacht ---------- */
export const nachtBeginn = (s: WS): WS => ({ ...s, phase: 'nacht', nr: s.nr + 1, schritt: 0, teil: 'auf', warte: 0, fertig: false, schutzAlt: s.schutz, schutz: null, opfer: null, gesehen: null, geheilt: false, vergiftet: null, neu: [], stich: null, stimmen: null });
/** Mindestdauer meist 6 bis 14, manchmal bis 26 Sekunden, für tote und lebende Rollen aus derselben Verteilung. Langes Überlegen verrät so nicht, dass jemand lebt. */
export const wartezeit = (z: Zufall): number => { const x = z(); return Math.round((x < .7 ? 6 + x / .7 * 8 : 14 + (x - .7) / .3 * 12) * 10) / 10; };
/** Nächster Abschnitt: Aufruf, Handlung, Einschlafen, nächste Rolle, schließlich der Morgen. */
export function weiterTeil(s: WS, z: Zufall): WS {
  if (s.phase !== 'nacht') return s;
  const x = schrittVon(s);
  if (x !== 'einschlafen' && s.teil === 'auf') return { ...s, teil: 'tun', warte: wartezeit(z), fertig: s.fertig || !kannHandeln(s, x) };
  if (x !== 'einschlafen' && s.teil === 'tun') return { ...s, teil: 'zu' };
  if (s.schritt + 1 < nachtFolge(s).length) return { ...s, schritt: s.schritt + 1, teil: 'auf', fertig: false };
  return morgen(s);
}
/** Nach einer Unterbrechung wird die Rolle noch einmal aufgerufen. Erledigtes bleibt erledigt. */
export const nochmalAufrufen = (s: WS): WS => s.phase === 'nacht' && s.teil === 'tun' && schrittVon(s) !== 'liebende' ? { ...s, teil: 'auf' } : s;

const dran = (s: WS, x: Schritt) => s.phase === 'nacht' && s.teil === 'tun' && !s.fertig && schrittVon(s) === x;
export const augenZu = (s: WS): WS => s.phase === 'nacht' && s.teil === 'tun' ? { ...s, fertig: true } : s;
export const verlieben = (s: WS, a: string, b: string): WS => dran(s, 'amor') && a !== b && lebt(s, a) && lebt(s, b) ? { ...s, liebe: [a, b], fertig: true } : s;
export const schuetzen = (s: WS, id: string): WS => dran(s, 'beschuetzer') && lebt(s, id) && id !== s.schutzAlt ? { ...s, schutz: id, fertig: true } : s;
export const reissen = (s: WS, id: string): WS => dran(s, 'werwoelfe') && lebt(s, id) && !schonnacht(s) ? { ...s, opfer: id, fertig: true } : s;
/** Seherin: Wahl zählt sofort, das Ergebnis steht bis augenZu auf dem Bildschirm */
export const sehen = (s: WS, id: string): WS => dran(s, 'seherin') && lebt(s, id) && !s.gesehen ? { ...s, gesehen: id } : s;
export function hexen(s: WS, w: { heilen?: boolean; gift?: string | null }): WS {
  if (!dran(s, 'hexe')) return s; if (schonnacht(s)) return augenZu(s);
  const h = !!w.heilen && s.heil && !!s.opfer, g = w.gift && s.gift && lebt(s, w.gift) ? w.gift : null;
  return { ...s, geheilt: h, heil: s.heil && !h, vergiftet: g, gift: s.gift && !g, fertig: true };
}

/* ---------- Tod ---------- */
/** Alle ids sterben, Liebende folgen einander. `neu` enthält danach genau die Toten dieses Schlags. */
export function sterben(s: WS, ids: string[]): WS {
  const tot = [...s.tot], neu: Toter[] = []; const weg = (id: string, kummer: boolean) => { if (!tot.includes(id)) { tot.push(id); neu.push({ id, kummer }); } };
  for (const id of s.ids) if (ids.includes(id)) weg(id, false); // Sitzreihenfolge: verrät nicht, wer gebissen und wer vergiftet wurde
  if (s.liebe.some(id => tot.includes(id))) for (const id of s.liebe) weg(id, true);
  return { ...s, tot, neu };
}
export function morgen(s: WS): WS {
  const weg: string[] = [];
  if (s.opfer && s.opfer !== s.schutz && !s.geheilt) weg.push(s.opfer);
  if (s.vergiftet) weg.push(s.vergiftet);
  return { ...sterben(s, weg), phase: 'morgen', danach: 'tag' };
}
export const jaegerDran = (s: WS) => !s.schuss && mit(s, 'jaeger').some(id => !lebt(s, id)) && wach(s, 'wolf');
/** Nach jedem Todesfall: erst der Jäger, dann der Sieg, dann Tag oder Nacht */
export function nachTod(s: WS): WS {
  if (jaegerDran(s)) return { ...s, phase: 'jaeger' };
  const x = sieg(s); if (x) return { ...s, phase: 'ende', sieg: x };
  return s.danach === 'tag' ? { ...s, phase: 'diskussion', stich: null, stimmen: null } : nachtBeginn(s);
}
export function schiessen(s: WS, id: string | null): WS {
  if (s.phase !== 'jaeger' || (id && !lebt(s, id))) return s;
  const t = { ...s, schuss: true }; return id ? { ...sterben(t, [id]), phase: 'schuss' } : nachTod({ ...t, neu: [] });
}

/* ---------- Tag ---------- */
export function zaehlen(stimmen: Record<string, string>) {
  const zahl: Record<string, number> = {}; for (const id of Object.values(stimmen)) zahl[id] = (zahl[id] ?? 0) + 1;
  const max = Math.max(0, ...Object.values(zahl)); return { zahl, vorn: Object.keys(zahl).filter(id => zahl[id] === max) };
}
/** vorn: alle Gleichplatzierten (Personen oder NIEMAND). Mehrere führen einmal zur Stichwahl, danach zu keinem Urteil. */
export function entscheiden(s: WS, vorn: string[], stimmen: Record<string, number> | null = null): WS {
  if (s.phase !== 'wahl' || !vorn.length) return s;
  if (vorn.length > 1 && !s.stich) return { ...s, stich: vorn, stimmen };
  const wer = vorn.length === 1 && vorn[0] !== NIEMAND ? vorn : [];
  return { ...sterben(s, wer), phase: 'urteil', danach: 'nacht', stimmen };
}

/* ---------- Ende ---------- */
export function sieg(s: WS): Sieg | null {
  const l = lebende(s), w = l.filter(id => s.rollen[id] === 'wolf').length, a = l.length - w, paar = gemischt(s) && s.liebe.every(id => lebt(s, id));
  if (!l.length) return 'niemand';
  if (paar && l.length === 2) return 'liebende';
  if (!w) return 'dorf';
  if (!a) return 'woelfe';
  if (w < a || paar || (wach(s, 'hexe') && s.gift) || wach(s, 'jaeger')) return null;
  return 'woelfe';
}
/** 3 Punkte für die Siegerseite, 1 dazu fürs Überleben */
export function punkte(s: WS): Record<string, number> {
  const p: Record<string, number> = {}, paar = gemischt(s) ? s.liebe : [];
  for (const id of s.ids) {
    const seite: Sieg = paar.includes(id) ? 'liebende' : s.rollen[id] === 'wolf' ? 'woelfe' : 'dorf';
    if (seite === s.sieg) p[id] = lebt(s, id) ? 4 : 3;
  }
  return p;
}
