/* Wie gut kennen wir uns: alle richtig, niemand richtig, gemischt */
const waehle = async (b, i) => { await b.t('antwort').nth(i).click(); await b.tip('antwort-ok'); };
const lauf = teamsSoll => async b => {
  const R = (await b.sitzung()).settings.runden;
  for (let r = 1; r <= R; r++) {
    let s = await b.zustand(); const sp = await b.spieler(), namen = Object.fromEntries(sp.map(p => [p.id, p.name]));
    if (!!s.teams !== teamsSoll) b.fehler.push('falscher Modus');
    if (s.wer !== sp[(r - 1) % b.n].id) b.fehler.push('falsche Person dran');
    const antwort = (r + 1) % 4, fall = ['alle', 'keiner', 'gemischt'][(r - 1) % 3];
    await b.reihum(1, async wer => { if (wer.toUpperCase() !== namen[s.wer].toUpperCase()) b.fehler.push('falscher Name ' + wer); if (r === 1) await b.bild('selbst'); await waehle(b, antwort); });
    await b.p.waitForTimeout(100);
    s = await b.zustand(); if (s.antwort !== antwort) b.fehler.push('Antwort nicht gespeichert');
    const gr = s.teams ? s.teams.map(t => t.filter(i => i !== s.wer)).filter(t => t.length) : sp.filter(p => p.id !== s.wer).map(p => [p.id]);
    const tipps = gr.map((_, i) => fall === 'alle' || (fall === 'gemischt' && i % 2 === 0) ? antwort : (antwort + 1) % 4);
    const eins = async i => { if (r === 1 && i === 0) await b.bild('tippen'); await waehle(b, tipps[i]); if (r === 1 && i === 0) await b.schliessenUndFortsetzen(); };
    const vor = await b.punkte();
    if (s.teams) for (let i = 0; i < gr.length; i++) { await b.t('antwort-ok').waitFor(); await eins(i); } else await b.reihum(gr.length, (_, i) => eins(i));
    await b.t('tafel').waitFor(); if (r === 1) { await b.p.waitForTimeout(900); await b.bild('streichen'); }
    await b.p.locator('[data-t=tafel][data-da="1"]').waitFor({ timeout: 20000 }); await b.p.waitForTimeout(1300);
    if (await b.da('alle') !== (fall === 'alle') || await b.da('keiner') !== (fall === 'keiner')) b.fehler.push('falscher Spruch bei ' + fall);
    if (r <= 3) await b.bild('aufloesung-' + fall);
    if (r === 1) { await b.t('punkte').scrollIntoViewIfNeeded(); await b.bild('punkte'); }
    const nach = await b.punkte(), soll = Object.fromEntries(sp.map(p => [p.id, 0]));
    gr.forEach((ids, i) => ids.forEach(id => { if (tipps[i] === antwort) soll[id] = 2; })); if (tipps.every(t => t === antwort)) soll[s.wer] = 1;
    for (const p of sp) if (nach[p.id] - vor[p.id] !== soll[p.id]) b.fehler.push(`Punkte ${p.name}: ${nach[p.id] - vor[p.id]} statt ${soll[p.id]}`);
    await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [{ n: 3, opt: { runden: 3 }, lauf: lauf(false) }, { n: 20, opt: { runden: 3 }, lauf: lauf(true) }];
