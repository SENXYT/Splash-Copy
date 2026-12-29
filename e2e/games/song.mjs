/* Song-Duell: offen mit Plädoyer (n=3), Teams + Texteingabe + geheim (n=20). */
const lauf = async b => {
  const s0 = await b.sitzung(), { runden: R, wahl, eingabe, ansingen, teams } = s0.settings, dabei = [];
  const gr = teams && b.n >= 8 ? (b.n >= 12 ? 3 : 2) : 1;
  for (let r = 1; r <= R; r++) {
    const s = await b.zustand(), namen = Object.fromEntries((await b.spieler()).map(p => [p.id, p.name]));
    const alle = s.seiten.flat(); dabei.push(...alle);
    if (s.seiten.some(x => x.length !== gr) || new Set(alle).size !== gr * 2) b.fehler.push('Seiten falsch besetzt: ' + JSON.stringify(s.seiten));
    if (r === 1) await b.bild('thema');
    if (eingabe === 1) { await b.tippe('Lied vom ersten Stuhl'); if (r === 1) await b.bild('eingabe'); await b.tippe('Ein sehr langer erfundener Liedtitel über Gurken im Regen'); }
    if (r === 1) { await b.schliessenUndFortsetzen(); await b.bild('thema-bereit'); }
    await b.tip('weiter-song');
    if (ansingen) { await b.tip('uhr-los'); if (r === 1) await b.bild('buehne'); await b.tip('weiter-buehne'); await b.tip('uhr-los'); await b.tip('weiter-buehne'); }
    const vor = await b.punkte(); let soll;
    if (wahl === 1) {
      const n = b.n - alle.length, gleich = r === 2 && n % 2 === 0;
      await b.reihum(n, async (wer, i) => { if (alle.some(id => namen[id].toLowerCase() === wer.toLowerCase())) b.fehler.push(wer + ' darf nicht wählen'); if (i === 0 && r === 1) await b.bild('stimme'); await b.tip('stimme-' + (gleich ? i % 2 : i < 2 ? 1 : 0)); });
      const z = [0, 0]; for (let i = 0; i < n; i++) z[gleich ? i % 2 : i < 2 ? 1 : 0]++;
      soll = [0, 1].map(x => z[x] === Math.max(...z) ? Math.min(3, 2 + z[x]) : 0);
    } else {
      if (r === 2) { await b.tip('gleichstand'); soll = [2, 2]; } else { await b.tip('stimme-1'); soll = [0, 2]; }
      if (r === 1) await b.bild('wahl'); await b.tip('kueren');
    }
    await b.t('punkte').waitFor(); if (r <= 2) { await b.p.waitForTimeout(1900); await b.bild('aufloesung'); }
    const nach = await b.punkte();
    for (const id of Object.keys(namen)) { const x = s.seiten.findIndex(a => a.includes(id)), so = x < 0 ? 0 : soll[x]; if (nach[id] - vor[id] !== so) b.fehler.push(`Punkte ${namen[id]}: ${nach[id] - vor[id]} statt ${so}`); }
    if (r === 1) { await b.schliessenUndFortsetzen(); await b.t('punkte').waitFor(); }
    await b.tip('naechste');
  }
  // fair: alle gleich oft dran, höchstens einmal Unterschied
  const oft = (await b.spieler()).map(p => dabei.filter(x => x === p.id).length);
  if (Math.max(...oft) - Math.min(...oft) > 1) b.fehler.push('unfaire Auslosung: ' + oft.join(' '));
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [{ n: 3, opt: { runden: 3 }, lauf }, { n: 20, opt: { runden: 4, teams: 1, eingabe: 1, wahl: 1, ansingen: 0 }, lauf }];
