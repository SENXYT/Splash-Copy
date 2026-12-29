/* Bedient die fünf Seiten außerhalb der Spiele wie ein Mensch.
   Server starten, dann: URL=http://localhost:5101/ node e2e/seiten.mjs [--bilder ordner] */
import { start, stopp, Bot, FORMATE, NAMEN } from './lib.mjs';
const URL_ = process.env.URL ?? 'http://localhost:4173/';
const i = process.argv.indexOf('--bilder'), bilder = i < 0 ? null : process.argv[i + 1];

async function lauf(format) {
  const [width, height] = FORMATE[format], ctx = await (await start()).newContext({ viewport: { width, height }, hasTouch: true, serviceWorkers: 'block' });
  const page = await ctx.newPage(), b = new Bot(page, 'seiten', 0, bilder && `${bilder}/${format}`);
  page.on('pageerror', e => b.fehler.push('JS: ' + e.message));
  page.on('console', m => m.type() === 'error' && b.fehler.push('Konsole: ' + m.text().slice(0, 200)));
  page.on('dialog', d => { b.fehler.push('Nativer Dialog: ' + d.message()); d.dismiss(); });
  const soll = (ok, was) => { if (!ok) b.fehler.push(was); };
  const db = () => page.evaluate(() => JSON.parse(localStorage.getItem('splashh1') || '{}'));
  const name = async id => (await db()).spieler.find(p => p.id === id)?.name;
  const sitz = async () => { const d = await db(); return d.dabei.map(x => d.spieler.find(p => p.id === x).name); };
  const platz = n => page.locator(`[data-t="platz"][data-name="${n}"]`);
  const zurueck = () => b.tip('zurueck');
  const neuLaden = async ziel => { await page.reload(); await b.tip(ziel); };
  const foto = async n => { await page.waitForTimeout(250); await b.bild(n); };
  /* Bild von weiter unten: Element nach oben rollen */
  const unten = async (sel, n) => { await page.locator(sel).first().evaluate(e => e.scrollIntoView()); await foto(n); };
  try {
    await page.goto(URL_); await page.evaluate(() => document.fonts.ready);

    /* Leerzustände */
    await b.tip('zu-rangliste'); await b.warte('rang-leer'); await foto('rang-leer'); await zurueck();
    await b.tip('zu-tipp'); await b.warte('runde-neu'); await foto('tipp-leer'); await zurueck();

    /* Spieler */
    await b.tip('zu-spieler'); await foto('spieler-leer');
    for (const n of ['Mira', 'Jonas', 'Ayla', 'Maximiliane']) { await b.t('neuer-name').fill(n); await b.tip('name-dazu'); }
    soll((await sitz()).join() === 'Mira,Jonas,Ayla,Maximiliane', 'Anlegen falsch');
    await platz('Jonas').locator('[data-t="hoch"]').click();
    soll((await sitz()).join() === 'Jonas,Mira,Ayla,Maximiliane', 'Hoch falsch');
    await platz('Jonas').locator('[data-t="runter"]').click(); await platz('Mira').locator('[data-t="runter"]').click();
    soll((await sitz()).join() === 'Jonas,Mira,Ayla,Maximiliane', 'Runter falsch');
    await platz('Ayla').locator('[data-t="aendern"]').click();
    await b.t('umbenennen').fill('mira'); await b.tip('umbenennen-ok');
    soll(await page.getByText('mira gibt es schon.').count() === 1, 'Doppelter Name nicht abgelehnt');
    await b.t('umbenennen').fill('Ayla Sophie'); await b.tip('umbenennen-ok');
    soll((await sitz())[2] === 'Ayla Sophie', 'Umbenennen falsch');
    await b.t('gruppe-neu').fill('Die Küchenrunde'); await b.tip('gruppe-neu-ok');
    await b.tip('alle-ab'); soll((await sitz()).length === 0, 'Alle raus falsch'); await b.tip('alle-an'); soll((await sitz()).length === 4, 'Alle dazu falsch');
    await b.tip('alle-ab'); await b.tip('gruppe-laden'); soll((await sitz()).join() === 'Jonas,Mira,Ayla Sophie,Maximiliane', 'Gruppe laden falsch');
    await page.locator('[data-t="spieler"]', { hasText: 'Maximiliane' }).click();
    await b.tip('gruppe-ueber'); await b.tip('gruppe-ueber-ja'); soll((await db()).gruppen[0].ids.length === 3, 'Überschreiben falsch');
    await b.tip('gruppe-umbenennen'); await b.t('gruppe-um').fill('Stammtisch am Freitag'); await b.tip('gruppe-um-ok');
    soll((await db()).gruppen[0].name === 'Stammtisch am Freitag', 'Gruppe umbenennen falsch');
    await platz('Ayla Sophie').locator('[data-t="aendern"]').click(); await b.tip('spieler-weg'); await foto('spieler-rueckfrage'); await b.tip('spieler-weg-nein');
    soll((await db()).spieler.length === 4, 'Nein hat gelöscht');
    await b.tip('spieler-weg'); await b.tip('spieler-weg-ja');
    let d = await db(); soll(d.spieler.length === 3 && d.dabei.length === 2 && d.gruppen[0].ids.length === 2, 'Spieler nicht sauber entfernt');
    await page.locator('[data-t="spieler"]', { hasText: 'Maximiliane' }).click();
    for (const n of NAMEN.slice(3, 5)) { await b.t('neuer-name').fill(n); await b.tip('name-dazu'); }
    await neuLaden('zu-spieler');
    soll((await sitz()).join() === 'Jonas,Mira,Maximiliane,Theo,Lena', 'Nach Neuladen Sitzordnung anders: ' + await sitz());
    await page.locator('[data-t="spieler"]', { hasText: 'Lena' }).click();
    await foto('spieler'); await unten('.sp-liste', 'spieler-sitzordnung'); await unten('[data-t="gruppe"]', 'spieler-gruppe');
    await page.locator('[data-t="spieler"]', { hasText: 'Lena' }).click();
    await zurueck();

    /* Tippspiel */
    await b.tip('zu-tipp');
    await b.t('runde-neu').fill('Kickerturnier'); await b.tip('runde-neu-ok');
    await b.t('team-a').fill('Die Flinken'); await b.t('team-b').fill('Tischkante'); await b.tip('paarung-ok');
    const leute = await sitz(), tipps = [[2, 1], [3, 2], [4, 0], [1, 1], [0, 2]];
    const stand = async (x, y) => { await b.t('stand-0').fill(String(x)); await b.t('stand-1').fill(String(y)); await b.tip('stand-ok'); };
    /* erst eine Person einzeln */
    await page.locator(`[data-t="tipp"][data-name="${leute[0]}"] [data-t="tippen"]`).click();
    soll(!await b.da('stand-0'), 'Eingabe vor "Ich bin’s"'); await foto('tipp-uebergabe');
    await b.tip('ichbins'); await b.tip('mehr-0'); await b.tip('mehr-0'); await b.tip('mehr-1'); await foto('tipp-eingabe'); await b.tip('stand-ok');
    const zeile = await page.locator(`[data-t="tipp"][data-name="${leute[0]}"]`).innerText();
    soll(zeile.includes('hat getippt') && !zeile.includes('2:1'), 'Tipp sichtbar: ' + zeile);
    await neuLaden('zu-tipp');
    soll((await page.locator(`[data-t="tipp"][data-name="${leute[0]}"]`).innerText()).includes('hat getippt'), 'Tipp nach Neuladen weg');
    await foto('tipp-verdeckt');
    await b.tip('reihum');
    for (let k = 1; k < leute.length; k++) { await b.tip('ichbins'); soll(await b.t('stand-0').inputValue() === '0', 'Fremder Tipp vorausgefüllt'); await stand(...tipps[k]); }
    soll(!await b.da('tippen'), 'Tipps noch änderbar, obwohl alle offen liegen');
    await b.tip('erg-auf'); await stand(2, 1);
    soll((await b.t('ergebnis').innerText()) === '2:1', 'Ergebnis fehlt');
    const punkteVon = async () => Object.fromEntries(await page.locator('[data-t="tzeile"]').evaluateAll(z => z.map(r => [r.dataset.name, +r.lastElementChild.textContent])));
    let p = await punkteVon();
    soll(leute.every((n, k) => p[n] === [3, 2, 1, 0, 0][k]), 'Tabelle falsch: ' + JSON.stringify(p));
    await b.tip('erg-auf'); await stand(1, 1); p = await punkteVon();
    soll(p[leute[3]] === 3 && p[leute[0]] === 0, 'Korrektur falsch: ' + JSON.stringify(p));
    soll(!await b.da('tippen'), 'Nach Ergebnis noch tippbar');
    await b.t('team-a').fill('Banausen'); await b.t('team-b').fill('Die Flinken'); await b.tip('paarung-ok');
    await neuLaden('zu-tipp'); p = await punkteVon(); soll(p[leute[3]] === 3, 'Tabelle nach Neuladen falsch');
    await foto('tipp'); await unten('.tp-spiel.fertig', 'tipp-fertig'); await unten('[data-t="tipp-tabelle"]', 'tipp-tabelle');
    await page.locator('.tp-spiel.fertig [data-t="spiel-weg"]').click(); await b.tip('spiel-weg-ja'); soll((await db()).tipp.runden[0].spiele.length === 1, 'Begegnung nicht gelöscht');
    await b.tip('runde-weg'); await b.tip('runde-weg-ja'); soll((await db()).tipp.runden.length === 0, 'Runde nicht gelöscht');
    await zurueck();

    /* Rangliste: Ergebnisse direkt in den Speicher legen */
    await page.evaluate(() => {
      const d = JSON.parse(localStorage.getItem('splashh1')), l = d.spieler, jetzt = Date.now();
      const e = (game, am, plaetze) => ({ game, am, punkte: plaetze.map((platz, i) => ({ id: l[i].id, name: l[i].name, p: 9 - platz, platz })) });
      d.verlauf = [e('imposter', jetzt - 3 * 864e5, [1, 2, 3, 4, 5]), e('bombe', jetzt - 2000, [2, 1, 3, 4, 5]), e('imposter', jetzt - 1000, [1, 1, 3, 4, 4])];
      localStorage.setItem('splashh1', JSON.stringify(d));
    });
    await neuLaden('zu-rangliste');
    const rang = () => page.locator('[data-t="rang"]').evaluateAll(z => z.map(r => r.dataset.name + ':' + r.lastElementChild.textContent));
    d = await db(); const n = await Promise.all(d.spieler.map(x => name(x.id)));
    soll((await rang()).slice(0, 3).join() === [`${n[1]}:8`, `${n[0]}:8`, `${n[2]}:3`].join(), 'Rangliste falsch: ' + await rang());
    await foto('rang'); await unten('[data-t="rang-tabelle"]', 'rang-tabelle'); await unten('[data-t="letztes"]', 'rang-letzte');
    await b.tip('filter-bombe'); soll((await rang())[0] === `${n[1]}:3`, 'Spielfilter falsch');
    await b.tip('spiel-alle'); await b.tip('zeit-heute'); soll((await rang()).slice(0, 2).join() === `${n[1]}:6,${n[0]}:5`, 'Heute-Filter falsch: ' + await rang());
    await b.tip('zeit-alles');
    await b.tip('rang-reset'); await b.tip('rang-reset-nein'); soll((await db()).verlauf.length === 3, 'Nein hat zurückgesetzt');
    await b.tip('rang-reset'); await b.tip('rang-reset-ja'); await b.warte('rang-leer'); soll((await db()).verlauf.length === 0, 'Nicht zurückgesetzt');
    await zurueck();

    /* Einstellungen */
    await b.tip('zu-einstellungen'); await foto('einstellungen');
    for (const k of ['ton', 'vibration', 'gross', 'wach', 'stimme']) await b.tip('schalter-' + k);
    soll(await page.locator('html.gross').count() === 1, 'Große Schrift wirkt nicht'); await foto('einstellungen-gross');
    await neuLaden('zu-einstellungen'); d = await db();
    soll(!d.opt.ton && !d.opt.vibration && d.opt.gross && !d.opt.wach && !d.opt.stimme, 'Schalter nach Neuladen falsch');
    soll(await b.t('schalter-ton').getAttribute('aria-checked') === 'false', 'Anzeige Ton falsch');
    await b.tip('schalter-gross');
    await unten('[data-t="vergessen"]', 'einstellungen-unten'); await zurueck();

    /* Eigene, erreicht über den Spielaufbau */
    await b.tip('spiel-imposter'); await b.tip('zu-eigene'); await b.warte('feld-w'); await foto('eigene-leer');
    await b.tip('eigen-ok'); soll((await b.t('fehler').innerText()).includes('Wort'), 'Leeres Feld nicht abgelehnt');
    await b.t('feld-w').fill('Gartenschlauch'); await b.t('feld-tipp').fill('grün und lang'); await b.tip('eigen-ok');
    await b.t('feld-w').fill(' gartenschlauch '); await b.t('feld-tipp').fill('Grün und lang'); await b.tip('eigen-ok');
    soll(await b.da('fehler') && (await db()).eigene.imposter.length === 1, 'Dublette nicht abgelehnt');
    await b.t('feld-w').fill('Donaudampfschifffahrtsgesellschaftskapitän'); await b.t('feld-tipp').fill(''); await b.tip('eigen-ok');
    await b.tip('eigen-aendern'); await b.t('feld-w').fill('Gießkanne'); await b.tip('eigen-ok');
    await neuLaden('spiel-imposter'); await b.tip('zu-eigene'); await b.warte('eintrag');
    d = await db(); soll(d.eigene.imposter.length === 2 && d.eigene.imposter[0].f.w === 'Gießkanne', 'Eigene nach Neuladen falsch');
    await foto('eigene'); await unten('[data-t="eintrag"]', 'eigene-stapel');
    await b.tip('eigen-weg'); await b.tip('eigen-weg-ja'); soll((await db()).eigene.imposter.length === 1, 'Eintrag nicht gelöscht');
    await zurueck(); await b.warte('paket-eigene'); await zurueck();

    /* Alles löschen */
    await b.tip('zu-einstellungen'); await b.tip('vergessen'); soll(Object.keys((await db()).benutzt).length === 0, 'Benutzt nicht geleert');
    await page.evaluate(() => localStorage.setItem('splashh1:spiel', '{"v":1}'));
    await b.tip('alles-weg'); await foto('alles-weg'); await b.tip('alles-weg-ja');
    d = await db(); soll(!d.spieler.length && !d.gruppen.length && !Object.keys(d.eigene).length && d.opt.ton, 'Nicht alles gelöscht');
    soll(await page.evaluate(() => localStorage.getItem('splashh1:spiel')) === null, 'Laufendes Spiel nicht gelöscht');
    await page.reload(); await b.t('zu-spieler').waitFor(); soll((await db()).spieler.length === 0, 'Nach Neuladen wieder da');
  } catch (e) { b.fehler.push(e.message.split('\n').slice(0, 6).join(' | ')); await b.bild('FEHLER').catch(() => {}); }
  await ctx.close(); return b.fehler;
}
let schlecht = 0;
for (const f of ['handy', 'quer', 'tabletquer']) { const e = await lauf(f); if (e.length) schlecht++; console.log(`${e.length ? 'FEHLER' : 'ok    '} seiten ${f}${e.map(x => '\n        ' + x).join('')}`); }
await stopp(); console.log(schlecht ? `${schlecht} fehlgeschlagen` : 'Alles grün'); process.exit(schlecht ? 1 : 0);
