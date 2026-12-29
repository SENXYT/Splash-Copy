# Ein Spiel bauen

Splashh ist eine deutsche Partyspiele-App für 3 bis 20 Leute an EINEM Gerät (Handy/Tablet, hoch/quer), komplett offline. Preact + TypeScript + Vite.

## Zuerst lesen
`src/core/types.ts` (Schnittstelle), `src/ui/kit.tsx` (Bausteine), `src/ui/theme.css` (Klassen), **`src/games/imposter/*` (Vorlage)**, `e2e/games/imposter.mjs` + `e2e/lib.mjs` (Durchspieltest), `src/games/meta.ts` (Titel, Farben; steht fest).

## Du legst an (und nur das)
- `src/games/<id>/index.tsx`: Default-Export `GameModule`
- `src/games/<id>/inhalt.ts`: `pakete` (Kategorien)
- `src/games/<id>/stil.css`: nur Klassen mit Präfix `.g-<id>`, Keyframes ebenso
- `e2e/games/<id>.mjs`: Durchspieltest mit n=3 und n=20
Alles andere ist tabu (Kern, kit, theme, meta, andere Spiele). Fehlt dort etwas, löse es im eigenen Ordner und melde es im Bericht. Nicht committen, nichts installieren, keine fremden Prozesse beenden.

## Regeln der Schnittstelle
- `start(g)` baut den Zustand EINER Runde (reines JSON, keine Funktionen/Sets/Dates). `g.weiter()` startet die nächste Runde oder den Endstand; den Endstand macht der Kern. Zustand aus der Vorrunde: `g.state` ist in `start` noch der alte Zustand (Runde 1: null), `g.runde` schon die neue Nummer.
- Alles, was ein Fortsetzen überleben muss, gehört in `g.set(...)` oder `g.setUi(...)`, nicht in `useState`. `useState` nur für Flüchtiges. Beim Fortsetzen wird die View neu aufgebaut: Punkte dürfen dabei nie doppelt vergeben werden, also Punkte nur in Klick-/Uhr-Handlern vergeben und im selben Zug die Phase wechseln.
- Inhalte immer über `g.draw(n, filter?)`: liefert `Karte<T>[]` mit `.v` (Eintrag), `.paket` (Kategoriename), `.paketId`. Kann bei erschöpftem Vorrat Bekanntes liefern und theoretisch weniger als n.
- Uhr: `useUhr(g, 'schluessel', sekunden, {auto, onEnde})` + `<UhrAnzeige u={u}/>`. Pausiert automatisch, übersteht Fortsetzen. Pro Durchgang eigener Schlüssel. Nie `setTimeout` für Spielzeit; nur für reine Animation (mit Aufräumen).
- Einstellungen: Bausteine `runden() ziel() timer() schwierigkeit()` aus `core/settings.ts`, dazu eigene. Mindestens `runden` und wo sinnvoll `timer`, `ziel`, `schwierigkeit`. `max` darf Funktion der Spielerzahl sein.
- `eigene` anbieten (eigene Wörter/Fragen), außer im Auftrag steht etwas anderes.
- Punkte klein halten (0 bis 5 pro Runde). `g.punkt(id|ids, n)`.
- Muss mit 3 UND mit 20 Leuten Spaß machen und auf 360x640 passen. Bei 20 Leuten keine 20 langen Eingaben, wenn es kürzer geht.
- Knöpfe zum Weiterkommen immer in `fuss` von `<Screen>`, dann sind sie überall sichtbar. Jeder Bedienknopf bekommt `t="..."`/`data-t` für Tests.

## Geheimnisse
Ein Gerät wandert durch die Hände. Geheimes nur mit `<Reihum zeigen=…>`/`<Geheim>` (Halten) oder nach dem Schirm "Ich bin’s" (`<Reihum fragen=…>`). Nichts Geheimes darf vorher, danach, beim Fortsetzen, in Knopf-Beschriftungen, Kopfzeilen oder durch unterschiedliche Abläufe/Farben des Übergabeschirms erkennbar sein. Nach geheimer Eingabe verschwindet der Text sofort.

## Gestaltung: Nachtclub-Plakat
Siebdruck: flache Farbflächen, Rasterpunkte, riesige Schrift, harte Kanten. Spielshow-Momente (Scheinwerfer) und Arcade-Details (Ziffern `.ziff`) an den Auflösungen.
- `<Fit>` für Namen/Wörter/kurze Titel, `<Frage>` für Sätze, `<Screen ton="farbe|dunkel|papier">`, Klasse `.gro` für erklärenden Text, `.etikett` für kleine Marken.
- Farben über `var(--c) --ci --cr --k --p --rot --gelb`, dazu MINT #9fd6c2, ROSA #f29bb2, ORANGE #ff8a1f, BLAU #2b59c3, GRUEN #1f6b4f. Schrift auf Farbe immer `--k` oder `--p`.
- **Jedes Spiel hat eine eigene Auflösungs-Animation** passend zum Motiv (nicht einfach den Imposter-Stempel kopieren). Eigene Formen als Inline-SVG.
- Verboten: runde Ecken-Kacheln, Schatten-Weichzeichner, Glas, Farbverläufe, Lila, Emojis, Standard-Icons, Karten im Karten-Raster.
- Animation: nur transform/opacity. Handy quer (max-height 540px, landscape) mitdenken.

## Texte
Deutsch, Du/Ihr, kurz, trocken-witzig, echte Umlaute, korrekte Grammatik. Keine Emojis, keine Gedankenstriche (– nur für Zahlenbereiche, — nie). Knöpfe sagen, was passiert.
Inhalte: selbst ausgedacht, nichts aus bestehenden Apps oder Spielen übernehmen. Jugendfrei (ab 12): kein Alkohol, keine Drogen, kein Sex, nichts Demütigendes, keine Körper- oder Herkunftswitze, keine Marken/lebenden Personen, außer der Auftrag erlaubt es. Abwechslungsreich, konkret, nicht zehnmal dasselbe Satzmuster. Mindestmenge zählt OHNE Saison-Pakete. Keine Dubletten, auch nicht sinngemäß. 5 bis 8 Kategorien plus 1 bis 3 Saison-Pakete (`saison: 'weihnachten'|'silvester'|'karneval'|'ostern'|'sommer'|'halloween'`, je 6 bis 12 Einträge). `d` 1 bis 3 setzen.

## Prüfen
```
npx tsc --noEmit                                   # nur Fehler in deinen Dateien sind deine
npx vitest run -t "/<id>/"                         # Inhalte: Menge, Dubletten, Texte
(npx vite --port <DEIN PORT> --strictPort &)       # eigener Server, kein Neuladen bei Änderungen
URL=http://localhost:<PORT>/ PARALLEL=1 node e2e/run.mjs <id> --bilder <DEIN BILDERORDNER>
URL=… node e2e/run.mjs <id> --format quer --n 20 --bilder …     # auch klein, tabletquer
```
Der Durchspieltest geht bis zum Endstand (`fertig`), prüft Punkte gegen selbst ausgerechnete Sollwerte, ruft in der Mitte einmal `b.schliessenUndFortsetzen()` auf, liest geheime Karten und vergleicht sie mit `b.zustand()`, und macht `b.bild('name')` auf jedem Schirm (nach Animationen kurz warten). **Sieh dir die Bilder selbst an** (Read auf PNG) und verbessere, was leer, abgeschnitten, überlappt oder langweilig aussieht. Rechner ist geteilt: nie mehr als PARALLEL=1, eigenen Server am Ende beenden.

## Bericht
Status, Dateien, Testergebnis, was du auf Bildern verbessert hast, offene Punkte. Kurz.
