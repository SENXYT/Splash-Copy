/* Bombe: Standardrunden mit Namen, freies Weiterreichen, Variante mit Leben. */
const warteAuf = async (b, phase) => { const bis = Date.now() + 40000; while (Date.now() < bis) { if ((await b.zustand())?.phase === phase) return; await b.p.waitForTimeout(40); } throw new Error('Phase fehlt: ' + phase); };
/* Sichtbarer Text darf keine Zeit verraten */
const keineZeit = async b => { if (await b.da('uhr')) b.fehler.push('Uhr sichtbar'); if (/\d+\s*(s\b|Sek)|\d:\d\d/.test(await b.p.locator('.spiel').innerText())) b.fehler.push('Zeit ablesbar'); };
const punkteCheck = (b, vor, nach, soll) => { for (const i of Object.keys(vor)) if (nach[i] - vor[i] !== (soll[i] ?? 0)) b.fehler.push(`Punkte ${i}: ${nach[i] - vor[i]} statt ${soll[i] ?? 0}`); };

const normal = async b => {
  const set = (await b.sitzung()).settings, ids = (await b.spieler()).map(p => p.id);
  for (let r = 1; r <= set.runden; r++) {
    let s = await b.zustand();
    if (s.lunte < set.min || s.lunte > set.max) b.fehler.push('Lunte außerhalb der Grenzen: ' + s.lunte);
    if (r === 1) { await b.bild('bereit'); await b.schliessenUndFortsetzen(); }
    const vor = await b.punkte();
    await b.tip('zuenden'); await b.t('kategorie').waitFor(); await keineZeit(b);
    let halter = s.halter;
    if (set.namen) for (let k = 0; k < 3 && (await b.zustand()).phase === 'tickt'; k++) {
      await b.t('bombe-weiter').click({ timeout: 2000 }).catch(() => {});
      const neu = (await b.zustand()).halter; if ((await b.zustand()).phase === 'tickt') { const soll = ids[(ids.indexOf(halter) + 1) % ids.length]; if (neu !== soll) b.fehler.push('Sitzordnung falsch'); halter = neu; }
    }
    if (r === 1) await b.bild('tickt');
    let opfer;
    if (set.namen) { await warteAuf(b, 'knall'); opfer = (await b.zustand()).opfer; if (opfer !== (await b.zustand()).halter) b.fehler.push('falsches Opfer'); }
    else { await warteAuf(b, 'wer'); if (r === 1) await b.bild('wer'); opfer = ids[r % ids.length]; await b.p.locator(`[data-t=name][data-id=${opfer}]`).click(); }
    await b.t('punkte').waitFor(); await keineZeit(b); if (r === 1) { await b.p.waitForTimeout(1200); await b.bild('knall'); await b.schliessenUndFortsetzen(); }
    punkteCheck(b, vor, await b.punkte(), Object.fromEntries(ids.filter(i => i !== opfer).map(i => [i, 1])));
    if ((await b.zustand()).striche[opfer] < 1) b.fehler.push('kein Strich');
    await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
const leben = async b => {
  const ids = (await b.spieler()).map(p => p.id);
  for (let nr = 1; nr <= 80; nr++) {
    const vor = await b.punkte(), s = await b.zustand(), lebt = ids.filter(i => s.leben[i] > 0);
    if (!lebt.includes(s.halter)) b.fehler.push('Ausgeschiedene Person hält die Bombe');
    await b.tip('zuenden'); if (nr === 1) { await b.t('kategorie').waitFor(); await b.bild('tickt'); }
    await warteAuf(b, 'knall'); await b.t('punkte').waitFor();
    const n = await b.zustand(), rest = ids.filter(i => n.leben[i] > 0), soll = Object.fromEntries(lebt.filter(i => i !== n.opfer).map(i => [i, 1]));
    if (rest.length === 1) soll[rest[0]] += 3;
    punkteCheck(b, vor, await b.punkte(), soll);
    if (nr === 2 || rest.length === 1) { await b.p.waitForTimeout(1200); await b.bild(rest.length === 1 ? 'letzter' : 'leben'); }
    if (nr === 2) await b.schliessenUndFortsetzen();
    await b.tip('naechste');
    if (rest.length === 1) break;
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [
  { n: 3, name: 'namen', tempo: 8, opt: { runden: 3 }, lauf: normal },
  { n: 3, name: 'leben', tempo: 20, opt: { leben: 2 }, lauf: leben },
  { n: 20, name: 'frei', tempo: 12, opt: { runden: 2, namen: 0 }, lauf: normal },
  { n: 20, name: 'leben', tempo: 40, opt: { leben: 1 }, lauf: leben },
];
