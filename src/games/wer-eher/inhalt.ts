import type { Paket } from '../../core/types';
/** Ergänzung zu „Wer würde eher …“, ohne Fragezeichen. d: 1 harmlos, 2 frech, 3 gewagt */
export interface Aussage { t: string; d: 1 | 2 | 3 }
const L = (d: 1 | 2 | 3, s: string): Aussage[] => s.trim().split('\n').map(t => ({ t: t.trim(), d }));
export const pakete: Paket<Aussage>[] = [
  { id: 'alltag', name: 'Alltag', items: L(1, `
einen Bus anhalten, um einen Hund zu streicheln
fünf Wecker stellen und trotzdem verschlafen
im Schlafanzug einkaufen gehen
den Schlüssel im Kühlschrank wiederfinden
eine Pflanze drei Monate lang nicht gießen und sich wundern
mit sich selbst eine lange Diskussion führen
beim Winken merken, dass jemand anderes gemeint war
eine Ziehtür mit voller Kraft drücken
die Brille suchen, die auf dem Kopf sitzt
einen Karton aufheben, weil er „noch gut“ ist
nachts um drei das Zimmer umräumen
eine Nachricht im Kopf beantworten und nie abschicken
drei angefangene Trinkgläser gleichzeitig herumstehen haben
die Socken nach Wochentagen sortieren
eine Bedienungsanleitung freiwillig bis zum Ende lesen
dem Staubsauger aus Versehen „Entschuldigung“ sagen
beim Zähneputzen durch die ganze Wohnung wandern
Geburtstagsgeschenke erst am Geburtstag selbst besorgen
den Müll so lange stapeln, bis er zum Kunstwerk wird
den Regenschirm bei Sonne mitschleppen
im Aufzug ein Gespräch über das Wetter anfangen`) },
  { id: 'chaos', name: 'Chaos', items: L(2, `
beim Kochen den Rauchmelder als Zeituhr benutzen
in den falschen Zug steigen und erst an der Endstation aussteigen
eine Rede halten und dabei den Anlass vergessen
ein Regal aufbauen, bei dem am Ende zwölf Schrauben übrig sind
im Supermarkt eine Dosenpyramide zum Einsturz bringen
sich aus dem eigenen Zuhause aussperren, und zwar in Socken
bei einer Videokonferenz vergessen, dass das Mikro an ist
das Handy suchen, während man damit telefoniert
auf einer völlig ebenen Fläche stolpern
aus Versehen eine Stunde lang mit einem Fremden mitfeiern
eine Sprachnachricht von neun Minuten ohne Inhalt schicken
beim Wandern „eine Abkürzung“ vorschlagen, die alle ins Gebüsch führt
die Wäsche einer ganzen Woche rosa färben
im Kino laut lachen, wenn alle anderen weinen
sich beim Abschied verabschieden und dann in dieselbe Richtung laufen
einen Kuchen aus dem Ofen holen und erst dann die Eier entdecken
an der Kasse erst zahlen wollen und dann das Geld zu Hause haben
eine Glastür für offen halten
einen Plan mit Tabelle machen und ihn nach zehn Minuten wegwerfen
in Hausschuhen bis zur Arbeit oder Schule kommen
einen Alarm auslösen, nur weil ein Knopf so rot aussah`) },
  { id: 'tiere', name: 'Tiere und Natur', items: L(1, `
einer Taube einen Namen geben und sie am nächsten Tag wiedererkennen wollen
eine Spinne mit Glas und Zettel kilometerweit in Sicherheit bringen
auf den Tisch springen, weil eine Maus vorbeiläuft
mit einer Ente um das letzte Stück Brötchen verhandeln
heimlich eine streunende Katze ins Zimmer schmuggeln
von einer Gans durch den halben Park gejagt werden
einem Goldfisch von seinem Tag erzählen
im Zoo stundenlang nur vor den Erdmännchen stehen
behaupten, mit Hunden besser reden zu können als mit Menschen
eine Raupe retten und dafür den ganzen Ausflug aufhalten
einen Wurm vom Gehweg zurück ins Beet tragen
bei einem Gewitter draußen stehen, weil es so schön ist
einen Baum umarmen und es ernst meinen
sich ein Huhn als Haustier wünschen und es Gisela nennen
beim Zelten jedes Rascheln für einen Bären halten
eine Wespe mit Höflichkeit vertreiben wollen
Pflanzen Musik vorspielen, damit sie schneller wachsen
ein Vogelhaus bauen, in das nie ein Vogel zieht
auf einem Bauernhof sofort zum Liebling der Ziegen werden
Steine sammeln, weil einer davon „ein Gesicht“ hat
im Wald vorneweg gehen und als Erstes in die Pfütze treten`) },
  { id: 'reisen', name: 'Unterwegs', items: L(1, `
den Koffer erst eine Stunde vor der Abfahrt packen
im Urlaub mit Händen und Füßen ein ganzes Gespräch führen
am Flughafen am falschen Gate seelenruhig warten
für drei Tage acht Paar Schuhe einpacken
den Reiseplan auf die Minute genau durchtakten
eine Reise buchen und das falsche Jahr erwischen
auf der Autofahrt nach fünf Minuten fragen, wann man da ist
ein Restaurant wählen, nur weil eine Katze davor sitzt
ohne Karte loslaufen und behaupten, den Weg zu spüren
im Hotel sofort alle Schubladen öffnen
ein Souvenir kaufen, das nicht durch die Haustür passt
mit Rucksack allein um die Welt ziehen
am Strand die aufwendigste Sandburg bauen und sie verteidigen
im Zug neben Fremden einschlafen und auf ihrer Schulter aufwachen
sich freiwillig melden, um eine Stadtführung zu leiten
beim Camping das Zelt für immer verknoten
Postkarten schreiben, die erst nach der Heimkehr ankommen
im Urlaub spontan beschließen, einfach dazubleiben
den Ausweis in der letzten Sekunde in der Jackentasche finden
auf einem Tretboot seekrank werden
einen Berg besteigen, nur um oben ein Brot zu essen`) },
  { id: 'koennen', name: 'Schule und Arbeit', items: L(2, `
eine Aufgabe fünf Minuten vor Abgabe beginnen und gut abschneiden
in der ersten Woche aus Versehen zur Klassensprecherin oder zum Chef werden
im Unterricht oder Meeting mit offenen Augen schlafen
für jedes Fach und jedes Projekt eine eigene Farbe haben
die Präsentation mit dreißig Katzenbildern retten
so tun, als hätte man alles verstanden, und laut nicken
das eigene Pausenbrot schon vor neun Uhr aufessen
freiwillig eine Stunde länger bleiben, weil es gerade spannend ist
eine Erfindung machen, die ein Problem löst, das niemand hat
einen Stift verleihen und ihn für immer vermissen
beim Gruppenprojekt am Ende alles allein erledigen
beim Gruppenprojekt erst am letzten Tag auftauchen
eine Firma gründen, die Brettspiele für Hamster verkauft
im Lehrerzimmer oder Chefbüro um Kekse bitten
einen Kopierer allein durch gutes Zureden reparieren
eine E-Mail an alle schicken, die nur für eine Person war
das Wort „Wiedersehen“ sagen und dann noch zwanzig Minuten reden
heimlich ein Spiel spielen und dabei sehr beschäftigt aussehen
den Feueralarm ignorieren, weil die Aufgabe fast fertig ist
beim Vorstellungsgespräch nach dem Kantinenplan fragen
eine Ausrede erfinden, die so gut ist, dass sie verfilmt wird`) },
  { id: 'zukunft', name: 'Große Träume', items: L(2, `
berühmt werden, weil ein Video vom Stolpern um die Welt geht
ein Jahr lang allein auf einem Leuchtturm leben
als erste Person auf dem Mars nach WLAN suchen
im Lotto gewinnen und den Zettel mitwaschen
mit achtzig noch Skateboard fahren
ein Buch schreiben, das nie über Kapitel eins hinauskommt
eine eigene Insel haben und dort eine Pflicht zum Mittagsschlaf einführen
in einer Quizshow bei der ersten Frage rausfliegen
in einer Quizshow alles abräumen
einen Zoo aus lauter schlecht gelaunten Tieren eröffnen
spontan ein altes Schloss kaufen und kein Geld fürs Dach haben
ein Denkmal bekommen, und keiner weiß wofür
eine Zeitmaschine bauen, nur um eine Antwort von damals zu ändern
in einem Film mitspielen, als dritte Leiche von links
Bürgermeisterin oder Bürgermeister werden und Hüpfburgen vorschreiben
mit Außerirdischen als Erstes Rezepte tauschen
eine Sekte aus Versehen gründen, die nur Waffeln backt
in eine Hütte im Wald ziehen und das Handy vergraben
bei einer Schatzsuche wirklich etwas finden
uralt werden und allen erzählen, früher sei alles lauter gewesen
ein Lied schreiben, das niemand mehr aus dem Kopf bekommt`) },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: L(1, `
alle Plätzchen probieren, bevor sie verziert sind
ein Geschenk so gut verstecken, dass es erst an Ostern auftaucht
schon im Oktober Weihnachtslieder summen
beim Baumschmücken einen Bauplan verlangen
das Geschenkpapier glatt streichen und fürs nächste Jahr horten
beim Krippenspiel als Schaf den ganzen Auftritt an sich reißen
ein Geschenk bekommen und es aus Versehen an die Person zurückschenken
heimlich alle Päckchen schütteln`) },
  { id: 'silvester', name: 'Silvester', saison: 'silvester', items: L(1, `
um halb zwölf einschlafen und das neue Jahr verpassen
zehn Vorsätze fassen und am zweiten Januar alle vergessen
beim Countdown eine Zahl auslassen
beim Bleigießen in jedem Klumpen ein Schloss erkennen
um Mitternacht als Erste oder Erster alle umarmen wollen
die Wunderkerze erst anbekommen, wenn alle fertig sind
noch im März das alte Jahr auf Zettel schreiben
eine feierliche Ansprache zum Jahreswechsel halten`) },
  { id: 'sommer', name: 'Sommer', saison: 'sommer', items: L(1, `
drei Kugeln Eis bestellen und zwei davon fallen lassen
trotz Sonnencreme mit dem Muster einer Sandale heimkommen
beim Grillen die Zange nicht mehr hergeben
mit Anlauf ins Wasser springen und dann über die Kälte klagen
bei dreißig Grad im Pullover erscheinen
eine Wasserschlacht anzetteln und dann beleidigt sein, weil man nass ist
im Freibad stundenlang auf dem Sprungturm überlegen
den Ventilator heimlich nur auf sich selbst drehen`) },
];
