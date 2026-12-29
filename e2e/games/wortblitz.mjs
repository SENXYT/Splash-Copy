/* Wortblitz: Reihum, Zeitablauf mit Klauen (Erfolg, Verzicht, Fehlschlag) und ohne Klauen. */
const warteAnders = async (b, key) => { const bis = Date.now() + 40000; while (Date.now() < bis) { const s = await b.zustand(); if (s.phase + s.i !== key) return s; await b.p.waitForTimeout(40); } throw new Error('Phase hängt: ' + key); };
const lauf = async b => {
  const set = (await b.sitzung()).settings, ids = (await b.spieler()).map(p => p.id);
  for (let r = 1; r <= set.runden; r++) {
    const gesehen = [];
    for (let i = 0; i < ids.length; i++) {
      let s = await b.zustand(); const wer = s.reihe[s.i], vor = await b.punkte(); gesehen.push(wer);
      if (await b.da('vorgabe')) b.fehler.push('Vorgabe vor dem Start sichtbar');
      if (r === 1 && i === 1) { await b.p.waitForTimeout(1000); await b.bild('bereit'); await b.schliessenUndFortsetzen(); }
      if (r === 1 && i === 0) await b.bild('erste');
      const art = i % 4; // 0 geschafft, 1 klauen klappt, 2 verzichten, 3 klauen scheitert
      const wert = s.a.d === 3 ? 2 : 1, dieb = s.reihe[(s.i + 1) % ids.length], soll = {};
      await b.tip('start'); await b.t('vorgabe').waitFor();
      if (art === 0) { if (r === 1 && i === 0) await b.bild('laeuft'); await b.tip('geschafft'); soll[wer] = wert; }
      else {
        const nach = await warteAnders(b, 'laeuft' + s.i);
        if (set.klauen) {
          if (nach.phase !== 'klaubereit') b.fehler.push('kein Klauen angeboten');
          if (r === 1 && i === 1) await b.bild('klaubereit');
          if (art === 2) await b.tip('verzichten');
          else { await b.tip('start'); if (art === 1) { await b.tip('geschafft'); soll[dieb] = 1; } else await warteAnders(b, 'klau' + s.i); }
        }
      }
      await b.warte('ergebnis');
      const danach = await b.punkte();
      for (const id of ids) if (danach[id] - vor[id] !== (soll[id] ?? 0)) b.fehler.push(`R${r} Zug ${i} Punkte ${id}: ${danach[id] - vor[id]} statt ${soll[id] ?? 0}`);
      if (r === 1 && (i === 1 || i === 2)) { await b.p.waitForTimeout(1000); await b.bild(i === 1 ? 'geklaut' : 'zuspaet'); }
    }
    if (new Set(gesehen).size !== ids.length) b.fehler.push('nicht jeder einmal dran');
    await b.t('punkte').waitFor(); await b.p.waitForTimeout(900); await b.bild('durchgang'); await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [{ n: 3, tempo: 6, opt: { runden: 2 }, lauf }, { n: 20, tempo: 10, opt: { runden: 1 }, lauf }, { n: 3, name: 'ohne-klauen', tempo: 8, opt: { runden: 1, klauen: 0 }, lauf }];
