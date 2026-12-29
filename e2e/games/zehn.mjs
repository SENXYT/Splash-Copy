/* 10/10, aber: Note geheim wählen, tippen (einzeln, Teams, gemeinsam), Punkte nachrechnen */
const waehle = async (b, n) => { await b.tip('z' + n); await b.tip('zahl-ok'); };
const lauf = modusSoll => async b => {
  const R = (await b.sitzung()).settings.runden;
  for (let r = 1; r <= R; r++) {
    let s = await b.zustand(); const sp = await b.spieler(), namen = Object.fromEntries(sp.map(p => [p.id, p.name]));
    if (s.art !== modusSoll) b.fehler.push(`Modus ${s.art} statt ${modusSoll}`);
    if (s.wer !== sp[(r - 1) % b.n].id) b.fehler.push('falsche Person dran');
    const wert = [7, 10, 1, 4][(r - 1) % 4];
    await b.reihum(1, async wer => { if (wer.toUpperCase() !== namen[s.wer].toUpperCase()) b.fehler.push('falscher Name ' + wer); if (r === 1) await b.bild('note'); await waehle(b, wert); });
    await b.p.waitForTimeout(100);
    s = await b.zustand(); if (s.wert !== wert) b.fehler.push('Note nicht gespeichert');
    // Tipps: abwechselnd genau, eins daneben, weit daneben
    const andere = sp.map(p => p.id).filter(i => i !== s.wer), arten = [wert, wert > 1 ? wert - 1 : 2, wert > 5 ? wert - 4 : wert + 4];
    let gr; if (s.art === 'einzeln') gr = andere.map(i => [i]); else if (s.art === 'gemeinsam') gr = [andere]; else gr = s.teams.map(t => t.filter(i => i !== s.wer)).filter(t => t.length);
    const tipps = gr.map((_, i) => arten[(i + r - 1) % 3]);
    const eins = async i => { if (r === 1 && i === 0) await b.bild('tippen'); await waehle(b, tipps[i]); if (r === 1 && i === 0) await b.schliessenUndFortsetzen(); };
    const vor = await b.punkte();
    if (s.art === 'einzeln') await b.reihum(gr.length, (_, i) => eins(i)); else for (let i = 0; i < gr.length; i++) { await b.t('zahl-ok').waitFor(); await eins(i); }
    await b.p.locator('[data-t=automat]').waitFor(); if (r === 1) { await b.p.waitForTimeout(700); await b.bild('rattern'); }
    await b.p.locator('[data-t=automat][data-da="1"]').waitFor({ timeout: 20000 }); await b.p.waitForTimeout(1200);
    if ((await b.t('wert').innerText()) !== String(wert)) b.fehler.push('Zähler zeigt falschen Wert');
    if (r <= 2) await b.bild('aufloesung' + r);
    if (r === 1) { await b.t('punkte').scrollIntoViewIfNeeded(); await b.bild('punkte'); }
    const nach = await b.punkte(), soll = Object.fromEntries(sp.map(p => [p.id, 0]));
    gr.forEach((ids, i) => ids.forEach(id => { soll[id] = tipps[i] === wert ? 3 : Math.abs(tipps[i] - wert) === 1 ? 1 : 0; }));
    for (const p of sp) if (nach[p.id] - vor[p.id] !== soll[p.id]) b.fehler.push(`Punkte ${p.name}: ${nach[p.id] - vor[p.id]} statt ${soll[p.id]}`);
    await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [{ n: 3, opt: { runden: 3 }, lauf: lauf('einzeln') }, { n: 20, opt: { runden: 2 }, lauf: lauf('teams') }, { n: 20, name: 'gemeinsam', opt: { runden: 2, modus: 3 }, lauf: lauf('gemeinsam') }];
