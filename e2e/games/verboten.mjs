/* Verbotene Wörter: n=3 jeder für sich, n=20 in Teams. */
const lauf = async b => {
  const R = (await b.sitzung()).settings.runden, T = await b.zustand(), solo = b.n < 4;
  if (T.solo !== solo) b.fehler.push('falscher Modus');
  if (!solo) {
    await b.bild('teams');
    const erst = b.t('spieler-team').first(), vor = await erst.getAttribute('data-team'); await erst.click();
    if ((await erst.getAttribute('data-team')) === vor) b.fehler.push('Antippen wechselt das Team nicht');
    for (let i = 1; i < T.teams.length; i++) await erst.click();
    if ((await erst.getAttribute('data-team')) !== vor) b.fehler.push('Team nicht im Kreis');
    await b.tip('teams-ok');
  }
  const teams = (await b.zustand()).teams, soll = await b.punkte(), namen = Object.fromEntries((await b.spieler()).map(p => [p.id, p.name]));
  let zug = 0;
  for (let r = 1; r <= R; r++) {
    for (let d = 0; d < teams.length; d++, zug++) {
      await b.t('erklaerer').waitFor(); const s = await b.zustand(), wer = teams[d][(r - 1) % teams[d].length];
      if (JSON.stringify(s.teams) !== JSON.stringify(teams)) b.fehler.push('Teams haben sich geändert');
      if ((await b.t('erklaerer').innerText()).toUpperCase() !== namen[wer].toUpperCase()) b.fehler.push('falsche Person erklärt');
      if (await b.da('begriff')) b.fehler.push('Begriff vor dem Start sichtbar');
      if (zug === 0) await b.bild('bereit');
      await b.tip('start'); await b.t('begriff').waitFor();
      const karte = (await b.zustand()).karte, text = (await b.p.locator('.g-verboten-karte').innerText()).toUpperCase();
      for (const w of [karte.w, ...karte.v]) if (!text.includes(w.toUpperCase())) b.fehler.push('Karte unvollständig: ' + w);
      if (zug === 0) await b.bild('zug');
      const rater = teams.flat().find(i => i !== wer && i !== teams[(zug + 1) % teams.length][0]); // wer aufpasst, sieht die Karte und darf nicht raten
      const richtig = async () => { await b.tip('richtig'); if (solo) { if (zug === 0) await b.bild('wer'); await b.p.locator(`[data-t=name][data-id=${rater}]`).click(); } };
      if (zug === 1) { await b.tip('verboten'); await b.p.waitForTimeout(350); await b.bild('buzzer'); } else { await richtig(); await richtig(); await b.tip('verboten'); }
      await b.tip('passen');
      if (zug === 1) {
        await b.schliessenUndFortsetzen(); await b.t('karte-zeigen').waitFor();
        if (await b.da('begriff')) b.fehler.push('Begriff nach Fortsetzen sofort sichtbar');
        await b.bild('fortgesetzt'); await b.tip('karte-zeigen');
      }
      await b.t('werten').waitFor(); await b.p.waitForTimeout(900);
      const zeilen = (await b.zustand()).protokoll;
      // letzte Zeile (offene Karte) einmal durchschalten: nicht gezählt -> richtig
      const n = zeilen.length; let extra = 0;
      if (zug === 0) { await b.t('zeile').nth(n - 1).click(); if (solo) await b.p.locator(`[data-t=name][data-id=${rater}]`).click(); extra = 1; await b.p.waitForTimeout(600); await b.bild('bilanz'); }
      const nr = zeilen.filter(z => z.erg === 'richtig').length + extra, netto = nr - zeilen.filter(z => z.erg === 'verboten').length;
      if (netto !== (zug === 1 ? -1 : 1 + extra)) b.fehler.push('Netto falsch: ' + netto);
      for (const i of teams[d]) soll[i] += netto;
      if (solo) soll[rater] += nr;
      await b.tip('werten');
      const ist = await b.punkte(); for (const i in soll) if (ist[i] !== soll[i]) b.fehler.push(`Punkte ${i}: ${ist[i]} statt ${soll[i]} (Zug ${zug})`);
    }
    await b.t('punkte').waitFor(); if (r === 1) await b.bild('rundenende'); await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [{ n: 3, opt: { runden: 2, timer: 60 }, tempo: 10, lauf }, { n: 20, opt: { runden: 2, timer: 60, teams: 3 }, tempo: 10, lauf }];
