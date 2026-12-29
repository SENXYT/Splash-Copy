/* Fakt oder Fake: beide Modi bis zum Endstand, Punkte gegen Soll */
const klick = (b, t, id) => b.p.locator(`[data-t=${t}][data-id=${id}]`).click();
const lauf = geheim => async b => {
  const s0 = await b.sitzung(), R = s0.settings.runden, ids = s0.players.map(p => p.id), benutzt = new Set();
  for (let r = 1; r <= R; r++) {
    const s = await b.zustand(), vor = await b.punkte(), soll = Object.fromEntries(ids.map(i => [i, 0]));
    if (s.geheim !== geheim) b.fehler.push('falscher Modus');
    if (geheim) {
      await b.reihum(b.n, async (wer, i) => {
        const id = ids[i], richtig = (i + r) % 3 !== 0, joker = (i === 0 && r === 1) || (i === 1 && r === 2);
        const frei = await b.da('joker'); if (frei === benutzt.has(id)) b.fehler.push(`Joker falsch angeboten bei ${wer}`);
        if (joker && frei) { await b.tip('joker'); benutzt.add(id); }
        if (r === 1 && i === 0) { await b.bild('tipp'); }
        soll[id] = richtig ? (joker ? 2 : 1) : 0;
        await b.tip((richtig ? s.satz.w : !s.satz.w) ? 'tipp-fakt' : 'tipp-fake');
        if (r === 1 && i === 1) await b.schliessenUndFortsetzen();
      });
    } else {
      if (r === 1) await b.bild('frage'); await b.tip('countdown'); await b.tip('aufloesen');
      if (r === 1) await b.schliessenUndFortsetzen();
    }
    await b.t('urteil').waitFor();
    if ((await b.t('urteil').getAttribute('data-wahr')) !== (s.satz.w ? '1' : '0')) b.fehler.push('Urteil stimmt nicht mit dem Inhalt überein');
    if (r <= 2) { await b.p.waitForTimeout(2200); await b.bild(s.satz.w ? 'fakt' : 'fake'); }
    if (!geheim) {
      if (r === 2) { await b.tip('alle'); ids.forEach(i => soll[i] = 1); }
      else for (const [k, id] of ids.entries()) if (k % 2 === 0) { await klick(b, 'name', id); soll[id] = 1; }
      if (r === 1) { await b.schliessenUndFortsetzen(); await b.p.locator('[data-t=name][aria-pressed=true]').first().waitFor(); await b.p.waitForTimeout(1800); await b.bild('wahl'); }
      await b.tip('eintragen');
    }
    await b.t('punkte').waitFor(); if (r === 1) { await b.p.waitForTimeout(300); await b.bild('punkte'); }
    const nach = await b.punkte(); for (const i of ids) if (nach[i] - vor[i] !== soll[i]) b.fehler.push(`Runde ${r} Punkte ${i}: ${nach[i] - vor[i]} statt ${soll[i]}`);
    await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [
  { n: 3, name: 'geheim', opt: { runden: 3 }, lauf: lauf(true) }, { n: 20, name: 'Daumen', opt: { runden: 3 }, lauf: lauf(false) },
  { n: 3, name: 'Daumen', opt: { runden: 2, modus: 1 }, lauf: lauf(false) }, { n: 20, name: 'geheim', opt: { runden: 2, modus: 2 }, lauf: lauf(true) },
];
