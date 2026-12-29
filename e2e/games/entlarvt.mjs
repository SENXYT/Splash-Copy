/* Wer wird entlarvt: alle schreiben (oder 8 ausgeloste), abwechselnd richtig und falsch zuordnen */
const lauf = async b => {
  const s0 = await b.sitzung(), R = s0.settings.runden;
  for (let r = 1; r <= R; r++) {
    let s = await b.zustand(); const sp = await b.spieler(), namen = Object.fromEntries(sp.map(p => [p.id, p.name]));
    const anzahl = Math.min(b.n, s0.settings.schreiber); if (s.schreiber.length !== anzahl) b.fehler.push(`${s.schreiber.length} Schreibende statt ${anzahl}`);
    const text = {};
    await b.reihum(anzahl, async (wer, i) => {
      const id = sp.find(p => p.name.toUpperCase() === wer.toUpperCase()).id; if (!s.schreiber.includes(id)) b.fehler.push('Nicht ausgeloste Person schreibt');
      if (await b.t('text').inputValue()) b.fehler.push('Eingabefeld nicht leer');
      text[id] = i === 0 ? 'Ein ausgesprochen langer Satz über Käsekuchen und Gummistiefel' : `Antwort ${r}-${i}`; text[id] = text[id].slice(0, 60);
      if (r === 1 && i === 0) await b.bild('schreiben'); await b.tippe(text[id]);
      if (r === 1 && i === 0) { if ((await b.p.locator('body').innerText()).includes(text[id])) b.fehler.push('Antwort bleibt sichtbar'); await b.schliessenUndFortsetzen(); }
    });
    for (let i = 0; i < anzahl; i++) {
      await b.t('antwort').waitFor(); await b.p.waitForTimeout(100); s = await b.zustand(); const wer = s.reihe[i];
      if (s.antworten[wer] !== text[wer]) b.fehler.push('Antwort falsch gespeichert');
      if ((await b.t('antwort').innerText()).trim() !== text[wer]) b.fehler.push('falsche Antwort gezeigt');
      const rest = i === anzahl - 1, richtig = i % 2 === 0, vor = await b.punkte();
      const offen = await b.t('name').evaluateAll(e => e.map(x => x.dataset.id));
      if (!rest && offen.length !== anzahl - i) b.fehler.push(`${offen.length} Namen zur Wahl statt ${anzahl - i}`);
      let tipp = '';
      if (rest) { if (r === 1) await b.bild('rest'); await b.tip('rest'); }
      else { if (r === 1 && i < 2) await b.bild('zuordnen'); tipp = richtig ? wer : offen.find(x => x !== wer); await b.p.locator(`[data-t=name][data-id=${tipp}]`).click(); }
      await b.t('maske').waitFor(); if (r === 1 && i === 0) { await b.p.waitForTimeout(250); await b.bild('maske'); }
      await b.p.locator('[data-t=maske][data-da="1"]').waitFor({ timeout: 20000 });
      if (r === 1 && i < 2) { await b.p.waitForTimeout(1100); await b.bild(richtig ? 'entlarvt' : 'daneben'); }
      const nach = await b.punkte();
      for (const p of sp) { const soll = rest ? 0 : richtig ? (p.id === wer ? 0 : 1) : p.id === wer ? 2 : 0; if (nach[p.id] - vor[p.id] !== soll) b.fehler.push(`Punkte ${p.name}: ${nach[p.id] - vor[p.id]} statt ${soll}`); }
      if (rest) { await b.p.waitForTimeout(r === 1 ? 1100 : 0); if (r === 1) await b.bild('letzte'); await b.tip('naechste'); }
      else await b.tip('weiter');
    }
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [{ n: 3, opt: { runden: 2 }, lauf }, { n: 20, opt: { runden: 2 }, lauf }];
