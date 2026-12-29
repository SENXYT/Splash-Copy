/* Team-Wette: n=3 jeder für sich, n=20 in vier Teams. */
const lauf = async b => {
  const R = (await b.sitzung()).settings.runden, T = await b.zustand(), solo = b.n < 4;
  if (!solo) { await b.bild('teams'); await b.tip('teams-ok'); }
  const teams = (await b.zustand()).teams, soll = await b.punkte(), namen = Object.fromEntries((await b.spieler()).map(p => [p.id, p.name]));
  if (solo !== T.solo || teams.length !== (solo ? 3 : 4)) b.fehler.push('falsche Teams');
  let zug = 0; const dran = {};
  for (let r = 1; r <= R; r++) {
    for (let d = 0; d < teams.length; d++, zug++) {
      await b.t('person').waitFor(); const s = await b.zustand();
      if (!teams[d].includes(s.person)) b.fehler.push('Person nicht im Team am Zug');
      if ((await b.t('person').innerText()).toUpperCase() !== namen[s.person].toUpperCase()) b.fehler.push('falscher Name');
      dran[s.person] = (dran[s.person] ?? 0) + 1;
      const ok = zug % 3 !== 2, wetten = {};
      const bieter = teams.map((_, i) => i).filter(i => !solo || i !== d);
      if ((await b.t('bieter').count()) !== bieter.length) b.fehler.push('falsche Zahl an Wettenden');
      for (const i of bieter) {
        // eigenes Team wettet in jedem zweiten Zug dagegen, sonst gemischt; das letzte Team setzt auch mal nichts
        const tipp = i === d ? (zug % 2 ? 'nein' : 'ja') : (i + zug) % 2 ? 'ja' : 'nein', n = 1 + (i + zug) % 3;
        if (i === teams.length - 1 && i !== d && zug % 4 === 0) continue;
        await b.tip(`tipp-${i}-${tipp}`); await b.tip(`chip-${i}-${n}`);
        const w = (await b.zustand()).wetten[i]; if (w.tipp !== tipp || w.n !== n) b.fehler.push('Wette falsch gespeichert');
        wetten[i] = { tipp, n };
      }
      if (zug === 1) await b.schliessenUndFortsetzen();
      if (zug <= 1) await b.bild('wetten'); await b.tip('wetten-ok');
      await b.t('zeit-los').waitFor(); if (zug === 0) await b.bild('aufgabe'); await b.tip('zeit-los');
      if (zug === 0) { await b.p.waitForTimeout(500); await b.bild('uhr'); }
      await b.tip(ok ? 'geschafft' : 'nicht');
      teams.forEach((t, i) => {
        const w = wetten[i]; let x = w ? ((w.tipp === 'ja') === ok ? w.n : -w.n) : 0;
        if (i === d && ok && w?.tipp !== 'nein') x += 1;
        for (const id of t) soll[id] = Math.max(0, soll[id] + x);
      });
      const ist = await b.punkte(); for (const i in soll) if (ist[i] !== soll[i]) b.fehler.push(`Punkte ${i}: ${ist[i]} statt ${soll[i]} (Zug ${zug})`);
      await b.t('platz').first().waitFor(); if (zug <= 2) { await b.p.waitForTimeout(1800); await b.bild(ok ? 'geschafft' : 'daneben'); }
      await b.tip(d < teams.length - 1 ? 'naechstes-team' : 'runde-ende');
    }
    await b.t('punkte').waitFor(); if (r === 1) await b.bild('rundenende'); await b.tip('naechste');
  }
  if (Object.values(dran).some(x => x > 1) && !solo) b.fehler.push('jemand doppelt ausgelost, obwohl andere noch nicht dran waren');
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [{ n: 3, opt: { runden: 2 }, tempo: 2, lauf }, { n: 20, opt: { runden: 2, teams: 4 }, tempo: 2, lauf }];
