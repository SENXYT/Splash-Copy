/* Kern-Prüfung gegen den fertigen Build: npx vite build && node e2e/kern.mjs */
import { createServer } from 'node:http'; import { readFile, readdir } from 'node:fs/promises'; import { extname } from 'node:path';
import { NAMEN, start, stopp } from './lib.mjs';
const ART = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
let neu = false; // Version 2: gleiche App, aber alle Dateien heißen anders
const um = t => t.replace(/(assets\/|"\.\/|'\.\/|`\.\/)([\w-]+-[\w-]{8})\.(js|css)/g, '$1$2.v2.$3');
const port = 4191, url = `http://localhost:${port}/`;
const srv = createServer(async (q, r) => {
  let p = new URL(q.url, url).pathname; if (p === '/') p = '/index.html';
  try {
    const alt = p.replace('.v2.', '.'); if (neu && /assets\/.*\.(js|css)$/.test(p) && !p.includes('.v2.')) throw 0;
    let f = await readFile('dist' + alt); if (neu && ['.js', '.css', '.html'].includes(extname(p))) { f = um(f.toString()); if (p === '/sw.js') f = f.replace(/revision:"\w+"/g, 'revision:"v2"'); }
    r.writeHead(200, { 'content-type': ART[extname(p)] ?? 'application/octet-stream', 'cache-control': 'no-cache' }); r.end(f);
  } catch { r.writeHead(404); r.end(); }
}).listen(port);
const fehler = [], ok = (b, t) => { console.log(b ? 'ok    ' : 'FEHLER', t); if (!b) fehler.push(t); };
const b = await start();
async function app({ w = 390, h = 780, gross = false, n = 5, sw = 'block' } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, serviceWorkers: sw }), p = await c.newPage(); await p.goto(url);
  await p.evaluate(([l, g]) => { const s = l.map((name, i) => ({ id: 'p' + i, name })); localStorage.setItem('splashh1', JSON.stringify({ v: 1, spieler: s, dabei: s.map(x => x.id), opt: { gross: g } })); }, [NAMEN.slice(0, n), gross]); await p.reload(); await p.waitForTimeout(200);
  return { c, p, t: x => p.locator(`[data-t="${x}"]`), cdp: await c.newCDPSession(p), async spiel(id) { await p.locator(`[data-t="spiel-${id}"]`).click(); await p.locator('[data-t=los]').click(); await p.locator('.spiel').waitFor(); await p.waitForTimeout(500); } };
}
{ // 1. Kurzes Tippen lässt nie eine Karte offen
  const a = await app(); await a.spiel('imposter'); const g = await a.t('geheim').boundingBox(); let offen = 0;
  const punkt = [{ x: g.x + g.width / 2, y: g.y + g.height / 2 }];
  for (const ms of [0, 20, 40, 60, 80]) for (let i = 0; i < 6; i++) { await a.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: punkt }); await a.p.waitForTimeout(ms); await a.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await a.p.waitForTimeout(80); if ((await a.t('inhalt').innerHTML()).trim()) offen++; }
  ok(!offen, `kurzes Tippen: ${offen} von 30 Karten blieben offen`); await a.c.close();
}
{ // 2. Pausenmenü und Regeln auf kleinen Schirmen erreichbar, Zurück schließt die Regeln
  for (const [w, h, gross] of [[360, 640, true], [780, 360, false], [780, 360, true]]) for (const id of ['werwolf', 'verboten', 'imposter']) {
    const a = await app({ w, h, gross }); await a.spiel(id); await a.t('pause').click(); await a.p.waitForTimeout(450); const oben = await a.p.locator('.decke').evaluate(e => { e.scrollTop = 0; return e.firstElementChild.getBoundingClientRect().top; });
    await a.t('beenden').scrollIntoViewIfNeeded(); const u = await a.t('beenden').boundingBox(); ok(oben >= 0 && u.y + u.height <= h, `${id} ${w}x${h}${gross ? ' groß' : ''}: Pausenmenü ganz erreichbar`);
    await a.p.waitForTimeout(400); await a.t('regeln').click(); await a.p.waitForTimeout(450); await a.t('regeln-zu').scrollIntoViewIfNeeded(); const z = await a.t('regeln-zu').boundingBox(); ok(z.y + z.height <= h, `${id}: Regeln haben einen erreichbaren Zurück-Knopf`);
    await a.p.goBack(); await a.p.waitForTimeout(100); ok(await a.t('weiterspielen').count() === 1, `${id}: Zurück schließt die Regeln`); await a.c.close();
  }
}
{ // 3. Doppeltipp überspringt keinen Schirm
  const d = await app({ n: 5 }); await d.spiel('imposter'); const g = await d.t('geheim').boundingBox(); let r = true;
  for (let i = 0; i < 5; i++) { await d.p.mouse.move(g.x + 90, g.y + 90); await d.p.mouse.down(); await d.p.waitForTimeout(130); await d.p.mouse.up(); await d.p.waitForTimeout(60); const f = await d.t('weiter').boundingBox(); await d.p.mouse.click(f.x + 60, f.y + 20); await d.p.waitForTimeout(120); if (i === 4) { await d.p.mouse.click(f.x + 60, f.y + 20); await d.p.waitForTimeout(200); r = (await d.p.locator('.fuss').innerText()).toLowerCase().includes('abstimmen'); } }
  ok(r, 'Doppeltipp auf "Los geht’s" überspringt die Diskussion nicht'); await d.c.close();
}
{ // 3b. Zeitablauf unter dem Finger: im Takt weitertippen überspringt den Knall nicht
  for (const takt of [350, 500, 900]) {
    const a = await app({ n: 5 }); await a.p.evaluate(() => localStorage.setItem('splashh-tempo', 6)); await a.spiel('bombe'); const w = a.p.viewportSize();
    for (let i = 0; i < 80 && !(await a.t('opfer').count()); i++) { await a.p.mouse.click(w.width / 2, 735); await a.p.waitForTimeout(takt); }
    await a.p.mouse.click(w.width / 2, 735); await a.p.waitForTimeout(100); ok(await a.t('opfer').count() === 1, `Bombe, Tippen alle ${takt} ms: Knall bleibt stehen`);
    await a.p.waitForTimeout(1600); await a.t('naechste').click(); await a.p.waitForTimeout(100); ok(await a.t('opfer').count() === 0, 'danach geht es weiter'); await a.c.close();
  }
}
{ // 4. Nach App-Wechsel ist eine geheime Eingabe wieder zu
  const a = await app({ n: 5 }); await a.spiel('schaetzen'); for (let i = 0; i < 4 && !(await a.t('ichbins').count()); i++) { await a.p.locator('.fuss .btn').first().click(); await a.p.waitForTimeout(450); }
  await a.t('ichbins').click(); await a.p.waitForTimeout(450); ok(await a.t('offen').count() === 1, 'Eingabe ist nach "Ich bin’s" offen');
  await a.p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await a.p.waitForTimeout(450); await a.t('weiterspielen').click(); await a.p.waitForTimeout(100);
  ok(await a.t('offen').count() === 0 && await a.t('ichbins').count() === 1, 'nach App-Wechsel fragt sie erneut "Ich bin’s"'); await a.c.close();
}
{ // 5. Update: alte Version offen, neue auf dem Server, danach lassen sich alle Spiele öffnen
  const a = await app({ sw: 'allow' }); await a.p.evaluate(() => navigator.serviceWorker.ready); await a.p.waitForTimeout(6000); await a.p.close(); neu = true;
  const p = await a.c.newPage(); await p.goto(url); await p.waitForTimeout(7000); const s = await p.evaluate(() => document.querySelector('script[type=module]').src); ok(s.includes('.v2.'), 'nach dem Update läuft die neue Version');
  await p.locator('[data-t="spiel-imposter"]').click(); await p.waitForTimeout(800); ok(await p.locator('[data-t=los]').count() === 1, 'Spiele öffnen nach dem Update'); await a.c.close();
}
await stopp(); srv.close(); console.log(fehler.length ? `${fehler.length} Fehler` : 'Alles grün'); process.exit(fehler.length ? 1 : 0);
