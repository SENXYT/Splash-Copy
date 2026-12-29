# Stand der Arbeit

Partyspiele-App (Deutsch, offline, PWA + Android-APK aus einem Code). Arbeitsweise: `.claude/rules/chef.md`.

## Phase 0: Auswahl (erledigt)
- `entwuerfe/index.html`: Auswahlseite (Namen/Logos, Designs A/B/C, Hörproben). Lokal: `cd entwuerfe && python3 -m http.server`
- Gewählt: Name **Splashh**, Stimme 1 (Der alte Erzähler). Design offen gelassen, daher Empfehlung A (Plakat) + Scheinwerfer aus B + Arcade-Ziffern aus C.

## Danach
1. Grundgerüst + Modul-Schnittstelle (Spieler, Timer, Punkte, Inhalte, Fortsetzen)
2. 27 Spiele parallel (Subagenten), je Modul + Inhalte + Test mit 3 und 20 Spielern
3. Werwolf-Stimme, Feinschliff, Screenshots Handy/Tablet hoch/quer
4. PWA offline, APK (Capacitor; sonst GitHub Actions), Prüfung durch `pruefer`

## Festgelegt
- Stimme: Qwen3-TTS 1.7B VoiceDesign (Apache-2.0), frei beschriebene Kunststimme, läuft hier auf der CPU (ca. 3-5 s Rechenzeit pro Sekunde Ton). Download nur per `resolve/main`-URL mit curl, Xet ist gesperrt.
- Geheimes steht nur im DOM, solange die Karte gehalten wird.

## Stand Bau
- [x] Kern (`src/core`), Bausteine (`src/ui`), Startseite, Aufbau, Spieler/Gruppen, Rangliste, Tippspiel, eigene Inhalte, Einstellungen
- [x] Alle 27 Spiele (`src/games/*`) mit Inhalten und Durchspiel-Test (`e2e/games/*`), jeweils mit 3 und 20 Leuten
- [x] Werwolf-Stimme: 67 Aufnahmen + Nachtklang (`public/stimme`)
- [x] Offline-PWA, APK lokal (`tools/apk.sh`) und über GitHub Actions
- [x] Prüfung Kern/Werwolf durch `pruefer`, Funde behoben (`e2e/kern.mjs`)
- [x] Prüfung der 26 übrigen Spiele durch `pruefer`, Funde behoben (`tests/pruefung.test.ts`), APK gebaut

## Nicht hier testbar
Neigungssensor, Vibration, echte Mehrfinger-Berührung, Klang nach Gehör, Fotoauswahl und App-Update auf einem echten Gerät, iPhone.
