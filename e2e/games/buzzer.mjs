/* Buzzer-Imposter: Fehlbuzz, Treffer, Wort ansagen, niemand darf mehr, Zeit um. */
const helfer = async b => {
  const s = await b.zustand(), namen = Object.fromEntries((await b.spieler()).map(p => [p.id, p.name])), ids = Object.keys(namen);
  const soll = await b.punkte();
  const waehle = id => b.p.locator(`[data-t=name][data-id=${id}]`).click();
  return { s, namen, ids, soll, waehle, brav: ids.filter(i => !s.imp.includes(i)),
    buzz: async (wer, ziel) => { await b.tip('buzz'); await waehle(wer); if (ziel) await waehle(ziel); },
    pruefe: async wo => { const ist = await b.punkte(); for (const i of ids) if (ist[i] !== soll[i]) b.fehler.push(`${wo}: Punkte ${i} ${ist[i]} statt ${soll[i]}`); } };
};
const karten = async (b, r, kurz) => {
  const s = await b.zustand(), namen = Object.fromEntries((await b.spieler()).map(p => [p.id, p.name]));
  if (kurz) return b.karten();
  if (r === 1) { await b.halten(); await b.tip('weiter'); await b.schliessenUndFortsetzen(); await b.karten(b.n - 1); return; }
  const k = await b.karten();
  for (const [id, name] of Object.entries(namen)) { const txt = k[name].toUpperCase(), imp = s.imp.includes(id); if (imp && txt.includes(s.wort.toUpperCase())) b.fehler.push('Imposter sieht das Wort'); if (!imp && !txt.includes(s.wort.toUpperCase())) b.fehler.push(`${name} sieht das Wort nicht: ${txt}`); }
};
const schluss = async b => { await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor(); };
const aufgeloest = async (b, name) => { await b.t('punkte').waitFor(); await b.p.waitForTimeout(1600); await b.bild(name); await b.tip('naechste'); };

const lauf = async b => {
  const s0 = await b.sitzung(), R = s0.settings.runden;
  for (let r = 1; r <= R; r++) {
    await karten(b, r);
    const h = await helfer(b), { s, soll, brav } = h, [a, c, d] = brav;
    if (s.imp.length !== s0.settings.imposter) b.fehler.push('falsche Imposterzahl');
    await b.t('buzz').waitFor(); if (r === 1) { await b.bild('reden'); await b.tip('hinweis'); await b.tip('buzz'); await b.bild('wer'); await b.tip('fehlalarm'); await h.pruefe('Fehlalarm'); }
    if (r === 1) {
      // Fehlbuzz, dann Treffer
      await b.tip('buzz'); await h.waehle(a); if (!(await b.p.locator(`[data-t=name][data-id=${a}]`).isDisabled())) b.fehler.push('Man kann sich selbst verdächtigen');
      await b.bild('verdacht'); await h.waehle(c ?? s.imp[0]);
      if (c) { soll[a] -= 1; await h.pruefe('daneben'); await b.bild('daneben'); await b.schliessenUndFortsetzen(); await h.pruefe('nach Fortsetzen'); await b.tip('weiter');
        await b.tip('buzz'); if (!(await b.p.locator(`[data-t=name][data-id=${a}]`).isDisabled())) b.fehler.push('Gesperrte dürfen wieder'); await b.tip('fehlalarm');
      }
      const w = d ?? c;
      for (let i = 0; i < s.imp.length; i++) { await h.buzz(w, s.imp[i]); soll[w] += 3; if (i < s.imp.length - 1) { await b.t('weiter').waitFor(); if (!i) await b.bild('treffer'); await b.tip('weiter'); } }
      await b.t('punkte').waitFor(); await h.pruefe('Treffer'); await b.p.waitForTimeout(700); await b.bild('splitter'); await aufgeloest(b, 'erwischt');
    } else if (r === 2) {
      // Imposter rät das Wort falsch, danach (bei mehreren) ein zweiter richtig
      const [i1, i2] = s.imp; await h.buzz(i1); await b.tip('wort-ansagen'); await b.bild('ansage'); await b.tip('stimmt-nicht');
      for (const x of h.ids) if (x !== i1) soll[x] += 1; await h.pruefe('falsches Wort');
      if (i2) { await b.tip('weiter'); await h.buzz(i2); await b.tip('wort-ansagen'); await b.tip('stimmt'); soll[i2] += 3; }
      await b.t('punkte').waitFor(); await h.pruefe('Wort'); await aufgeloest(b, 'wort');
    } else {
      // Alle buzzern daneben: Imposter gewinnt
      for (let i = 0; i < h.ids.length; i++) { const wer = h.ids[i]; await h.buzz(wer, brav.find(x => x !== wer)); soll[wer] -= 1; if (i === h.ids.length - 1) for (const x of s.imp) soll[x] += 3; await b.tip('weiter'); }
      await b.t('punkte').waitFor(); await h.pruefe('keiner'); await aufgeloest(b, 'keiner');
    }
  }
  await schluss(b);
};
const zeit = async b => {
  await karten(b, 1, true); const h = await helfer(b);
  await b.t('punkte').waitFor(); for (const x of h.s.imp) h.soll[x] += 3; await h.pruefe('Zeit um'); await aufgeloest(b, 'zeit'); await schluss(b);
};
export default [{ n: 3, opt: { runden: 3, timer: 600 }, lauf }, { n: 20, opt: { runden: 2, imposter: 3, timer: 600 }, lauf }, { n: 3, name: 'Zeit', opt: { runden: 1, timer: 60 }, lauf: zeit }];
