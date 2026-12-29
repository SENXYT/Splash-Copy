/* Reine Rechenregeln des Budget-Drafts, ohne Oberfläche (getestet in tests/draft.test.ts). */
export const GELD = 20, PLAETZE = 4;

/**
 * Freier Markt: Welche Karten darf man jetzt antippen? Nur solche, nach denen sich genau PLAETZE Karten
 * mit dem Restgeld noch voll machen lassen. Bereits gewählte sind nicht "wählbar" (man kann sie abwählen).
 */
export function waehlbar(preise: number[], gewaehlt: number[], geld = GELD, plaetze = PLAETZE): boolean[] {
  const ausgegeben = gewaehlt.reduce((a, i) => a + preise[i], 0), offen = plaetze - gewaehlt.length;
  return preise.map((p, i) => {
    if (offen <= 0 || gewaehlt.includes(i)) return false;
    const rest = preise.filter((_, j) => j !== i && !gewaehlt.includes(j)).sort((a, b) => a - b).slice(0, offen - 1);
    return rest.length === offen - 1 && ausgegeben + p + rest.reduce((a, b) => a + b, 0) <= geld;
  });
}

/** Können alle Parteien ihre fehlenden Plätze noch aus den freien Karten bezahlen? Exakte Suche. */
export function machbar(frei: number[], parteien: { geld: number; offen: number }[]): boolean {
  const n = parteien.reduce((a, p) => a + p.offen, 0); if (!n) return true;
  if (frei.length < n) return false;
  // Es reicht, die n billigsten zu verteilen, teuerste zuerst
  const karten = [...frei].sort((a, b) => a - b).slice(0, n).reverse();
  const p = parteien.filter(x => x.offen > 0).map(x => ({ ...x })), tot = new Set<string>();
  const summe = karten.reduce((a, b) => a + b, 0);
  if (summe > p.reduce((a, x) => a + x.geld, 0)) return false;
  const klein = karten.length ? karten[karten.length - 1] : 0;
  const such = (k: number): boolean => {
    if (k === karten.length) return true;
    const stand = k + ':' + p.map(x => x.offen + '/' + x.geld).sort().join(',');
    if (tot.has(stand)) return false;
    const probiert = new Set<string>(), wert = karten[k];
    for (const x of [...p].sort((a, b) => b.geld / (b.offen || 1) - a.geld / (a.offen || 1))) {
      const s = x.offen + '/' + x.geld;
      if (!x.offen || probiert.has(s) || x.geld - wert < (x.offen - 1) * klein) continue;
      probiert.add(s); x.offen--; x.geld -= wert;
      const ok = such(k + 1); x.offen++; x.geld += wert;
      if (ok) return true;
    }
    tot.add(stand); return false;
  };
  return such(0);
}

/** Schlangen-Reihenfolge: 0,1,2,2,1,0,0,1,2 ... */
export function dran(zug: number, parteien: number) { const r = Math.floor(zug / parteien), i = zug % parteien; return r % 2 ? parteien - 1 - i : i; }

/** Offener Draft: Welche Karten darf Partei `wer` nehmen, ohne dass irgendwer am Ende festsitzt? */
export function nehmbar(preise: number[], picks: number[][], wer: number, geld = GELD, plaetze = PLAETZE): boolean[] {
  const weg = new Set(picks.flat());
  const stand = picks.map(t => ({ geld: geld - t.reduce((a, i) => a + preise[i], 0), offen: plaetze - t.length }));
  const merk = new Map<number, boolean>();
  return preise.map((p, i) => {
    if (weg.has(i) || !stand[wer].offen || p > stand[wer].geld) return false;
    let ok = merk.get(p); // gleicher Preis, gleiches Ergebnis
    if (ok === undefined) merk.set(p, ok = machbar(preise.filter((_, j) => j !== i && !weg.has(j)), stand.map((s, t) => t === wer ? { geld: s.geld - p, offen: s.offen - 1 } : s)));
    return ok;
  });
}

/** Wie viele Parteien? wunsch: 0 automatisch, 1 jeder für sich, sonst Teamgröße. Im offenen Draft höchstens 6. */
export function anzahlParteien(n: number, wunsch: number, offen: boolean) {
  const k = wunsch === 0 ? (n <= 6 ? n : Math.min(5, Math.max(3, Math.round(n / 3)))) : Math.max(2, Math.round(n / wunsch));
  return offen ? Math.min(6, k) : k;
}
