# Chef-Modus für Claude Code

## Installieren

Den Inhalt der Ordner `agents` und `rules` kopieren nach:

- **Für alle Projekte auf dem PC:** `~/.claude/agents/` und `~/.claude/rules/` (Windows: `C:\Users\DEINNAME\.claude\`)
- **Nur für ein Projekt, auch für Claude Code im Web oder am Handy:** `.claude/agents/` und `.claude/rules/` im Projekt, danach committen

Oder den entpackten Ordner in Claude Code öffnen und schreiben:

> Kopiere die Dateien aus agents und rules in mein ~/.claude, in die gleichnamigen Ordner. Überschreibe nichts, ohne mich zu fragen.

Danach Claude Code neu starten.

## Benutzen

Einfach die ganze Aufgabe auf einmal beschreiben. Der Chef zerlegt sie selbst. Das Modell der Hauptsitzung ist der Chef, also dort mit `/model` Opus wählen.

## Anpassen

- Modell eines Agenten: Zeile `model:` in seiner Datei (`haiku`, `sonnet`, `opus`)
- Verhalten des Chefs: `rules/chef.md`
- Ausschalten: `rules/chef.md` löschen oder verschieben
