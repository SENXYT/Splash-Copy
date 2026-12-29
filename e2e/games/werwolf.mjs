/* Spielt Werwolf komplett durch. plan: Siegerseite je Runde. Der Test liest den Zustand mit und handelt für alle Rollen. */
const ROLLE = { wolf: 'WERWOLF', seherin: 'SEHERIN', hexe: 'HEXE', jaeger: 'JÄGER', beschuetzer: 'BESCHÜTZER', amor: 'AMOR', dorf: 'DORFBEWOHNER' };
const AUFTRITT = { amor: 'amor', beschuetzer: 'beschuetzer', werwoelfe: 'wolf', seherin: 'seherin', hexe: 'hexe' };
const lauf = plan => async b => {
  const s0 = await b.sitzung(), namen = Object.fromEntries(s0.players.map(p => [p.id, p.name])), alle = Object.keys(namen), geheim = s0.settings.geheim; let unterbrochen = 0; const gesehen = new Set();
  const einmal = async (name, warte = 0) => { if (gesehen.has(name)) return; gesehen.add(name); await b.p.waitForTimeout(warte); await b.bild(name); };
  const waehle = id => b.p.locator(`[data-t=name][data-id=${id}]`).click(), soll = (x, text) => { if (!x) b.fehler.push(text); };
  const folge = s => { const da = r => Object.values(s.rollen).includes(r); return ['einschlafen', ...(s.nr === 1 && da('amor') ? ['amor', 'liebende', 'einschlafen'] : []), ...(da('beschuetzer') ? ['beschuetzer'] : []), 'werwoelfe', ...(da('seherin') ? ['seherin'] : []), ...(da('hexe') ? ['hexe'] : [])]; };
  /** Auf neutralen Nachtseiten steht kein Name, und im Handlungsteil auch keine Rolle */
  const neutral = async () => {
    const d = await b.p.evaluate(() => { const e = document.querySelector('[data-t=neutral],[data-t=sperre]'); return e && { teil: e.dataset.teil, text: document.querySelector('.spiel').innerText, html: document.querySelector('.spiel').innerHTML }; }); if (!d) return;
    for (const n of Object.values(namen)) if (new RegExp(`(^|[^\\p{L}])${n}([^\\p{L}]|$)`, 'iu').test(d.text) || d.html.includes(`>${n}<`)) b.fehler.push(`Neutrale Nachtseite nennt ${n}: ${d.text}`);
    if (d.teil !== 'auf' && d.teil !== 'zu') for (const r of Object.values(ROLLE)) if (d.text.toUpperCase().includes(r)) b.fehler.push(`Neutrale Nachtseite nennt ${r}`);
  };
  const sperre = async () => { await b.t('sperre').waitFor(); if (await b.da('handlung') || await b.da('name')) b.fehler.push('Geheimes hinter der Sperre im DOM'); await neutral(); await einmal('sperre'); await b.tip('nacht-weiter'); };
  for (let r = 0; r < plan.length; r++) {
    const vorher = await b.punkte(); let s = await b.zustand(); if (s.phase !== 'aufstellung') b.fehler.push('Runde beginnt nicht mit der Aufstellung');
    await b.p.waitForTimeout(150); await einmal('aufstellung'); await b.tip('verteilen');
    const karten = await b.karten(); // jeder sieht seine Rolle, nur Wölfe sehen andere Namen
    for (const id of alle) {
      const txt = karten[namen[id]].toUpperCase(), wolf = s.rollen[id] === 'wolf', rudel = alle.filter(x => x !== id && s.rollen[x] === 'wolf');
      soll(txt.includes(ROLLE[s.rollen[id]]), `${namen[id]} sieht falsche Rolle: ${txt}`); for (const x of alle) if (x !== id && ` ${txt.split(/[^\p{L}-]+/u).join(' ')} `.includes(` ${namen[x].toUpperCase()} `) !== (wolf && rudel.includes(x))) b.fehler.push(`Karte von ${namen[id]}: Rudel stimmt nicht (${namen[x]})`);
    }
    await einmal('start', 150); await b.tip('nacht'); const ziel = plan[r]; let runden = 0;
    while ((s = await b.zustand()).phase !== 'ende') {
      if (++runden > 4000) throw new Error('Spiel endet nicht'); const lebt = alle.filter(id => !s.tot.includes(id)), wolf = lebt.filter(id => s.rollen[id] === 'wolf'), rest = lebt.filter(id => s.rollen[id] !== 'wolf');
      if (s.phase === 'nacht') {
        const x = folge(s)[s.schritt];
        if (x === 'liebende') {
          if (s.teil === 'auf') { await einmal('liebende', 150); await b.tip('herumgeben'); }
          else if (s.teil === 'zu') { await einmal('zurueck'); await b.tip('weiterschlafen'); }
          else { const k = await b.karten(); for (const id of alle) { const p = s.liebe.find(y => y !== id), txt = k[namen[id]].toUpperCase(); soll(s.liebe.includes(id) ? txt.includes(namen[p].toUpperCase()) : txt.includes('VORBEI'), `Liebeskarte ${namen[id]}: ${txt}`); } }
          await b.p.waitForTimeout(60); continue;
        }
        if (s.teil !== 'tun' || s.fertig) { await neutral(); if (s.teil === 'auf' && x === 'einschlafen' && s.nr === 1) await einmal('tag-weg', 0); if (x === 'werwoelfe' && s.teil === 'auf') await einmal('ruf', 50); if (s.fertig && s.teil === 'tun') await einmal('neutral'); await b.p.waitForTimeout(15); continue; }
        soll(lebt.some(id => s.rollen[id] === AUFTRITT[x]), `Handlungsschirm für tote Rolle ${x}`);
        await b.t('handlung').waitFor(); if (r === 0 && x === 'werwoelfe' && !unterbrochen) { // mitten in der Handlung schließen und danach noch einmal nur pausieren
          unterbrochen = 1; await b.schliessenUndFortsetzen(); await sperre(); await b.t('handlung').waitFor(); await b.tip('pause'); if (await b.da('handlung')) b.fehler.push('Handlung bleibt in der Pause im DOM'); await b.tip('weiterspielen'); await sperre(); await b.t('handlung').waitFor();
        }
        if (await b.da('name')) { const da = await b.p.locator('[data-t=name]').evaluateAll(l => l.map(e => e.dataset.id)); soll(da.join() === lebt.join(), `${x}: nicht genau alle Lebenden zur Wahl`); }
        if (await b.da('augenzu')) { await einmal('schonnacht'); await b.tip('augenzu'); }
        else if (x === 'amor') { await waehle(rest[0]); await waehle(rest[1]); await einmal('amor'); await b.tip('tun'); }
        else if (x === 'beschuetzer') { const w = rest.filter(id => id !== s.schutzAlt); await waehle(w.at(-1)); await b.tip('tun'); if (s.schutzAlt && await b.da('name')) b.fehler.push('Auswahl nach dem Bewachen noch da'); }
        else if (x === 'werwoelfe') { await waehle(ziel === 'dorf' ? rest.find(id => !['seherin', 'hexe'].includes(s.rollen[id])) ?? rest[0] : rest.find(id => s.rollen[id] === 'hexe') ?? rest[0]); await einmal('woelfe'); await b.tip('tun'); }
        else if (x === 'seherin') {
          const wen = r % 2 ? rest[0] : wolf[0]; await waehle(wen); await einmal('seherin'); await b.tip('tun'); await b.t('augenzu').waitFor(); const txt = (await b.t('handlung').innerText()).toUpperCase(); soll(txt.includes(ROLLE[s.rollen[wen]]) && txt.includes(namen[wen].toUpperCase()), `Seherin sieht Falsches: ${txt}`);
          await einmal('durchschaut'); if (unterbrochen === 1) { unterbrochen = 2; await b.schliessenUndFortsetzen(); await sperre(); await b.t('augenzu').waitFor(); } await b.tip('augenzu');
        } else {
          const txt = (await b.t('handlung').innerText()).toUpperCase(); if (s.heil) soll(txt.includes(namen[s.opfer].toUpperCase()), 'Hexe sieht das Opfer nicht');
          if (s.heil && ziel === 'dorf') await b.tip('heilen'); if (s.gift && s.nr > 1) { await b.tip('vergiften'); await waehle(ziel === 'dorf' ? wolf[0] : rest[0]); await einmal('gift'); await b.tip('gift-ok'); } await einmal('hexe'); await b.tip('tun');
        }
        await b.p.waitForTimeout(25); if (await b.da('handlung') && (await b.zustand()).fertig) b.fehler.push(`${x}: Handlung nach der Eingabe noch sichtbar`);
      } else if (s.phase === 'morgen') {
        const txt = (await b.p.locator('.leib').innerText()).toUpperCase(); if (s.neu.length) { await b.t('tote').waitFor(); const da = (await b.t('tote').innerText()).toUpperCase(); for (const t of s.neu) soll(da.includes(namen[t.id].toUpperCase()), 'Toter fehlt am Morgen'); } else soll(txt.includes('ALLE LEBEN'), `Ruhiger Morgen fehlt: ${txt}`);
        if (s.nr === 1) await einmal('nacht-weg', 500); await einmal(s.neu.length ? 'morgen-tot' : 'morgen-ruhig', 2800); await b.tip('weiter');
      } else if (s.phase === 'jaeger') { const wen = ziel === 'dorf' ? wolf[0] : rest[0]; if (wen) { await waehle(wen); await einmal('jaeger', 1500); await b.tip('schuss'); } else await b.tip('daneben'); /* nur noch Wölfe übrig */ }
      else if (s.phase === 'schuss') { await einmal('schuss', 2200); await b.tip('weiter'); }
      else if (s.phase === 'diskussion') { await einmal('diskussion', 200); if (s.nr === 1 && r === 0) { await b.schliessenUndFortsetzen(); await b.t('abstimmen').waitFor(); } if ((await b.zustand()).phase === 'diskussion') { if (s.nr === 2) await b.t('uhr').waitFor({ state: 'detached', timeout: 15000 }); else await b.tip('abstimmen'); } }
      else if (s.phase === 'wahl') {
        const wen = ziel === 'dorf' ? wolf[0] : rest[0], stich = !!s.stich, gleich = s.nr === 1 && !stich && lebt.length > 3;
        if (geheim) { await einmal(stich ? 'stichwahl' : 'wahl-geheim', 200); await b.tip('wahl-los'); const zwei = [wen, rest.find(x => x !== wen)]; let i = 0; await b.reihum(lebt.length, async () => { await waehle(gleich ? zwei[i++ % 2] : wen); await einmal('stimmzettel'); await b.tip('stimme'); }); if (gleich && lebt.length % 2) soll(!(await b.zustand()).stich, 'Stichwahl ohne Gleichstand'); }
        else { await waehle(wen); if (gleich) await waehle('niemand'); await einmal(stich ? 'stichwahl' : 'wahl', 200); await b.tip('urteil'); if (gleich) { await b.p.waitForTimeout(50); soll((await b.zustand()).stich?.length === 2, 'keine Stichwahl'); } }
      } else if (s.phase === 'urteil') { await einmal('urteil', 2200); await b.tip('weiter'); }
      await b.p.waitForTimeout(25);
    }
    await b.t('punkte').waitFor(); soll(s.sieg === ziel, `Sieger ${s.sieg} statt ${ziel}`); await b.p.waitForTimeout(3200); await b.bild('ausgang-' + s.sieg);
    await b.p.locator('.leib').evaluate(e => e.scrollTo(0, 1e5)); await b.bild('rollen-' + s.sieg); const liste = (await b.t('alle-rollen').innerText()).toUpperCase(); for (const id of alle) soll(liste.includes(namen[id].toUpperCase()), `Auflösung ohne ${namen[id]}`);
    const nach = await b.punkte(); for (const id of alle) { const seite = s.rollen[id] === 'wolf' ? 'woelfe' : 'dorf', p = seite === ziel ? s.tot.includes(id) ? 3 : 4 : 0; if (nach[id] - vorher[id] !== p) b.fehler.push(`Punkte ${namen[id]}: ${nach[id] - vorher[id]} statt ${p}`); }
    if (r === 0) { await b.schliessenUndFortsetzen(); await b.t('punkte').waitFor(); soll(JSON.stringify(await b.punkte()) === JSON.stringify(nach), 'Punkte nach dem Fortsetzen anders'); }
    await b.tip('naechste');
  }
  await b.t('fertig').waitFor(); await b.p.waitForTimeout(300); await b.bild('ende'); await b.tip('fertig'); await b.t('suche').waitFor(); if (unterbrochen < 2 && s0.settings.seherin) b.fehler.push('Fortsetzen in der Nacht nicht geprüft');
};
export default [
  { n: 3, name: 'Dorf, dann Wölfe', opt: { runden: 2, timer: 60 }, lauf: lauf(['dorf', 'woelfe']) },
  { n: 20, name: 'Dorfsieg, geheime Wahl', opt: { runden: 1, timer: 60, beschuetzer: 1, geheim: 1 }, lauf: lauf(['dorf']) },
  { n: 20, name: 'Wolfssieg, offene Wahl', opt: { runden: 1, timer: 60, beschuetzer: 1, aufdecken: 0 }, lauf: lauf(['woelfe']) },
];
