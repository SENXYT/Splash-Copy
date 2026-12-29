/* Was ist das: Buzzern, Fehlversuch mit Sperre, richtig auf verschiedenen Stufen, niemand weiß es. */
const lauf = async b => {
  const s0 = await b.sitzung(), R = s0.settings.runden, N = s0.settings.stufen, je = s0.settings.timer, ids = (await b.spieler()).map(p => p.id);
  const soll = Object.fromEntries(ids.map(i => [i, 0])), gehabt = new Set();
  const ohneLoesung = async (wo) => {
    // der Name darf nirgends stehen: weder im Text noch in Beschriftungen oder Markup
    const s = await b.zustand(); const beschriftung = await b.p.evaluate(() => [...document.querySelectorAll('.spiel [aria-label],.spiel [title],.spiel svg title')].map(e => (e.getAttribute('aria-label') ?? '') + (e.getAttribute('title') ?? '') + e.textContent).join(' ').toLowerCase()), text = await b.p.evaluate(() => document.querySelector('.spiel').innerText.toLowerCase());
    const n = loesung.toLowerCase(); if (n && new RegExp('(^|[^a-zäöüß])' + n + '($|[^a-zäöüß])').test(text + ' ' + beschriftung)) b.fehler.push(`${wo}: Lösung "${loesung}" im DOM (${s.bild})`);
  };
  let loesung = '';
  const buzzern = async (id) => { await b.tip('buzzer'); await b.p.locator(`[data-t=name][data-id=${id}]`).click(); };
  const spicken = async () => { const t = await b.halten(); return t; };
  for (let r = 1; r <= R; r++) {
    const s = await b.zustand(); if (gehabt.has(s.bild)) b.fehler.push('Bild doppelt: ' + s.bild); gehabt.add(s.bild);
    loesung = ''; const art = r % 3; // 1: sofort richtig, 2: erst falsch, 0: niemand
    if (r === 1) { await b.p.waitForTimeout(150); await b.bild('nah'); await b.tip('buzzer'); await b.bild('wer'); await b.tip('zurueck'); }
    if (art === 0) {
      await b.t('aufloesen').waitFor({ timeout: 40000 });
      if (+(await b.t('fenster').getAttribute('data-stufe')) !== N - 1) b.fehler.push('letzte Stufe nicht erreicht');
      await b.p.waitForTimeout(800); await b.bild('weit'); await b.tip('aufloesen');
    } else {
      if (art === 2) {
        await buzzern(ids[1]); const txt = await (await b.t('geheim').waitFor(), spicken()); loesung = txt.split('\n').filter(Boolean)[1] ?? '';
        if (!loesung) b.fehler.push('Lösung beim Halten leer: ' + txt);
        await ohneLoesung('sagen'); await b.tip('falsch');
        await ohneLoesung('nach falsch');
        await b.tip('buzzer'); if (!(await b.p.locator(`[data-t=name][data-id=${ids[1]}]`).isDisabled())) b.fehler.push('Gesperrter nicht gesperrt');
        await b.tip('zurueck'); await b.p.waitForTimeout(900); await b.bild('gesperrt');
      }
      if (r === 2) { await b.t('buzzer').waitFor(); await b.p.waitForTimeout(500); }
      const wer = ids[r % b.n === 1 ? 0 : r % b.n]; await buzzern(wer);
      if (r === 1) { await b.schliessenUndFortsetzen(); }
      await b.t('geheim').waitFor(); if (r === 1) await b.bild('sagen');
      if (!(await b.t('richtig').isDisabled())) b.fehler.push('Urteil vor dem Nachschauen möglich');
      const stufe = (await b.zustand()).stufe, p = Math.round(5 - 4 * stufe / (N - 1));
      const txt = await spicken(); loesung = txt.split('\n').filter(Boolean)[1] ?? '';
      await b.tip('richtig'); soll[wer] += p;
    }
    await b.t('punkte').waitFor(); if (r <= 3) { if (r === 1) { await b.p.waitForTimeout(350); await b.bild('lupe-auf'); } await b.p.waitForTimeout(1800); await b.bild(art === 0 ? 'keiner' : 'erkannt'); }
    const nach = await b.punkte(); for (const i of ids) if (nach[i] !== soll[i]) b.fehler.push(`Runde ${r} Punkte ${i}: ${nach[i]} statt ${soll[i]}`);
    await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor();
};
export default [{ n: 3, opt: { runden: 4 }, tempo: 8, lauf }, { n: 20, opt: { runden: 4, stufen: 8 }, tempo: 8, lauf }];
