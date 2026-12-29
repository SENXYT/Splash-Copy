/* Schätz-Imposter: Zahlen eingeben, erwischt und entwischt, Nächster-Punkt. */
const lauf = async b => {
  const s0 = await b.sitzung(), R = s0.settings.runden;
  for (let r = 1; r <= R; r++) {
    const s = await b.zustand(), leute = await b.spieler(), ids = leute.map(p => p.id);
    // Die Tipps liegen bewusst neben der Wahrheit; die zweite und dritte Person teilen sich den besten Wert
    const tipp = i => r === 1 && i < 3 && b.n > 3 ? Math.round(s.z) + 1 : Math.round(s.z) + 2 + i;
    const eigene = {};
    await b.reihum(b.n, async (wer, i) => {
      const id = ids[i], txt = await b.t('offen').innerText(), blind = id === s.imp;
      if (blind && (txt.toUpperCase().includes(s.q.toUpperCase()) || !txt.toUpperCase().includes('IRGENDEINE ZAHL'))) b.fehler.push('Imposter sieht falsches: ' + txt);
      if (!blind && !txt.toUpperCase().includes(s.q.toUpperCase())) b.fehler.push('Frage fehlt: ' + txt);
      if ((await b.t('zahl').innerText()).toUpperCase().includes(s.e.toUpperCase()) !== (!blind || !!s0.settings.einheit)) b.fehler.push('Einheit falsch, blind=' + blind);
      if (r === 1 && i === 0) await b.bild('tippen');
      if (r === 1 && blind) await b.bild('tippen-blind');
      eigene[id] = blind ? Math.round(s.z) : tipp(i); await b.zahl(eigene[id]);
      if (await b.da('offen')) b.fehler.push('Eingabe bleibt sichtbar');
      if (r === 1 && i === 0) await b.schliessenUndFortsetzen();
    });
    await b.t('abstimmen').waitFor();
    if (await b.t('tipp').count() !== b.n) b.fehler.push('nicht alle Tipps');
    if ((await b.p.locator('main').innerText()).includes(s.q)) b.fehler.push('Frage vor der Auflösung sichtbar');
    const gesehen = (await b.zustand()).tipps; for (const id of ids) if (gesehen[id] !== eigene[id]) b.fehler.push(`Tipp ${id}: ${gesehen[id]} statt ${eigene[id]}`);
    if (r === 1) { await b.bild('zahlen'); await b.schliessenUndFortsetzen(); }
    await b.tip('abstimmen'); const fangen = r % 2 === 1, vor = await b.punkte();
    await b.p.locator(`[data-t=name][data-id=${fangen ? s.imp : ids.find(i => i !== s.imp)}]`).click();
    if (r === 1) await b.bild('wahl'); await b.tip('aufdecken'); await b.t('punkte').waitFor({ state: 'attached' });
    const rest = ids.filter(i => i !== s.imp), min = Math.min(...rest.map(i => Math.abs(eigene[i] - s.z))), beste = rest.filter(i => Math.abs(eigene[i] - s.z) === min);
    const nach = await b.punkte();
    for (const i of ids) { const soll = (i === s.imp ? (fangen ? 0 : 3) : fangen ? 2 : 0) + (beste.includes(i) ? 1 : 0); if (nach[i] - vor[i] !== soll) b.fehler.push(`Punkte ${i}: ${nach[i] - vor[i]} statt ${soll}`); }
    if (r === 1) { await b.p.waitForTimeout(800); await b.bild('band-rollt'); }
    await b.p.waitForTimeout(1900); if (r <= 2) await b.bild(fangen ? 'erwischt' : 'entwischt');
    await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [{ n: 3, opt: { runden: 2 }, lauf }, { n: 20, opt: { runden: 2 }, lauf }, { n: 3, name: 'ohne Einheit', opt: { runden: 2, einheit: 0 }, lauf }];
