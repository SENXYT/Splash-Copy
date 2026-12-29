/* Zufallswahl: alle vier Arten, Finger über simulierte Pointer Events. */
const segment = (w, n) => Math.floor(((-w % 360) + 360) % 360 / (360 / n));
const finger = async (b, typ, id, x, y) => b.t('feld').dispatchEvent(typ, { pointerId: id, clientX: x, clientY: y, pointerType: 'touch', bubbles: true });
async function auflegen(b, anzahl) {
  const r = await b.t('feld').boundingBox(), spalten = r.width > r.height ? 4 : 2, zeilen = Math.ceil(anzahl / spalten);
  const orte = Array.from({ length: anzahl }, (_, i) => [r.x + r.width * ((i % spalten) + .5) / spalten, r.y + r.height * (Math.floor(i / spalten) + .6) / (zeilen + .2)]);
  for (let i = 0; i < anzahl; i++) await finger(b, 'pointerdown', 10 + i, ...orte[i]);
  // jeder Kreis sitzt dort, wo der Finger liegt
  const da = await b.t('kreis').evaluateAll(l => l.map(e => { const q = e.getBoundingClientRect(); return [q.x, q.y]; }));
  if (da.length !== anzahl || da.some(([x, y], i) => Math.abs(x - orte[i][0]) > 2 || Math.abs(y - orte[i][1]) > 2)) b.fehler.push('Kreise nicht unter den Fingern');
}
const lauf = async b => {
  const namen = (await b.spieler()).map(p => p.name), gross = b.n > 5;
  await b.t('art-finger').waitFor(); await b.bild('menue');
  // Finger: einer bleibt
  await b.tip('art-finger'); await b.bild('finger-leer');
  await auflegen(b, 1); if ((await b.t('kreis').count()) !== 1) b.fehler.push('Kreis fehlt');
  await finger(b, 'pointerup', 10, 0, 0); if (await b.da('kreis')) b.fehler.push('Kreis bleibt nach dem Loslassen');
  const f = gross ? 7 : 3; await auflegen(b, f); await b.p.waitForTimeout(300); await b.bild('finger-drauf');
  await b.t('ergebnis').waitFor({ timeout: 15000 });
  await finger(b, 'pointerup', 10, 0, 0); await b.p.waitForTimeout(1500); await b.bild('finger-einer');
  if ((await b.p.locator('[data-t=kreis][data-wahl=ja]').count()) !== 1 || (await b.t('kreis').count()) !== f) b.fehler.push('nicht genau einer ausgewählt');
  // zwei Auserwählte
  await b.tip('neu'); await b.tip('f-plus'); await auflegen(b, f); await b.t('ergebnis').waitFor({ timeout: 15000 }); await b.p.waitForTimeout(1200); await b.bild('finger-zwei');
  if ((await b.p.locator('[data-t=kreis][data-wahl=ja]').count()) !== 2) b.fehler.push('nicht zwei ausgewählt');
  // Teams
  await b.tip('neu'); await b.tip('f-teams'); await b.tip('f-plus'); await auflegen(b, f + 1); await b.t('ergebnis').waitFor({ timeout: 15000 }); await b.p.waitForTimeout(1200); await b.bild('finger-teams');
  const teams = await b.t('kreis').evaluateAll(l => l.map(e => e.dataset.team)), zaehl = [0, 1, 2].map(t => teams.filter(x => x === String(t)).length);
  if (Math.max(...zaehl) - Math.min(...zaehl) > 1 || Math.min(...zaehl) < 1) b.fehler.push('Teams ungleich: ' + zaehl);
  await b.tip('zurueck');
  // Glücksrad
  const dreh = async () => { await b.tip('drehen'); await b.t('voll').waitFor({ timeout: 15000 }); return (await b.zustand()).rad; };
  await b.tip('art-rad'); await b.bild('rad');
  let r = await dreh(); if (namen[segment(r.winkel, b.n)] !== r.treffer) b.fehler.push('Zeiger zeigt nicht auf den Treffer');
  await b.p.waitForTimeout(900); await b.bild('rad-voll'); await b.tip('voll'); await b.bild('rad-treffer');
  if ((await b.t('treffer').innerText()).toUpperCase() !== r.treffer.toUpperCase()) b.fehler.push('falscher Name angezeigt');
  await b.tip('rausnehmen'); const raus = [];
  for (let i = 0; i < 2; i++) {
    raus.push(r.treffer); r = await dreh(); const rest = namen.filter(x => !r.raus.includes(x));
    if (r.raus.join() !== raus.join() || rest[segment(r.winkel, rest.length)] !== r.treffer) b.fehler.push('Rausnehmen falsch');
    await b.tip('voll');
  }
  await b.schliessenUndFortsetzen(); await b.t('treffer').waitFor(); await b.bild('rad-fortgesetzt');
  await b.tip('q-eigene'); for (const x of ['Pizza', 'Nudeln', 'Suppe']) await b.tippe(x);
  r = await dreh(); if (['Pizza', 'Nudeln', 'Suppe'][segment(r.winkel, 3)] !== r.treffer) b.fehler.push('eigener Eintrag falsch');
  await b.tip('voll'); await b.bild('rad-eigene');
  for (let i = 0; i < 2; i++) { await dreh(); await b.tip('voll'); }
  await b.tip('rein'); if ((await b.zustand()).rad.raus.length) b.fehler.push('nicht alle wieder drin');
  await b.tip('zurueck');
  // Pfeil
  await b.tip('art-pfeil'); await b.bild('pfeil'); await b.tip('drehen'); if ((await b.zustand()).pfeil <= 0) b.fehler.push('Pfeil dreht nicht');
  await b.p.waitForTimeout(3800); await b.bild('pfeil-da'); await b.tip('zurueck');
  // Reihenfolge
  await b.tip('art-reihe'); await b.p.waitForTimeout(1400); await b.bild('reihe');
  await b.tip('mischen'); const reihe = (await b.zustand()).reihe;
  if (new Set(reihe).size !== b.n || (await b.t('platz').count()) !== b.n) b.fehler.push('Reihenfolge unvollständig');
  await b.tip('zurueck'); await b.tip('fertig-spiel');
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [{ n: 3, lauf }, { n: 20, lauf }];
