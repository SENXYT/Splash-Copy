/* Wahrheit oder Pflicht: reihum und zufällig, mit Tauschen, Uhr und Fortsetzen */
const lauf = zufaellig => async b => {
  const ids = (await b.spieler()).map(p => p.id), R = 2, m = zufaellig ? 'zuf-' : 'reihe-';
  let zug = 0, uhr = 0, zuletzt = null;
  for (let r = 1; r <= R; r++) {
    const dran = [];
    for (let i = 0; i < b.n; i++, zug++) {
      await b.t('wahrheit').waitFor(); const id = await b.t('dran').getAttribute('data-id'); dran.push(id);
      if (zug === 0) { await b.p.waitForTimeout(2100); await b.bild(m + 'wahl'); }
      const knopf = ['wahrheit', 'pflicht', 'egal'][zug % 3];
      await b.tip(knopf); await b.t('aufgabe').waitFor();
      let typ = await b.t('aufgabe').getAttribute('data-typ');
      if (knopf !== 'egal' && typ !== (knopf === 'wahrheit' ? 'W' : 'P')) b.fehler.push('falscher Typ: ' + typ);
      if (zug < 2) { await b.p.waitForTimeout(700); await b.bild(m + 'aufgabe'); }
      if (zug % 4 === 1) {
        const alt = (await b.zustand()).karte.t; await b.tip('andere');
        const neu = (await b.zustand()).karte; if (neu.t === alt) b.fehler.push('keine neue Aufgabe'); if (neu.typ !== typ) b.fehler.push('Typ beim Tauschen gewechselt');
        if (!(await b.t('andere').isDisabled())) b.fehler.push('zweimal tauschen möglich');
      }
      if (zug === 1) { await b.schliessenUndFortsetzen(); await b.t('aufgabe').waitFor(); if (!(await b.t('andere').isDisabled())) b.fehler.push('Tausch nach Fortsetzen wieder frei'); }
      const karte = (await b.zustand()).karte;
      if (karte.zeit && uhr < 2) { uhr++; await b.tip('uhr-knopf'); await b.p.waitForTimeout(150); await b.bild(m + 'uhr'); await b.p.getByText('Zeit ist um').waitFor(); }
      const ok = zug % 5 !== 3, vor = await b.punkte(), soll = ok ? (karte.typ === 'P' ? 2 : 1) : 0;
      await b.tip(ok ? 'geschafft' : 'gekniffen');
      const nach = await b.punkte(); for (const x of ids) { const s = x === id ? soll : 0; if (nach[x] - vor[x] !== s) b.fehler.push(`Punkte ${x}: ${nach[x] - vor[x]} statt ${s}`); }
      if (zug === 0) { await b.p.waitForTimeout(2100); await b.bild(m + 'naechster'); }
    }
    if (new Set(dran).size !== b.n) b.fehler.push('nicht jeder genau einmal dran');
    if (!zufaellig && dran.join() !== ids.join()) b.fehler.push('Reihenfolge nicht reihum');
    if (dran[0] === zuletzt) b.fehler.push('zweimal direkt hintereinander');
    zuletzt = dran.at(-1);
    await b.t('punkte').waitFor(); await b.bild(m + 'bilanz'); await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [3, 20].flatMap(n => [{ n, name: 'reihum', opt: { runden: 2, reihenfolge: 0 }, lauf: lauf(false) }, { n, name: 'zufall', opt: { runden: 2, reihenfolge: 1 }, lauf: lauf(true) }]);
