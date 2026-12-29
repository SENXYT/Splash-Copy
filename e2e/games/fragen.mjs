/* 100 Fragen: Tiefe steigt, Anschlussfrage, Überspringen, keine Punkte */
const TIEF = (m, r, R) => m === 1 ? 1 : m === 2 ? 3 : m === 3 ? 0 : Math.min(3, 1 + Math.floor((r - 1) * 3 / Math.max(3, R)));
const lauf = async b => {
  const s0 = await b.sitzung(), R = s0.settings.runden, m = s0.settings.tiefe, anfang = [], texte = new Set();
  for (let r = 1; r <= R; r++) {
    await b.t('karte').waitFor(); let s = await b.zustand(); const sp = await b.spieler(), name = sp.find(p => p.id === s.wer).name;
    anfang.push(s.wer);
    const pruefe = async s => {
      const t = await b.t('karte').innerText(); if (!t.includes(s.f)) b.fehler.push('Karte zeigt andere Frage');
      const soll = TIEF(m, r, R); if (soll && s.d !== soll) b.fehler.push(`Runde ${r}: Tiefe ${s.d} statt ${soll}`);
      if (texte.has(s.f)) b.fehler.push('Frage doppelt: ' + s.f); texte.add(s.f);
      if (await b.da('anschluss')) b.fehler.push('Anschlussfrage schon offen');
    };
    await b.p.waitForTimeout(r <= 2 ? 700 : 30); await pruefe(s);
    if (!(await b.p.locator('.spiel').innerText()).toUpperCase().includes(name.toUpperCase())) b.fehler.push('Anfänger fehlt');
    if (r === 1) {
      await b.bild('karte'); await b.tip('nachhaken'); await b.p.waitForTimeout(500); await b.bild('nachhaken');
      if ((await b.t('anschluss').innerText()).trim() !== s.a) b.fehler.push('falsche Anschlussfrage');
      await b.schliessenUndFortsetzen(); if (!(await b.da('anschluss'))) b.fehler.push('Anschlussfrage nach Fortsetzen weg');
      await b.tip('ueberspringen'); await b.p.waitForTimeout(600); const neu = await b.zustand(); if (neu.f === s.f) b.fehler.push('Überspringen ändert nichts');
      if ((await b.sitzung()).runde !== 1) b.fehler.push('Überspringen zählt als Runde'); await pruefe(neu); await b.bild('uebersprungen');
    }
    if (r === R) { await b.p.waitForTimeout(700); await b.bild('letzte'); }
    await b.tip('naechste');
  }
  const erwartet = Math.min(R, b.n); if (new Set(anfang).size !== erwartet) b.fehler.push(`Nur ${new Set(anfang).size} verschiedene Anfänger`);
  if (Object.values(await b.punkte()).some(x => x)) b.fehler.push('Es wurden Punkte vergeben');
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [{ n: 3, opt: { runden: 6 }, lauf }, { n: 20, opt: { runden: 21 }, lauf }, { n: 3, name: 'nur tief', opt: { runden: 4, tiefe: 2 }, lauf }];
