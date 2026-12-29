# Splashh

27 Partyspiele für 3 bis 20 Leute an einem Gerät. Deutsch, komplett offline, als Web-App und Android-APK aus demselben Code. Vorschau, nicht zur Veröffentlichung gedacht.

| Zweck | Befehl |
|---|---|
| Starten | `npm ci && npm run dev` |
| Bauen | `npm run build` (Ergebnis in `dist/`) |
| Inhalte und Logik testen | `npm test` |
| Spiele durchspielen | `npx vite preview --port 4173`, dann `node e2e/run.mjs [id] [--format alle] [--gross]` (braucht Playwright) |
| Kern und Offline testen | nach dem Bauen: `node e2e/kern.mjs`, `node e2e/offline.mjs`, `node e2e/seiten.mjs` |
| APK | `bash tools/apk.sh` (Node 24, Java 21, Android-SDK) oder GitHub: Actions > APK bauen > Artifacts |

- Neues Spiel bauen: `docs/SPIEL-BAUEN.md`
- Stimme neu erzeugen: `tools/stimme.json` ändern, `tools/stimme.py`, dann `tools/stimme-fertig.sh`. Die Stimme ist künstlich (Qwen3-TTS, Apache-2.0).
- Alle Daten bleiben auf dem Gerät.
