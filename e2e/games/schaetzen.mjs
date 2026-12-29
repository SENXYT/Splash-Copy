/* Schätzen: einzeln und in Teams bis zum Endstand, Punkte gegen Soll */
const lauf = teams => async b => {
  const s0 = await b.sitzung(), R = s0.settings.runden, ids = s0.players.map(p => p.id);
  for (let r = 1; r <= R; r++) {
    const s = await b.zustand(), a = s.q.a, vor = await b.punkte();
    if (s.teams !== teams) b.fehler.push('falsche Einteilung');
    if (teams) {
      if (s.einheiten.flat().sort().join() !== [...ids].sort().join()) b.fehler.push('nicht jeder genau in einem Team');
      if (s.einheiten.some(t => t.length < 2 || t.length > 4)) b.fehler.push('Teamgröße: ' + s.einheiten.map(t => t.length));
    }
    if (r === 1 && teams) { await b.bild('teams'); await b.tip('teams-ok'); }
    if (r === 1) await b.bild('frage'); await b.tip('tippen');
    const n = s.einheiten.length, jahr = s.q.ein === 'Jahr' || s.q.ein === 'v. Chr.', runde = x => jahr ? Math.round(x) : Math.round(x * 100) / 100;
    /* Runde 1: zwei gleich nah (außer bei Jahren auf 0), Runde 2: ein Volltreffer, sonst gestreut */
    const tipps = s.einheiten.map((_, i) => r === 2 && i === 1 ? a : runde(a * (1 + (i + 1) * (i % 2 ? -.04 : .07)) + (i + 1)));
    if (r === 1) tipps[1] = tipps[0];
    await b.reihum(n, async (wer, i) => {
      if (r === 1 && i === 0) await b.bild('eingabe');
      await b.zahl(tipps[i]);
      if (r === 1 && i === 1) await b.schliessenUndFortsetzen();
    });
    await b.t('antwort').waitFor(); if (r <= 2) { await b.p.waitForTimeout(3600); await b.bild(r === 2 ? 'volltreffer' : 'aufloesung'); if (r === 1) { await b.t('punkte').scrollIntoViewIfNeeded(); await b.bild('liste'); await b.schliessenUndFortsetzen(); } }
    const z = await b.zustand(); if (JSON.stringify(z.tipps) !== JSON.stringify(tipps)) b.fehler.push(`Tipps falsch gespeichert: ${z.tipps} statt ${tipps}`);
    const ab = tipps.map(t => Math.abs(t - a)), min = Math.min(...ab), soll = Object.fromEntries(ids.map(i => [i, 0]));
    s.einheiten.forEach((m, i) => { if (ab[i] - min < 1e-9) m.forEach(id => soll[id] = min < 1e-9 ? 3 : 2); });
    const nach = await b.punkte(); for (const i of ids) if (nach[i] - vor[i] !== soll[i]) b.fehler.push(`Runde ${r} Punkte ${i}: ${nach[i] - vor[i]} statt ${soll[i]}`);
    await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [
  { n: 3, name: 'einzeln', opt: { runden: 3 }, lauf: lauf(false) }, { n: 20, name: 'Teams', opt: { runden: 3 }, lauf: lauf(true) },
  { n: 20, name: 'einzeln', opt: { runden: 2, gruppen: 1 }, lauf: lauf(false) },
];
