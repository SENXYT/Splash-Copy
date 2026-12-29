/* Spion: Anklage richtig und falsch, Ort richtig und falsch getippt, Zeit um. */
const lage = async b => {
  const s = await b.zustand(), namen = Object.fromEntries((await b.spieler()).map(p => [p.id, p.name])), ids = Object.keys(namen);
  return { s, namen, ids, brav: ids.filter(i => !s.spione.includes(i)) };
};
const karten = async (b, r) => {
  const { s, namen, ids } = await lage(b), rollen = (await b.sitzung()).settings.rollen;
  if (r === 1) { await b.halten(); await b.tip('weiter'); await b.schliessenUndFortsetzen(); await b.karten(b.n - 1); return; }
  const k = await b.karten();
  for (const id of ids) {
    const txt = k[namen[id]].toUpperCase(), spion = s.spione.includes(id);
    if (spion && (txt.includes(s.ort.toUpperCase()) || !txt.includes('SPION'))) b.fehler.push(`Spionkarte falsch: ${txt}`);
    if (!spion && !txt.includes(s.ort.toUpperCase())) b.fehler.push(`${namen[id]} sieht den Ort nicht: ${txt}`);
    if (!spion && rollen && !txt.includes(s.rollen[id].toUpperCase())) b.fehler.push(`${namen[id]} sieht die Rolle nicht: ${txt}`);
  }
};
const punkte = async (b, vor, soll, wo) => { const nach = await b.punkte(); for (const i of Object.keys(nach)) if (nach[i] - vor[i] !== (soll[i] ?? 0)) b.fehler.push(`${wo}: Punkte ${i} ${nach[i] - vor[i]} statt ${soll[i] ?? 0}`); };
const alle = (ids, n) => Object.fromEntries(ids.map(i => [i, n]));
const ende = async (b, r, name) => {
  await b.p.locator('[data-t=lupenfeld][data-da="1"]').waitFor(); await b.p.waitForTimeout(600);
  if (r <= 3) await b.bild(name); await b.tip('naechste');
};
const lauf = async b => {
  const s0 = await b.sitzung(), R = s0.settings.runden;
  for (let r = 1; r <= R; r++) {
    await karten(b, r);
    const { s, ids, brav } = await lage(b), vor = await b.punkte();
    if (s.spione.length !== s0.settings.spione) b.fehler.push('falsche Spionzahl');
    if (s.liste.length < 12 || s.liste.length > 20 || !s.liste.includes(s.ort) || new Set(s.liste).size !== s.liste.length) b.fehler.push('Ortsliste falsch: ' + s.liste.length);
    await b.t('anklagen').waitFor();
    if (r === 1) { await b.bild('fragen'); await b.tip('orte'); await b.bild('orte'); await b.schliessenUndFortsetzen(); await b.tip('orte-zu'); }
    const waehle = id => b.p.locator(`[data-t=name][data-id=${id}]`).click();
    if (r === 1 || r === 2) {
      const gut = r === 1; await b.tip('anklagen'); await waehle(gut ? s.spione.at(-1) : brav[0]); if (gut) await b.bild('anklage'); await b.tip('urteil');
      await b.t('punkte').waitFor({ state: 'attached' }); await punkte(b, vor, gut ? alle(brav, 1) : alle(s.spione, 2), gut ? 'erwischt' : 'Fehlgriff');
      if (r === 2) { await b.p.waitForTimeout(700); await b.bild('lupe'); }
      await ende(b, r, gut ? 'erwischt' : 'fehlgriff');
    } else {
      const gut = r === 3; await b.tip('enttarnen'); await b.p.locator('[data-t=ort]').filter({ hasText: new RegExp(gut ? `^${s.ort}$` : `^${s.liste.find(o => o !== s.ort)}$`) }).click();
      if (gut) await b.bild('raten'); await b.tip('tippen');
      await b.t('punkte').waitFor({ state: 'attached' }); await punkte(b, vor, gut ? alle(s.spione, 3) : alle(brav, 1), gut ? 'geraten' : 'verraten');
      await ende(b, r, gut ? 'geraten' : 'verraten');
    }
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
const zeit = async b => {
  await karten(b, 2); const { s, brav } = await lage(b), vor = await b.punkte();
  await b.t('urteil').waitFor(); if (await b.da('zurueck')) b.fehler.push('Nach Zeitablauf gibt es ein Zurück'); await b.bild('zeit');
  await b.p.locator(`[data-t=name][data-id=${brav[0]}]`).click(); await b.tip('urteil');
  await punkte(b, vor, alle(s.spione, 2), 'Zeit'); await ende(b, 1, 'nach-zeit'); await b.t('fertig').waitFor();
};
export default [{ n: 3, opt: { runden: 4, timer: 900 }, lauf }, { n: 20, opt: { runden: 4, timer: 900, spione: 3 }, lauf }, { n: 3, name: 'Zeit', opt: { runden: 1, timer: 60, rollen: 0 }, lauf: zeit }];
