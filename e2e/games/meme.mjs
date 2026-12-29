/* Meme-Texte: Testfoto hochladen, offen (n=3) und geheim mit wechselnden Schreibern (n=20), fehlendes Foto. */
const testbild = b => b.p.evaluate(() => {
  const c = document.createElement('canvas'); c.width = 2400; c.height = 1600; const x = c.getContext('2d');
  x.fillStyle = '#9fd6c2'; x.fillRect(0, 0, 2400, 1600); x.fillStyle = '#ff4b2b'; x.beginPath(); x.arc(1200, 700, 500, 0, 7); x.fill();
  x.fillStyle = '#17110f'; x.font = 'bold 200px sans-serif'; x.textAlign = 'center'; x.fillText('TESTFOTO', 1200, 760);
  return c.toDataURL('image/png').split(',')[1];
});
const gespeichert = b => b.p.evaluate(() => new Promise(ok => { const a = indexedDB.open('splashh-bilder', 1); a.onsuccess = () => { const r = a.result.transaction('bilder').objectStore('bilder').getAll(); r.onsuccess = () => { a.result.close(); ok(r.result.map(f => ({ id: f.id, data: f.data }))); }; }; }));
const masse = (b, data) => b.p.evaluate(d => new Promise(ok => { const i = new Image(); i.onload = () => ok([i.width, i.height]); i.src = d; }), data);
const lauf = async b => {
  const s0 = await b.sitzung(), { runden: R, wahl, schreiber: max } = s0.settings, dabei = [];
  const n = b.n > 8 ? max : b.n, namen = Object.fromEntries((await b.spieler()).map(p => [p.id, p.name])), gezeigt = [];
  await b.t('foto-dazu').waitFor(); await b.bild('fotos-leer');
  const png = Buffer.from(await testbild(b), 'base64');
  await b.t('dateien').setInputFiles([{ name: 'a.png', mimeType: 'image/png', buffer: png }, { name: 'b.png', mimeType: 'image/png', buffer: png }]);
  await b.t('foto').nth(1).waitFor(); await b.tip('foto-weg', 1); await b.p.waitForTimeout(200);
  if (await b.t('foto').count() !== 1) b.fehler.push('Foto lässt sich nicht löschen');
  const [foto] = await gespeichert(b); const [w, h] = await masse(b, foto.data);
  if (!foto.data.startsWith('data:image/jpeg') || Math.max(w, h) !== 1000) b.fehler.push(`Foto nicht verkleinert: ${w}x${h}`);
  await b.bild('fotos'); await b.tip('los-meme');
  for (let r = 1; r <= R; r++) {
    await b.t('ichbins').waitFor(); const s = await b.zustand(); dabei.push(...s.schreiber); gezeigt.push(s.bild);
    if (s.schreiber.length !== n) b.fehler.push('falsche Zahl Schreiber ' + s.schreiber.length);
    if (r === 1 && s.bild !== foto.id) b.fehler.push('eigenes Foto kommt nicht zuerst: ' + s.bild);
    if (JSON.stringify(s).includes('data:image')) b.fehler.push('Bild im Zustand');
    const sprueche = {};
    await b.reihum(n, async (wer, i) => {
      if (await b.p.locator('[data-t=spruch]').count()) b.fehler.push('fremder Spruch sichtbar');
      const id = Object.keys(namen).find(k => namen[k].toLowerCase() === wer.toLowerCase());
      const t = i === 1 ? 'Ich habe wirklich alles versucht, aber die Gurke wollte heute nicht mitmachen, ok' : `Spruch Nummer ${i + 1} von ${wer}`;
      sprueche[id] = t.slice(0, 80); await b.t('text').fill(t); if (r === 1 && i < 2) await b.bild('schreiben'); await b.tip('text-ok');
      if (i < n - 1 && await b.p.locator('[data-t=spruch]').count()) b.fehler.push('Spruch bleibt nach Eingabe sichtbar');
      if (r === 1 && i === 0) { await b.schliessenUndFortsetzen(); await b.t('ichbins').waitFor(); }
    });
    for (let i = 0; i < n; i++) {
      await b.t('spruch').waitFor(); const txt = await b.p.locator('.spiel').innerText();
      if (Object.values(namen).some(x => new RegExp(`\\b${x}\\b`, 'i').test(txt.replace(/Spruch Nummer \d+ von \S+/gi, '')))) b.fehler.push('Name beim Zeigen sichtbar');
      if (r === 1 && i < 2) { await b.p.waitForTimeout(400); await b.bild('zeigen'); } await b.tip('weiter-meme');
    }
    const t = (await b.zustand()).texte;
    if (t.some(x => sprueche[x.p] !== x.t)) b.fehler.push('Sprüche falsch zugeordnet');
    const vor = await b.punkte(), soll = {};
    if (wahl) {
      // alle stimmen für Meme 0, dessen Verfasser für Meme 1
      await b.reihum(b.n, async (wer, i) => {
        const id = Object.keys(namen).find(k => namen[k].toLowerCase() === wer.toLowerCase()), eigen = t.findIndex(x => x.p === id);
        if (eigen >= 0 && !await b.t('meme-' + eigen).isDisabled()) b.fehler.push('eigenes Meme wählbar');
        if (i === 0 && r === 1) await b.bild('stimme'); const z = id === t[0].p ? 1 : 0; soll[t[z].p] = (soll[t[z].p] ?? 0) + 1; await b.tip('meme-' + z);
      });
    } else {
      if (r === 1) await b.bild('wahl'); await b.tip('meme-1'); soll[t[1].p] = 3;
      if (r === 2) { await b.tip('meme-2'); soll[t[2].p] = 3; }
      await b.tip('kueren');
    }
    await b.t('punkte').waitFor(); await b.p.waitForTimeout(1400); await b.bild('ergebnis');
    const nach = await b.punkte();
    for (const id of Object.keys(namen)) if (nach[id] - vor[id] !== (soll[id] ?? 0)) b.fehler.push(`Punkte ${namen[id]}: ${nach[id] - vor[id]} statt ${soll[id] ?? 0}`);
    if (r === 1) { await b.schliessenUndFortsetzen(); await b.t('punkte').waitFor(); }
    await b.tip('naechste');
  }
  if (new Set(gezeigt).size !== gezeigt.length) b.fehler.push('Bild doppelt');
  const oft = Object.keys(namen).map(k => dabei.filter(x => x === k).length);
  if (Math.max(...oft) - Math.min(...oft) > 1) b.fehler.push('unfaire Schreiber: ' + oft.join(' '));
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
/* Foto verschwindet mitten in der Runde: eine Szene springt ein */
const ohneFoto = async b => {
  await b.t('dateien').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from(await testbild(b), 'base64') });
  await b.t('foto').waitFor(); await b.tip('los-meme'); await b.t('ichbins').waitFor();
  await b.p.evaluate(() => new Promise(ok => { const a = indexedDB.open('splashh-bilder', 1); a.onsuccess = () => { const t = a.result.transaction('bilder', 'readwrite'); t.objectStore('bilder').clear(); t.oncomplete = () => { a.result.close(); ok(); }; }; }));
  await b.p.reload(); await b.tip('fortsetzen'); await b.tip('ichbins');
  await b.p.locator('[data-t=bild][data-bild^="szene:"] svg').waitFor(); await b.bild('ersatz');
};
export default [{ n: 3, opt: { runden: 2 }, lauf }, { n: 20, opt: { runden: 2, wahl: 1, schreiber: 8 }, lauf }, { n: 3, name: 'Foto fehlt', opt: {}, lauf: ohneFoto }];
