/* Budget-Draft: Freier Markt und Wer zuerst kommt, offene und geheime Kür, Punkte selbst nachgerechnet. */
const lauf = async b => {
  const s0 = await b.sitzung(), R = s0.settings.runden, spieler = await b.spieler(), ids = spieler.map(p => p.id);
  const soll = Object.fromEntries(ids.map(i => [i, 0]));
  const rest = async () => +(await b.t('rest').innerText());
  for (let r = 1; r <= R; r++) {
    let s = await b.zustand(); const P = s.parteien.length, bild = async n => { if (r === 1) await b.bild(n); };
    const drin = s.parteien.flatMap(p => p.leute).sort().join(); if (drin !== [...ids].sort().join()) b.fehler.push('Nicht alle genau einmal in einer Partei');
    if (b.n >= 7 && s0.settings.teams === 0 && s.parteien.some(p => p.leute.length < 2 || p.leute.length > 4)) b.fehler.push('Teamgröße falsch');
    if (s.offen && P > 6) b.fehler.push('Mehr als 6 Parteien im offenen Draft');
    if (s.phase === 'teams') { await bild('teams'); await b.tip('zum-markt'); }
    if (!s.offen) {
      await b.reihum(P, async (wer, i) => {
        await b.t('rest').waitFor(); if (await rest() !== 20) b.fehler.push('Budget nicht 20');
        if (i === 0) await bild('markt-leer');
        for (let k = 0; k < 4; k++) {
          // immer das Teuerste, das noch geht: bringt die Sperrlogik an ihre Grenze
          const freie = await b.p.$$eval('[data-t=karte]', l => l.filter(e => !e.disabled && e.getAttribute('aria-pressed') !== 'true').map(e => [+e.dataset.i, parseInt(e.querySelector('b').textContent)]));
          if (!freie.length) { b.fehler.push('Sackgasse im freien Markt'); break; }
          freie.sort((a, c) => (i % 2 ? a[1] - c[1] : c[1] - a[1])); await b.p.locator(`[data-t=karte][data-i="${freie[0][0]}"]`).click();
        }
        if (await rest() < 0) b.fehler.push('Budget überzogen');
        if (await b.p.locator('[data-t=karte]:not([disabled]):not([aria-pressed=true])').count()) b.fehler.push('Fünfte Karte wählbar');
        if (i === 0) await bild('markt-voll'); await b.tip('fertig-team');
        if (r === 1 && i === 0) await b.schliessenUndFortsetzen();
      });
    } else {
      for (let z = 0; z < P * 4; z++) {
        await b.t('rest').waitFor(); const freie = await b.p.$$eval('[data-t=karte]', l => l.filter(e => !e.disabled).map(e => [+e.dataset.i, parseInt(e.querySelector('b').textContent)]));
        if (!freie.length) { b.fehler.push('Sackgasse im offenen Draft'); break; }
        freie.sort((a, c) => (z % 3 ? c[1] - a[1] : a[1] - c[1])); await b.p.locator(`[data-t=karte][data-i="${freie[0][0]}"]`).click();
        if (z === Math.min(5, P + 1)) { await bild('snake'); }
        await b.tip('nehmen'); if (z === 2 && r === 1) await b.schliessenUndFortsetzen();
      }
    }
    await b.t('weiter').waitFor(); s = await b.zustand();
    const preise = s.picks; if (preise.some(t => t.length !== 4 || new Set(t).size !== 4)) b.fehler.push('Team hat nicht genau 4 verschiedene');
    if (s.offen && new Set(preise.flat()).size !== P * 4) b.fehler.push('Karte doppelt im offenen Draft');
    for (let i = 0; i < P; i++) { if (i === 0) { await b.p.waitForTimeout(600); await bild('vorstellung'); } await b.tip('weiter'); }
    const stimmen = Array(P).fill(0); let sieger;
    if (s0.settings.kuer) {
      await b.reihum(ids.length, async (wer, i) => {
        await b.t('partei').first().waitFor();
        const wahl = await b.p.$$eval('[data-t=partei]', l => l.map(e => +e.dataset.i));
        const ich = spieler.find(p => p.name.toUpperCase() === wer.toUpperCase()).id, meine = s.parteien.findIndex(p => p.leute.includes(ich));
        if (wahl.includes(meine) || wahl.length !== P - 1) b.fehler.push('Man kann für sich selbst stimmen');
        const w = wahl[i % Math.min(2, wahl.length)]; stimmen[w]++; await b.p.locator(`[data-t=partei][data-i="${w}"]`).click();
        if (i === 0) await bild('stimme'); await b.tip('stimme');
      });
      const m = Math.max(...stimmen); sieger = stimmen.flatMap((x, i) => x === m ? [i] : []);
    } else {
      await b.t('partei').first().waitFor(); const w = (r - 1) % P; await b.p.locator(`[data-t=partei][data-i="${w}"]`).click(); await bild('kuer'); await b.tip('kueren'); sieger = [w];
    }
    s.parteien.forEach((p, i) => p.leute.forEach(id => soll[id] += (sieger.includes(i) ? 3 : 0) + stimmen[i]));
    await b.t('punkte').waitFor(); if (r === 1 && b.bilder) { await b.p.waitForTimeout(1500); await b.p.screenshot({ path: `${b.bilder}/draft-${b.n}-${s.offen ? 'offen' : 'frei'}-regen.png` }); } if (r <= 2) { await b.p.waitForTimeout(2300); await b.bild('sieger'); } // oben: mitten in der Animation, ohne Layoutprüfung
    const nach = await b.punkte(); for (const i of ids) if (nach[i] !== soll[i]) b.fehler.push(`Runde ${r} Punkte ${i}: ${nach[i]} statt ${soll[i]}`);
    await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [
  { n: 3, name: 'frei', opt: { runden: 2 }, lauf }, { n: 3, name: 'schlange-geheim', opt: { runden: 2, variante: 1, kuer: 1 }, lauf },
  { n: 20, name: 'frei-geheim', opt: { runden: 1, kuer: 1 }, lauf }, { n: 20, name: 'schlange', opt: { runden: 2, variante: 1 }, lauf },
];
