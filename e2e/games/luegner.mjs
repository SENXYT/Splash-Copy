/* Lügner: laut und getippt, erwischt und entwischt. */
const punkte = async (b, vor, soll, wo) => { const nach = await b.punkte(); for (const i of Object.keys(nach)) if (nach[i] - vor[i] !== (soll[i] ?? 0)) b.fehler.push(`${wo}: Punkte ${i} ${nach[i] - vor[i]} statt ${soll[i] ?? 0}`); };
const lauf = async b => {
  const s0 = await b.sitzung(), R = s0.settings.runden, getippt = s0.settings.art === 1;
  for (let r = 1; r <= R; r++) {
    const s = await b.zustand(), leute = await b.spieler(), ids = leute.map(p => p.id), namen = Object.fromEntries(leute.map(p => [p.id, p.name]));
    const frage = id => id === s.luegner ? s.anders : s.mehr;
    const soll = (txt, id) => { if (!txt.toUpperCase().includes(frage(id).toUpperCase())) b.fehler.push(`${namen[id]} sieht die falsche Frage: ${txt}`); };
    if (s.mehr === s.anders) b.fehler.push('Fragen gleich');
    if (getippt) {
      await b.reihum(b.n, async (wer, i) => {
        const id = ids[i]; soll(await b.t('offen').innerText(), id);
        if (i === 0 && r === 1) await b.bild('eingabe');
        await b.tippe(id === s.luegner ? '99' : `${i + 3} Stück`);
        if (await b.da('offen')) b.fehler.push('Eingabe bleibt sichtbar');
        if (i === 0 && r === 1) await b.schliessenUndFortsetzen();
      });
      await b.t('frage-zeigen').waitFor(); if (await b.t('antwort').count() !== b.n) b.fehler.push('nicht alle Antworten');
      if ((await b.p.locator('main').innerText()).includes(s.mehr)) b.fehler.push('Mehrheitsfrage zu früh');
    } else {
      if (r === 1) { const t = await b.halten(); soll(t, ids[0]); await b.tip('weiter'); await b.schliessenUndFortsetzen(); const k = await b.karten(b.n - 1); for (const id of ids.slice(1)) soll(k[namen[id]], id); }
      else { const k = await b.karten(); for (const id of ids) soll(k[namen[id]], id); }
      await b.t('frage-zeigen').waitFor();
    }
    if (r <= 2) await b.bild(getippt ? 'liste' : 'ansage'); await b.tip('frage-zeigen');
    if (!(await b.t('echte-frage').innerText()).toUpperCase().includes(s.mehr.toUpperCase())) b.fehler.push('falsche Mehrheitsfrage');
    await b.p.waitForTimeout(500); if (r === 1) { await b.bild('frage'); await b.schliessenUndFortsetzen(); }
    await b.tip('abstimmen'); const fangen = r % 2 === 1, vor = await b.punkte();
    await b.p.locator(`[data-t=name][data-id=${fangen ? s.luegner : ids.find(i => i !== s.luegner)}]`).click();
    if (r === 1) await b.bild('wahl'); await b.tip('aufdecken'); await b.t('punkte').waitFor({ state: 'attached' });
    await punkte(b, vor, fangen ? Object.fromEntries(ids.filter(i => i !== s.luegner).map(i => [i, 2])) : { [s.luegner]: 3 }, fangen ? 'erwischt' : 'entwischt');
    if (r === 1) { await b.p.waitForTimeout(750); await b.bild('nase-waechst'); }
    if (r <= 2) { await b.p.waitForTimeout(1900); await b.bild(fangen ? 'erwischt' : 'entwischt'); }
    await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [{ n: 3, opt: { runden: 2 }, lauf }, { n: 20, opt: { runden: 2 }, lauf }, { n: 3, name: 'getippt', opt: { runden: 2, art: 1 }, lauf }, { n: 20, name: 'getippt', opt: { runden: 2, art: 1 }, lauf }];
