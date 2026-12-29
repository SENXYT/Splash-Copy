/* Scharade: Einzel und Teams, Tasten und Kippen, Liste korrigieren, Punkte, Fortsetzen. */
const phase = async (b, p) => { const bis = Date.now() + 40000; while (Date.now() < bis) { const s = await b.zustand(); if (s.phase === p) return s; await b.p.waitForTimeout(40); } throw new Error('Phase fehlt: ' + p); };
/* Gerät quer an der Stirn, p = Neigung in Grad (+ = Bildschirm nach oben) */
const kippe = (b, p) => b.p.evaluate(async p => { const [beta, gamma] = p >= 0 ? [0, -(90 - p)] : [180, 90 + p]; for (let i = 0; i < 12; i++) dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta, gamma })); }, p);
const lauf = async b => {
  const set = (await b.sitzung()).settings, ids = (await b.spieler()).map(p => p.id);
  if ((await b.zustand()).phase === 'teams') { const t = (await b.zustand()).teams; if (t[0].length + t[1].length !== ids.length || Math.abs(t[0].length - t[1].length) > 1) b.fehler.push('Teams ungleich'); await b.bild('teams'); await b.tip('teams-ok'); }
  else if (ids.length >= 8 && set.teams === 0) b.fehler.push('keine Teams bei vielen Leuten');
  for (let r = 1; r <= set.runden; r++) {
    const gesehen = [];
    for (let i = 0; i < ids.length; i++) {
      let s = await b.zustand(); const wer = s.reihe[s.i], vor = await b.punkte(), erst = r === 1 && i < 2; gesehen.push(wer);
      if (await b.da('wort')) b.fehler.push('Wort vor dem Start sichtbar');
      if (r === 1 && i === 0) { await b.bild('bereit'); if (await b.da('sensor')) await b.tip('sensor'); }
      await b.tip('start'); if (r === 1 && i === 0) await b.bild('countdown');
      await b.t('wort').waitFor({ timeout: 20000 });
      if (r === 1 && i === 0) { await b.p.waitForTimeout(150); await b.bild('wort'); }
      if (r === 1 && i === 1) { await b.schliessenUndFortsetzen(); if (await b.da('wort')) b.fehler.push('Wort nach dem Fortsetzen sofort sichtbar'); await b.bild('angehalten'); await b.tip('stirn'); await b.t('wort').waitFor(); }
      const soll = [];
      const merke = async ok => soll.push({ w: (await b.zustand()).wort, ok });
      await merke(true); await b.tip('richtig');
      if (erst) {
        await kippe(b, 0); await merke(true); await kippe(b, -60); await kippe(b, -60); // unten = richtig, nur einmal
        await kippe(b, 0); await merke(false); await kippe(b, 60); await kippe(b, 0);
      } else { await merke(false); await b.tip('skip'); }
      const offen = (await b.zustand()); if (offen.phase === 'spielt') soll.push({ w: offen.wort, ok: false });
      s = await phase(b, 'pruefen');
      if (JSON.stringify(s.liste) !== JSON.stringify(soll)) b.fehler.push(`Liste falsch: ${JSON.stringify(s.liste)} statt ${JSON.stringify(soll)}`);
      if (new Set(s.liste.map(e => e.w)).size !== s.liste.length) b.fehler.push('Wort doppelt');
      if (JSON.stringify(await b.punkte()) !== JSON.stringify(vor)) b.fehler.push('Punkte vor dem Prüfen vergeben');
      await b.tip('eintrag', 1); await b.tip('eintrag', soll.length - 1); // ein Treffer weg, einer dazu
      await b.tip('eintrag', 0); // noch ein Treffer weg
      soll[1].ok = !soll[1].ok; soll[soll.length - 1].ok = !soll[soll.length - 1].ok; soll[0].ok = !soll[0].ok;
      const n = soll.filter(e => e.ok).length;
      if (r === 1 && i === 0) await b.bild('pruefen');
      await b.tip('punkte-ok'); await b.warte('ergebnis');
      const nach = await b.punkte(), team = s.teams.find(t => t.includes(wer)) ?? [wer];
      for (const id of ids) { const d = team.includes(id) ? n : 0; if (nach[id] - vor[id] !== d) b.fehler.push(`Punkte ${id}: ${nach[id] - vor[id]} statt ${d}`); }
      if (r === 1 && i === 0) { await b.p.waitForTimeout(1400); await b.bild('stapel'); }
      if (i < ids.length - 1) await b.tip('naechster');
    }
    if (new Set(gesehen).size !== ids.length) b.fehler.push('nicht jeder einmal dran');
    await b.t('punkte').waitFor(); await b.p.waitForTimeout(900); await b.bild('rundenende'); await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [{ n: 3, tempo: 6, opt: { runden: 2, timer: 20 }, lauf }, { n: 20, tempo: 8, opt: { runden: 1, timer: 20 }, lauf }];
