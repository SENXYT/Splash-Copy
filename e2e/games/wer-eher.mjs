/* Wer würde eher: offen (antippen und Finger zählen) und geheim */
const klick = (b, t, id) => b.p.locator(`[data-t=${t}][data-id=${id}]`).click();
const gleich = (b, vor, nach, soll, wo) => { for (const id in vor) if (nach[id] - vor[id] !== (soll[id] ?? 0)) b.fehler.push(`${wo} Punkte ${id}: ${nach[id] - vor[id]} statt ${soll[id] ?? 0}`); };
const schluss = async b => { await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor(); };
const bildAufloesung = async (b, name) => { await b.p.waitForTimeout(1600); await b.bild(name); await b.p.locator('.leib').evaluate(e => e.scrollTop = e.scrollHeight); await b.p.waitForTimeout(100); await b.bild(name + '-unten'); };

const offen = async b => {
  const ids = (await b.spieler()).map(p => p.id);
  for (let r = 1; r <= 3; r++) {
    await b.t('countdown-los').waitFor(); if (r === 1) await b.bild('offen-frage');
    await b.tip('countdown-los');
    if (r === 1) { await b.t('countdown').waitFor(); await b.p.waitForTimeout(150); await b.bild('offen-countdown'); }
    await b.t('ergebnis').waitFor();
    const vor = await b.punkte(), soll = {};
    if (r === 1) { // ein Gewinner direkt
      await klick(b, 'name', ids.at(-1)); await b.bild('offen-antippen'); soll[ids.at(-1)] = 1;
    } else if (r === 2) { // Finger zählen, mit Korrektur und Fortsetzen
      await b.tip('zaehlen');
      for (const id of [ids[0], ids[0], ids[0], ids[1], ids[1], ids[1], ids[2]]) await klick(b, 'finger', id);
      await klick(b, 'weniger', ids[0]);
      await b.schliessenUndFortsetzen(); await b.bild('offen-zaehlen'); soll[ids[1]] = 1;
    } else { // Gleichstand, alle antippen (bis zu fünf)
      const w = ids.slice(0, Math.min(5, ids.length)); for (const id of w) { await klick(b, 'name', id); soll[id] = 1; }
    }
    await b.tip('ergebnis'); await b.t('sieger').waitFor();
    gleich(b, vor, await b.punkte(), soll, 'offen r' + r);
    if (r === 2) { await b.schliessenUndFortsetzen(); gleich(b, vor, await b.punkte(), soll, 'nach Fortsetzen'); }
    await bildAufloesung(b, 'offen-ergebnis' + r);
    await b.tip('naechste');
  }
  await schluss(b);
};
const geheim = async b => {
  const ids = (await b.spieler()).map(p => p.id);
  const muster = [i => i === 0 ? ids[1] : ids[0], i => ids[i % 2], i => ids[i % 3]];
  for (let r = 1; r <= 3; r++) {
    await b.t('abstimmen').waitFor(); if (r === 1) await b.bild('geheim-frage');
    await b.tip('abstimmen');
    const vor = await b.punkte(), wahl = [];
    await b.reihum(b.n, async (_, i) => {
      wahl[i] = muster[r - 1](i); await klick(b, 'name', wahl[i]); if (r === 1 && i === 0) await b.bild('geheim-stimme'); await b.tip('abgeben');
      if (await b.p.locator('[data-t=name][aria-pressed=true]').count()) b.fehler.push('Stimme nach Abgabe noch sichtbar');
      if (r === 1 && i === 0) { await b.schliessenUndFortsetzen(); await b.bild('geheim-uebergabe'); if (await b.da('offen')) b.fehler.push('nach Fortsetzen offen'); }
    });
    const z = {}; for (const w of wahl) z[w] = (z[w] ?? 0) + 1; const max = Math.max(...Object.values(z)), top = ids.filter(i => z[i] === max);
    const soll = {}; ids.forEach((id, i) => soll[id] = (top.includes(id) ? 1 : 0) + (top.includes(wahl[i]) ? 1 : 0));
    await b.t('sieger').waitFor(); gleich(b, vor, await b.punkte(), soll, 'geheim r' + r);
    await bildAufloesung(b, 'geheim-ergebnis' + r);
    await b.tip('naechste');
  }
  await schluss(b);
};
export default [3, 20].flatMap(n => [{ n, name: 'offen', opt: { runden: 3, modus: 0 }, tempo: 2, lauf: offen }, { n, name: 'geheim', opt: { runden: 3, modus: 1 }, lauf: geheim }]);
