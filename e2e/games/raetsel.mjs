/* Düstere Rätsel: Lösung geheim, Fragen zählen, Hinweise, Lösen und Aufgeben, Punkte gegen Soll */
const lauf = async b => {
  const s0 = await b.sitzung(), R = s0.settings.runden, ids = s0.players.map(p => p.id), name = id => s0.players.find(p => p.id === id).name;
  let vorher = null;
  for (let r = 1; r <= R; r++) {
    const s = await b.zustand(), vor = await b.punkte(), li = ids.indexOf(s.leiter);
    if (vorher !== null && li !== (vorher + 1) % b.n) b.fehler.push('Fallleitung nicht reihum'); vorher = li;
    if ((await b.p.locator('body').innerText()).includes(s.fall.loesung)) b.fehler.push('Lösung offen sichtbar');
    if (r === 1) await b.bild('leitung');
    const txt = await b.halten(); if (!txt.includes(s.fall.loesung)) b.fehler.push('Leitung sieht die Lösung nicht');
    await b.tip('los-fragen'); if (r === 1) await b.bild('fall');
    await b.tip('ja'); if (r === 1) { await b.p.waitForTimeout(350); await b.bild('wort-ja'); }
    await b.tip('nein'); await b.tip('unwichtig'); if (r === 1) { await b.p.waitForTimeout(350); await b.bild('wort-unwichtig'); }
    const hinweise = [0, 1, 3, 0][(r - 1) % 4];
    for (let i = 0; i < hinweise; i++) await b.tip('hinweis');
    if (hinweise === 3 && await b.da('hinweis')) b.fehler.push('mehr als drei Hinweise');
    if (r === 1) { await b.tip('spicken'); if ((await b.p.locator('body').innerText()).includes(s.fall.loesung)) b.fehler.push('Lösung ohne Halten sichtbar'); const t = await b.halten(); if (!t.includes(s.fall.loesung)) b.fehler.push('Nachlesen geht nicht'); await b.tip('zurueck'); await b.schliessenUndFortsetzen(); }
    const z = await b.zustand(); if (z.fragen !== 3 || z.genutzt !== hinweise) b.fehler.push(`Zähler: ${z.fragen} Fragen, ${z.genutzt} Hinweise`);
    if (hinweise) { await b.p.waitForTimeout(900); await b.bild('hinweise' + hinweise); }
    const soll = Object.fromEntries(ids.map(i => [i, 0])), auf = r % 4 === 0;
    if (auf) { await b.tip('aufgeben'); await b.tip('aufgeben'); }
    else {
      await b.tip('geloest'); if (await b.p.locator(`[data-t=name][data-id=${s.leiter}]`).count()) b.fehler.push('Leitung kann selbst gewinnen');
      if (r === 1) await b.bild('wahl');
      const id = ids[(li + 2) % b.n]; await b.p.locator(`[data-t=name][data-id=${id}]`).click();
      soll[id] = Math.max(1, 3 - hinweise); soll[s.leiter] = 1;
    }
    await b.t('loesung').waitFor(); await b.p.waitForTimeout(r <= 4 ? 2400 : 0); if (r <= 4) await b.bild(auf ? 'ungeloest' : 'geloest');
    if (r === 1) await b.schliessenUndFortsetzen();
    const nach = await b.punkte(); for (const i of ids) if (nach[i] - vor[i] !== soll[i]) b.fehler.push(`Runde ${r} Punkte ${name(i)}: ${nach[i] - vor[i]} statt ${soll[i]}`);
    await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
/* Zeitlimit läuft ab: keine Antworten mehr, Auflösen mit einem Tipp */
const zeit = async b => {
  await b.halten(); await b.tip('los-fragen'); await b.p.waitForTimeout(2800);
  if (await b.da('ja')) b.fehler.push('nach Ablauf noch Antworten möglich'); await b.bild('zeit-um');
  await b.tip('aufgeben'); await b.t('loesung').waitFor(); await b.tip('naechste'); await b.t('fertig').waitFor();
};
export default [{ n: 3, opt: { runden: 4 }, lauf }, { n: 20, opt: { runden: 4 }, lauf }, { n: 3, name: 'Zeit', opt: { runden: 1, timer: 60 }, lauf: zeit }];
