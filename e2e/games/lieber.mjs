/* Würdest du eher: offen (zählen) und geheim mit Punkten für Mehrheit oder Minderheit */
const klick = (b, t) => b.tip(t);
const schluss = async b => { await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor(); };
const bildAus = async (b, name) => { await b.p.waitForTimeout(1700); await b.bild(name); await b.p.locator('.leib').evaluate(e => e.scrollTop = e.scrollHeight); await b.p.waitForTimeout(100); await b.bild(name + '-unten'); };

const offen = async b => {
  const n = b.n;
  for (let r = 1; r <= 3; r++) {
    await b.t('zaehlen').waitFor(); if (r === 1) { await b.p.waitForTimeout(200); await b.bild('offen-frage'); }
    await klick(b, 'zaehlen'); await b.t('mehr').waitFor();
    let a = Math.floor(n / 2);
    if (r === 1) { await klick(b, 'mehr'); a++; await b.bild('offen-zaehlen'); await b.schliessenUndFortsetzen(); }
    if (r === 2) while (a > 0) { await klick(b, 'weniger'); a--; }
    if (+(await b.t('fuer-a').innerText()) !== a) b.fehler.push('Zähler falsch');
    if (+(await b.t('fuer-b').innerText()) !== n - a) b.fehler.push('Rest für B falsch');
    await klick(b, 'aufdecken'); await b.t('ergebnis').waitFor();
    if (+(await b.t('ergebnis').getAttribute('data-a')) !== a) b.fehler.push('Ergebnis zeigt falsche Zahl');
    if (Object.values(await b.punkte()).some(Boolean)) b.fehler.push('Punkte im offenen Modus');
    await bildAus(b, 'offen-aus' + r); await klick(b, 'naechste');
  }
  await schluss(b);
};
const geheim = minderheit => async b => {
  const ids = (await b.spieler()).map(p => p.id), n = b.n, m = minderheit ? 'minder-' : 'mehr-';
  /* r1: klare Mehrheit A, r2: alle B, r3: Mehrheit B */
  const muster = [i => i === n - 1 ? 1 : 0, () => 1, i => i < Math.floor((n - 1) / 2) ? 0 : 1];
  for (let r = 1; r <= 3; r++) {
    await b.t('abstimmen').waitFor(); if (r === 1) { await b.bild(m + 'frage'); if (await b.da('uhr')) await b.p.waitForTimeout(100); }
    await klick(b, 'abstimmen');
    const vor = await b.punkte(), wahl = [];
    await b.reihum(n, async (_, i) => {
      wahl[i] = muster[r - 1](i); await klick(b, 'seite-' + 'ab'[wahl[i]]); if (r === 1 && i === 0) await b.bild(m + 'stimme'); await klick(b, 'abgeben');
      if (await b.da('seite-a')) b.fehler.push('Wahl nach Abgabe noch sichtbar');
      if (r === 1 && i === 1) await b.schliessenUndFortsetzen();
    });
    await b.t('ergebnis').waitFor();
    const a = wahl.filter(w => w === 0).length; let w = a * 2 === n ? -1 : a * 2 > n ? 0 : 1;
    if (minderheit && w >= 0) w = a === 0 || a === n ? -1 : 1 - w;
    const nach = await b.punkte();
    ids.forEach((id, i) => { const soll = wahl[i] === w ? 1 : 0; if (nach[id] - vor[id] !== soll) b.fehler.push(`r${r} Punkte ${id}: ${nach[id] - vor[id]} statt ${soll}`); });
    await bildAus(b, m + 'aus' + r); await klick(b, 'naechste');
  }
  await schluss(b);
};
export default [3, 20].flatMap(n => [
  { n, name: 'offen', opt: { runden: 3, modus: 0 }, lauf: offen },
  { n, name: 'mehrheit', opt: { runden: 3, modus: 1, punktefuer: 0 }, lauf: geheim(false) },
  { n, name: 'minderheit', opt: { runden: 3, modus: 1, punktefuer: 1, timer: 60 }, lauf: geheim(true) },
]);
