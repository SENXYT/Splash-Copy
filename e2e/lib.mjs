/* Kleine Testbibliothek: spielt Spiele im echten Browser durch. */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
export const NAMEN = ['Mira', 'Jonas', 'Ayla', 'Theo', 'Lena', 'Maximiliane', 'Ole', 'Fatima', 'Ben', 'Christopher', 'Nele', 'Emil', 'Yusuf', 'Greta', 'Paul', 'Ida', 'Karl-Heinz', 'Zoe', 'Tim', 'Anneliese'];
export const FORMATE = { handy: [390, 780], klein: [360, 640], quer: [780, 360], tablet: [820, 1180], tabletquer: [1180, 820] };
let browser;
export async function start() { browser ??= await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); return browser; }
export async function stopp() { await browser?.close(); browser = null; }

export class Bot {
  constructor(page, id, n, bilder) { this.p = page; this.id = id; this.n = n; this.bilder = bilder; this.fehler = []; this.nr = 0; this.namen = NAMEN.slice(0, n); }
  t(name) { return this.p.locator(`[data-t="${name}"]`); }
  async da(name) { return (await this.t(name).count()) > 0; }
  /** Knopf mit data-t drücken (wartet, bis er da und aktiv ist) */
  async tip(name, i = 0) { await this.t(name).nth(i).click({ timeout: 20000 }); }
  /** wartet, bis eines der data-t sichtbar ist, liefert den Namen */
  async warte(...namen) {
    const bis = Date.now() + 25000;
    while (Date.now() < bis) { for (const n of namen) if (await this.t(n).first().isVisible().catch(() => false)) return n; await this.p.waitForTimeout(40); }
    throw new Error(`Nichts davon erschienen: ${namen.join(', ')} · Bildschirm: ${(await this.p.locator('body').innerText()).slice(0, 300)}`);
  }
  async sitzung() { return this.p.evaluate(() => JSON.parse(localStorage.getItem('splashh1:spiel'))); }
  async zustand() { return (await this.sitzung())?.state; }
  async punkte() { return (await this.sitzung())?.scores; }
  spieler() { return this.sitzung().then(s => s.players); }
  /** Karte halten, Text lesen, loslassen, prüfen dass nichts sichtbar bleibt */
  async halten() {
    const k = this.t('geheim'); await k.waitFor({ timeout: 20000 });
    if ((await this.t('inhalt').innerText()).trim()) this.fehler.push('Geheimnis schon vor dem Halten sichtbar');
    await k.dispatchEvent('pointerdown'); const txt = (await this.t('inhalt').innerText()).trim(); await this.p.waitForTimeout(110);
    if (this.nr < 1) { await this.p.waitForTimeout(350); await this.bild('karte'); }
    await this.p.evaluate(() => dispatchEvent(new PointerEvent('pointerup'))); await this.p.waitForTimeout(20);
    if ((await this.t('inhalt').innerHTML()).trim()) this.fehler.push('Geheimnis nach dem Loslassen noch im DOM');
    return txt;
  }
  /** Reihum mit zeigen: alle Karten nacheinander, liefert {name: text} */
  async karten(anzahl = this.n) { const o = {}; for (let i = 0; i < anzahl; i++) { const wer = (await this.t('geheim').getAttribute('aria-label')).replace(/^Karte für | *: zum.*$/g, ''); o[wer] = await this.halten(); await this.tip('weiter'); } return o; }
  /** Reihum mit fragen: fn(name, i) macht die Eingabe, NACHDEM "Ich bin's" gedrückt wurde */
  async reihum(anzahl, fn) { for (let i = 0; i < anzahl; i++) { await this.t('ichbins').waitFor({ timeout: 20000 }); const wer = await this.p.locator('.gib .fit').innerText(); if (await this.da('offen')) this.fehler.push('Eingabe vor "Ich bin’s" sichtbar'); await this.tip('ichbins'); await fn(wer, i); } }
  async tippe(text) { await this.t('text').fill(text); await this.tip('text-ok'); }
  async zahl(n) { for (const c of String(n)) await this.tip('taste-' + c.replace('.', ',')); await this.tip('zahl-ok'); }
  async name(i) { await this.t('name').nth(i).click(); }
  /** Bild speichern und Layout prüfen: kein Querlauf, kein abgeschnittener Knopf */
  async bild(name) {
    this.nr++; const o = await this.p.evaluate(() => {
      const r = []; const w = innerWidth, h = innerHeight; if (document.documentElement.scrollWidth > w + 1) r.push('Seite breiter als Bildschirm');
      for (const e of document.querySelectorAll('button,input,.frage,.h')) { const b = e.getBoundingClientRect(); if (!b.width || e.closest('.leiste,[data-frei],.schnipsel')) continue; if (b.right > w + 2 || b.left < -2) if (!e.closest('.wand,.stempel') && !e.matches('.stempel')) r.push(`ragt seitlich raus: "${e.textContent.slice(0, 30)}"`); }
      for (const e of document.querySelectorAll('.fuss .btn')) { const b = e.getBoundingClientRect(); if (b.bottom > h + 1 || b.top < 0) r.push(`Knopf nicht sichtbar: "${e.textContent}"`); } return r; });
    for (const x of new Set(o)) this.fehler.push(`${name}: ${x}`);
    if (this.bilder) { mkdirSync(this.bilder, { recursive: true }); await this.p.screenshot({ path: `${this.bilder}/${this.id}-${this.n}-${String(this.nr).padStart(2, '0')}-${name}.png` }); }
  }
  /** App schließen und neu öffnen, dann über "Weiterspielen" zurück. Zustand muss gleich sein. */
  async schliessenUndFortsetzen() {
    const kern = s => JSON.stringify([s.gameId, s.runde, s.state, s.scores, s.ui]); const vor = kern(await this.sitzung());
    await this.p.reload(); await this.tip('fortsetzen'); await this.p.locator('.spiel').waitFor(); const nach = kern(await this.sitzung());
    if (vor !== nach) this.fehler.push('Zustand nach dem Fortsetzen anders');
  }
}
/** Spiel starten. opt: Einstellungen. tempo beschleunigt alle Uhren. */
export async function spiele(id, n, { opt = {}, tempo = 30, format = 'handy', bilder, gross = false } = {}, fn) {
  const b = await start(), [width, height] = FORMATE[format], ctx = await b.newContext({ viewport: { width, height }, hasTouch: true, serviceWorkers: 'block' }), page = await ctx.newPage(), bot = new Bot(page, id, n, bilder);
  page.on('pageerror', e => bot.fehler.push('JS: ' + e.message)); page.on('console', m => m.type() === 'error' && bot.fehler.push('Konsole: ' + m.text().slice(0, 200)));
  await ctx.addInitScript(([id, namen, opt, tempo, gross]) => { localStorage.setItem('splashh-tempo', tempo); localStorage.setItem('splashh-flott', 1); if (localStorage.getItem('splashh1')) return; const spieler = namen.map((name, i) => ({ id: 'p' + (i + 1), name })); localStorage.setItem('splashh1', JSON.stringify({ spieler, dabei: spieler.map(p => p.id), spielOpt: { [id]: opt }, opt: { ton: true, vibration: true, gross, wach: true, stimme: true } })); }, [id, NAMEN.slice(0, n), opt, tempo, gross]);
  try {
    await page.goto(process.env.URL ?? 'http://localhost:4173/'); await page.evaluate(() => document.fonts.ready);
    await bot.tip('spiel-' + id); await bot.t('los').waitFor(); await bot.tip('los'); await page.locator('.spiel').waitFor(); await fn(bot);
  } catch (e) { bot.fehler.push(e.message.split('\n').slice(0, 6).join(' | ')); await bot.bild('FEHLER').catch(() => {}); }
  await ctx.close(); return bot.fehler;
}
