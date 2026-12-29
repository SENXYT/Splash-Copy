/* Kritzelei: mit echter Maus zeichnen, spicken, fortsetzen, erraten; eine Runde läuft ab. */
const maus = async (b, punkte) => {
  const r = await b.t('blatt').boundingBox(), p = ([x, y]) => [r.x + r.width * x, r.y + r.height * y];
  await b.p.mouse.move(...p(punkte[0])); await b.p.mouse.down();
  for (const q of punkte.slice(1)) await b.p.mouse.move(...p(q), { steps: 6 });
  await b.p.mouse.up();
};
const haus = async b => {
  await maus(b, [[.2, .85], [.2, .5], [.5, .22], [.8, .5], [.8, .85], [.2, .85]]);
  await b.tip('farbe-1'); await b.tip('dicke-2'); await maus(b, [[.42, .85], [.42, .65], [.58, .65], [.58, .85]]);
  await b.tip('farbe-3'); await maus(b, [[.82, .15], [.821, .151]]);
  await b.tip('farbe-5'); await b.tip('dicke-0'); await maus(b, [[.05, .93], [.3, .9], [.6, .95], [.95, .91]]);
};
const lauf = async b => {
  const s0 = await b.sitzung(), R = s0.settings.runden, zeichner = [];
  for (let r = 1; r <= R; r++) {
    const s = await b.zustand(), namen = Object.fromEntries((await b.spieler()).map(p => [p.id, p.name]));
    zeichner.push(s.zeichner);
    if (s.karten.map(k => k.d).join() !== '1,2,3') b.fehler.push('Auswahl nicht 1,2,3: ' + JSON.stringify(s.karten));
    await b.reihum(1, async wer => { if (wer.toLowerCase() !== namen[s.zeichner].toLowerCase()) b.fehler.push('falsche Person zeichnet ' + wer); if (r === 1) await b.bild('begriffe'); await b.tip('begriff-' + (r % 3)); });
    const wort = s.karten[r % 3].w, d = s.karten[r % 3].d;
    await b.t('blatt').waitFor();
    const sicht = async () => (await b.p.locator('.spiel').innerText()).toLowerCase().replaceAll('ß', 'ss').includes(wort.toLowerCase().replaceAll('ß', 'ss'));
    if (await sicht()) b.fehler.push('Begriff steht auf dem Zeichenschirm');
    if (r === 1) await b.bild('leer');
    await haus(b);
    const zahl = async () => ((await b.sitzung()).ui.striche ?? []).length;
    if (await zahl() !== 4) b.fehler.push('nicht 4 Striche: ' + await zahl());
    if (r === 1) {
      await b.tip('radierer'); await maus(b, [[.3, .4], [.7, .45]]); await b.tip('zurueck');
      if (await zahl() !== 4) b.fehler.push('Rückgängig geht nicht');
      await b.tip('leeren'); if (await zahl() !== 4) b.fehler.push('Leeren ohne Bestätigung'); await b.bild('leeren-sicher'); await b.tip('leeren');
      if (await zahl() !== 0) b.fehler.push('Leeren geht nicht');
      await b.tip('farbe-0'); await b.tip('dicke-1'); await haus(b);
      await b.t('spicken').dispatchEvent('pointerdown'); await b.t('spick-wort').waitFor(); if (!await sicht()) b.fehler.push('Spicken zeigt nichts'); await b.bild('spicken');
      await b.p.evaluate(() => dispatchEvent(new PointerEvent('pointerup'))); await b.p.waitForTimeout(50);
      if (await b.da('spick-wort') || await sicht()) b.fehler.push('Begriff bleibt sichtbar');
      await b.p.waitForTimeout(1100); await b.bild('gezeichnet');
      const vorher = (await b.sitzung()).ui.striche;
      await b.p.reload(); await b.tip('fortsetzen'); await b.t('blatt').waitFor();
      if (JSON.stringify((await b.sitzung()).ui.striche) !== JSON.stringify(vorher)) b.fehler.push('Striche nach Fortsetzen anders');
      if (await sicht()) b.fehler.push('Begriff nach Fortsetzen sichtbar');
      const dunkel = () => b.t('blatt').evaluate(c => { const x = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < x.length; i += 4) if (x[i] < 100) n++; return n / (c.width * c.height); });
      if (await dunkel() < .005) b.fehler.push('Bild nach Fortsetzen leer');
      const vp = b.p.viewportSize(); await b.p.setViewportSize({ width: vp.height, height: vp.width }); await b.p.waitForTimeout(400);
      if (await dunkel() < .005) b.fehler.push('Bild nach Drehen leer'); await b.bild('gedreht'); await b.p.setViewportSize(vp); await b.p.waitForTimeout(400);
    }
    const vor = await b.punkte(); let errater = null;
    if (r === 2) {
      await b.p.evaluate(() => localStorage.setItem('splashh-tempo', 60)); await b.t('punkte').waitFor();
      await b.p.evaluate(() => localStorage.setItem('splashh-tempo', 1));
    } else {
      await b.tip('erraten'); if (r === 1) { await b.bild('wer'); await b.tip('doch-nicht'); await b.tip('erraten'); }
      errater = await b.t('name').first().getAttribute('data-id'); if (errater === s.zeichner) b.fehler.push('Zeichner kann sich selbst wählen');
      await b.t('name').first().click();
    }
    await b.t('punkte').waitFor(); await b.p.waitForTimeout(1300); await b.bild(errater ? 'aufloesung' : 'zeit-um');
    const nach = await b.punkte();
    for (const id of Object.keys(namen)) { const so = errater && (id === errater || id === s.zeichner) ? d : 0; if (nach[id] - vor[id] !== so) b.fehler.push(`Punkte ${namen[id]}: ${nach[id] - vor[id]} statt ${so}`); }
    if (r === 1) await b.schliessenUndFortsetzen();
    await b.tip('naechste');
  }
  if (new Set(zeichner).size !== Math.min(R, b.n)) b.fehler.push('nicht reihum: ' + zeichner.join(' '));
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [{ n: 3, tempo: 1, opt: { runden: 3 }, lauf }, { n: 20, tempo: 1, opt: { runden: 3 }, lauf }];
