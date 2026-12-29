/* Referenz: Jeder Eintrag ist ein kompletter Durchlauf bis zum Endstand. */
const lauf = async b => {
  const s0 = await b.sitzung(), R = s0.settings.runden;
  for (let r = 1; r <= R; r++) {
    const s = await b.zustand(), namen = Object.fromEntries((await b.spieler()).map(p => [p.id, p.name]));
    if (r === 1) { await b.halten(); await b.tip('weiter'); await b.schliessenUndFortsetzen(); await b.karten(b.n - 1); }
    else { const k = await b.karten(); // jeder sieht genau seine Karte
      for (const [id, name] of Object.entries(namen)) { const txt = k[name].toUpperCase(), imp = s.imp.includes(id); if (imp && txt.includes(s.wort.toUpperCase())) b.fehler.push('Imposter sieht das Wort'); if (!imp && !txt.includes(s.wort.toUpperCase())) b.fehler.push(`${name} sieht das Wort nicht: ${txt}`); } }
    if (s.imp.length !== s0.settings.imposter) b.fehler.push('falsche Imposterzahl');
    if (r === 1) await b.bild('reden'); await b.tip('abstimmen');
    const vor = await b.punkte(), fangen = r % 2 === 1, ids = Object.keys(namen);
    const wahl = fangen ? s.imp : ids.filter(i => !s.imp.includes(i)).slice(0, s.imp.length);
    for (const i of wahl) await b.p.locator(`[data-t=name][data-id=${i}]`).click();
    if (r === 1) await b.bild('wahl'); await b.tip('aufdecken');
    if (fangen) { if (r === 1) await b.bild('jagd'); await b.tip('wort-zeigen'); await b.tip('geraten'); }
    await b.t('punkte').waitFor(); if (r <= 2) { await b.p.waitForTimeout(1500); await b.bild(fangen ? 'entlarvt' : 'entwischt'); }
    const nach = await b.punkte(); for (const i of ids) { const soll = s.imp.includes(i) ? (fangen ? 2 : 3) : fangen ? 2 : 0; if (nach[i] - vor[i] !== soll) b.fehler.push(`Punkte ${i}: ${nach[i] - vor[i]} statt ${soll}`); }
    await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [{ n: 3, opt: { runden: 2 }, lauf }, { n: 20, opt: { runden: 2, imposter: 3 }, lauf }];
