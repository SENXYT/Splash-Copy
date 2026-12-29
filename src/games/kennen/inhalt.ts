import type { Paket } from '../../core/types';
/** Frage an eine Person mit genau vier Antworten */
export interface Frage { f: string; o: string[] }
/** "Frage|A|B|C|D", ein Eintrag pro Zeile */
const L = (s: string): Frage[] => s.trim().split('\n').map(z => { const [f, ...o] = z.split('|').map(x => x.trim()); return { f, o }; });
export const pakete: Paket<Frage>[] = [
  { id: 'alltag', name: 'Alltag', items: L(`
Was machst du als Erstes, wenn du nach Hause kommst?|Schuhe aus und hinlegen|Zum Kühlschrank|Aufs Handy schauen|Erst mal aufräumen
Wie wirst du morgens wach?|Beim ersten Wecker|Nach fünfmal Schlummern|Von selbst, lange vorher|Nur durch andere Menschen
Was ist dein Zustand kurz vor dem Losgehen?|Fertig und wartend|Suche nach dem Schlüssel|Noch schnell umziehen|Schon zu spät
Wie sieht dein Schreibtisch aus?|Alles im rechten Winkel|Stapel mit System|Ein Biotop|Ich habe keinen
Welche Hausarbeit trifft dich am härtesten?|Abwaschen|Wäsche zusammenlegen|Staubsaugen|Fenster putzen
Wie viele Nachrichten sind bei dir gerade ungelesen?|Keine einzige|Eine Handvoll|Dutzende|Lieber nicht fragen
Was machst du in einer langen Warteschlange?|Aufs Handy starren|Leute beobachten|Innerlich schimpfen|Mit Fremden plaudern
Wie gehst du einkaufen?|Mit genauer Liste|Liste vergessen zu Hause|Nach Gefühl und hungrig|Online und im Sitzen
Wenn das Telefon klingelt, dann ...|gehe ich sofort ran|warte ich und schreibe zurück|schaue ich ängstlich zu|höre ich es gar nicht
Was liegt garantiert in deiner Tasche?|Ladekabel|Kaugummi|Alte Kassenzettel|Nichts, ich habe keine
Wie packst du für eine Reise?|Eine Woche vorher|Am Abend davor|Zehn Minuten vor Abfahrt|Jemand anderes erinnert mich
Was machst du, wenn das Internet ausfällt?|Router anschreien|Spazieren gehen|Endlich aufräumen|Schlafen
Wie bleibst du wach, wenn es spät wird?|Ich bleibe nicht wach|Essen nachlegen|Lauter reden|Kaltes Wasser ins Gesicht
Dein Sofa ist besetzt. Was tust du?|Ich quetsche mich dazwischen|Ich setze mich auf den Boden|Ich schaue vorwurfsvoll|Ich hole einen Stuhl
Wie liest du eine Anleitung?|Von vorn bis hinten|Nur die Bilder|Erst wenn etwas kaputt ist|Gar nicht, nie
Du hast eine freie halbe Stunde. Was passiert?|Kurz hinlegen|Etwas wegräumen|Jemanden anrufen|Sie ist vorbei, bevor ich es merke
Wie voll ist dein Handyakku meistens?|Fast immer voll|Irgendwo in der Mitte|Ständig im roten Bereich|Schon öfter leer als an
Was tust du, wenn du etwas verlierst?|Systematisch suchen|Alle anderen befragen|Neu kaufen|Warten, bis es auftaucht`) },
  { id: 'essen', name: 'Essen', items: L(`
Welches Frühstück wählst du am Wochenende?|Frische Brötchen|Müsli mit Obst|Eier in jeder Form|Gar nichts vor Mittag
Was bestellst du, wenn alle Pizza holen?|Margherita|Die mit allem|Etwas Ausgefallenes|Einen Salat
Dein liebster Snack beim Filmabend?|Popcorn|Chips|Schokolade|Gemüsesticks
Wie kochst du?|Streng nach Rezept|Nach Gefühl|Nur Nudeln|Ich lasse kochen
Was bleibt auf deinem Teller liegen?|Pilze|Rosinen|Oliven|Nichts bleibt liegen
Welche Eissorte nimmst du zuerst?|Schokolade|Vanille|Irgendwas Fruchtiges|Pistazie
Was trinkst du, wenn du dich verwöhnen willst?|Heißen Kakao|Guten Kaffee|Selbstgemachte Limo|Einen Tee
Wie scharf darf es sein?|Gar nicht|Ein bisschen|Ordentlich|Bis mir die Tränen kommen
Das letzte Stück Kuchen liegt da. Was tust du?|Sofort nehmen|Höflich fragen|Teilen|Warten und hoffen
Wie isst du einen Schokokeks?|In zwei Bissen|Erst die Schokolade runter|Ganz auf einmal|Getunkt
Worauf könntest du am schwersten verzichten?|Brot|Käse|Nudeln|Süßes
Was machst du mit Resten?|Morgen wieder essen|Neu erfinden|Vergessen im Kühlschrank|Sofort aufessen
Dein Platz auf einer Party mit Buffet?|Direkt am Buffet|Möglichst weit weg|In der Küche beim Helfen|Beim Nachtisch
Du kochst für Gäste. Was kommt auf den Tisch?|Das eine Gericht, das klappt|Etwas ganz Neues|Ein großes Buffet|Die Nummer vom Lieferdienst
Wie isst du Obst am liebsten?|Am Stück|Klein geschnitten|Als Kuchen|Nur wenn es jemand hinstellt
Was machst du in der Küche, während andere kochen?|Probieren|Schneiden helfen|Erzählen und im Weg stehen|Schon mal den Tisch decken`) },
  { id: 'freizeit', name: 'Freizeit', items: L(`
Wie sieht dein idealer freier Samstag aus?|Ausschlafen und Sofa|Raus in die Natur|Freunde treffen|Endlich etwas erledigen
Welches Hobby würdest du am ehesten anfangen?|Töpfern|Klettern|Gitarre spielen|Gärtnern
Wie verhältst du dich bei Brettspielen?|Regelprüfer|Ehrgeizig bis zum Schluss|Ich schummle ein bisschen|Ich räume lieber ab
Welches Genre gewinnt beim Filmabend?|Komödie|Spannung|Fantasy|Dokumentation
Wie machst du am liebsten Sport?|Allein laufen|Im Team|Tanzen|Als Zuschauer
Was machst du, wenn du Langeweile hast?|Videos schauen|Jemandem schreiben|Etwas basteln|Kühlschrank öffnen
Wie hörst du Musik?|Immer und überall|Beim Putzen laut|Nur bestimmte Alben|Lieber Hörbücher
Welcher Ausflug begeistert dich?|Museum|Freizeitpark|Flohmarkt|Waldsee
Wie bist du beim Karaoke?|Als Erste am Mikrofon|Nur im Chor|Erst nach langem Bitten|Ich klatsche von hinten
Wie liest du Bücher?|Eins nach dem anderen|Fünf gleichzeitig|Nur im Urlaub|Lieber die Verfilmung
Was fotografierst du am häufigsten?|Essen|Tiere|Menschen|Himmel und Landschaft
Du bekommst einen Abend ganz allein. Was passiert?|Langes Bad|Spiele bis spät|Früh ins Bett|Ich lade trotzdem jemanden ein
Wie puzzelst du?|Erst der Rand|Nach Farben|Wild drauflos|Ich puzzle nie
Du besuchst einen Jahrmarkt. Wo landest du?|Achterbahn|Losbude|Zuckerwattestand|Bank mit guter Aussicht`) },
  { id: 'reisen', name: 'Reisen', items: L(`
Welcher Urlaub passt am besten zu dir?|Strand und liegen|Berge und wandern|Große Stadt|Zu Hause bleiben
Wo sitzt du im Flugzeug oder Zug am liebsten?|Am Fenster|Am Gang|Im Speisewagen|Egal, Hauptsache schlafen
Wie planst du eine Reise?|Mit Tabelle|Grob die Richtung|Am Ankunftstag|Ich folge den anderen
Du hast dich verlaufen. Was tust du?|Karte studieren|Jemanden fragen|Einfach weiterlaufen|Panisch anrufen
Wie übernachtest du am liebsten?|Gemütliches Hotel|Zelt|Ferienwohnung|Bei Freunden
Was bringst du aus dem Urlaub mit?|Magnete|Essbares|Nur Fotos|Sand in allen Taschen
Welches Verkehrsmittel magst du am liebsten?|Fahrrad|Zug|Auto|Schiff
Wie bist du am Flughafen?|Drei Stunden vorher da|Genau pünktlich|Im Laufschritt zum Gate|Ewig im Zeitschriftenladen
Ein fremdes Gericht steht vor dir. Und nun?|Sofort probieren|Erst die anderen kosten lassen|Nachfragen, was drin ist|Lieber Pommes
Wohin würdest du morgen fliegen?|Ans Nordmeer|In den Dschungel|Auf eine Insel|In die Wüste
Welches Wetter rettet deinen Urlaub?|Pralle Sonne|Angenehm mild|Schnee|Ein ordentliches Gewitter`) },
  { id: 'typ', name: 'Dein Typ', items: L(`
Wie reagierst du auf Überraschungspartys?|Ich freue mich riesig|Ich tue überrascht|Am liebsten weglaufen|Ich habe es längst geahnt
Wie entscheidest du dich im Laden?|Sofort|Nach langem Vergleichen|Ich frage jemanden|Ich gehe ohne etwas
Was passiert, wenn du dich ärgerst?|Ich sage es direkt|Ich schweige lange|Ich putze wild|Ich erzähle es allen anderen
Welche Rolle hast du in der Gruppe?|Organisator|Witzbold|Zuhörer|Der, der zu spät kommt
Wie gibst du Geschenke?|Lange vorher besorgt|Selbstgemacht|Am selben Tag gekauft|Gutschein, mit Liebe
Jemand braucht Hilfe beim Umzug. Du ...|trägst die schweren Kisten|packst und sortierst|bringst Verpflegung|hast leider Rückenwetter
Wie gehst du mit Komplimenten um?|Danke und lächeln|Sofort abwehren|Eins zurückgeben|Rot werden
Was ist dein Argument in Diskussionen?|Fakten|Lautstärke|Ein guter Vergleich|Ich lenke ab
Wie gehst du mit Spinnen um?|Glas und Zettel|Jemanden rufen|Gelassen wohnen lassen|Umziehen
Was tust du bei einem Versprecher vor allen?|Laut mitlachen|So tun, als war nichts|Alles noch mal erklären|Im Boden versinken
Wie oft änderst du deine Pläne?|Nie|Wenn es sein muss|Ständig|Ich habe keine
Woran scheiterst du am häufigsten?|Pünktlichkeit|Ordnung|Nein sagen|Früh ins Bett gehen
Was ist deine geheime Superkraft?|Parkplätze finden|Gute Laune machen|Alles reparieren|Überall einschlafen
Wie feierst du deinen Geburtstag?|Große Runde|Kleines Essen|Ausflug|Am liebsten gar nicht
Wie verabschiedest du dich?|Kurz winken|Lange Runde mit Umarmungen|Still verschwinden|Zehnmal, und gehe dann doch nicht
Du sollst spontan eine Rede halten. Und?|Los geht's|Kurz und knapp|Ich erzähle eine Anekdote|Ich schiebe jemanden vor
Wie triffst du große Entscheidungen?|Liste mit Für und Wider|Bauchgefühl|Alle um Rat fragen|Abwarten, bis es sich erledigt`) },
  { id: 'waswaere', name: 'Was wäre wenn', items: L(`
Du gewinnst 10.000 Euro. Was zuerst?|Sparen|Große Reise|Alle einladen|Etwas Unnötiges kaufen
Welche Superkraft wählst du?|Fliegen|Unsichtbar sein|Gedanken lesen|Die Zeit anhalten
Du strandest auf einer Insel. Was nimmst du mit?|Ein Messer|Ein gutes Buch|Eine Hängematte|Einen Freund
In welcher Zeit würdest du Urlaub machen?|Ritterzeit|Die wilden Zwanziger|In hundert Jahren|Bei den Dinosauriern
Du bekommst ein Haustier geschenkt. Welches?|Hund|Katze|Kleines Huhn|Ein Faultier
Welchen Beruf hättest du für eine Woche?|Lokführer|Koch|Detektiv|Tierpfleger
Die Zombies kommen. Wer bist du?|Der Anführer|Der Versteckexperte|Der Versorger|Das erste Opfer
Du darfst eine Sache sofort perfekt können. Welche?|Ein Instrument|Eine Sprache|Kochen|Handwerken
Wo würdest du wohnen, wenn alles ginge?|Hausboot|Baumhaus|Dachwohnung in der Stadt|Hof auf dem Land
Du wirst berühmt. Womit?|Gesang|Erfindung|Sport|Ein peinliches Video
Ein Tag ohne Handy. Und?|Endlich Ruhe|Ich langweile mich zu Tode|Ich borge mir eins|Ich merke es erst abends
Du darfst ein Schulfach einführen. Welches?|Nickerchen|Kochen|Steuern verstehen|Streiten ohne Lärm
Du darfst mit jemandem tauschen. Mit wem?|Dem Nachbarshund|Einem Zirkusartisten|Einer Bibliothekarin|Mit niemandem
Ein Geist zieht bei dir ein. Was tust du?|Regeln aushandeln|Ausziehen|Ihn zum Putzen einteilen|Mich mit ihm anfreunden`) },
  { id: 'kindheit', name: 'Damals', items: L(`
Was warst du in der Schule?|Streber aus Versehen|Klassenclown|Stiller Beobachter|Dauerredner
Womit hast du als Kind am liebsten gespielt?|Bausteine|Stofftiere|Draußen mit allem|Bildschirm
Was war dein größter Wunsch damals?|Ein Haustier|Ein eigenes Zimmer|Nie mehr ins Bett müssen|Ein Schloss
Wie hast du Zeugnisse nach Hause gebracht?|Stolz vorgezeigt|Beiläufig hingelegt|Lange versteckt|Verhandelt
Was hast du beim Verstecken gemacht?|Genial versteckt|Hinter dem Vorhang gestanden|Eingeschlafen|Laut gekichert
Welches Essen mochtest du als Kind nicht?|Spinat|Fisch|Rosenkohl|Ich habe alles gegessen
Wie war dein Kinderzimmer?|Aufgeräumt|Ein Schlachtfeld|Voller Poster|Voller Sammlungen
Was wolltest du werden?|Etwas mit Tieren|Astronaut|Feuerwehr|Keine Ahnung, bis heute
Wovor hast du dich als Kind gedrückt?|Zimmer aufräumen|Zähne putzen|Hausaufgaben|Früh ins Bett
Wie warst du auf Klassenfahrt?|Heimweh ab Tag eins|Nachts am längsten wach|Organisator der Streiche|Immer beim Essen`) },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: L(`
Was ist dein Lieblingsteil an Weihnachten?|Essen|Geschenke|Freie Tage|Die Deko
Wann besorgst du Geschenke?|Schon im Herbst|Anfang Dezember|Am 23.|Ich lasse besorgen
Welches Gebäck greifst du zuerst?|Vanillekipferl|Lebkuchen|Zimtsterne|Spekulatius
Wie packst du Geschenke ein?|Wie im Laden|Mit viel Klebeband|In Zeitung|Gar nicht`) },
  { id: 'silvester', name: 'Silvester', saison: 'silvester', items: L(`
Wie verbringst du Silvester am liebsten?|Große Feier|Raclette im kleinen Kreis|Sofa und Film|Schlafen
Wie stehst du zu Vorsätzen?|Ich plane ernsthaft|Einen für die ersten Tage|Keine, nie|Die von letztem Jahr
Was machst du Punkt Mitternacht?|Umarmen|Nach draußen rennen|Fotos machen|Aufwachen
Dein Zustand am ersten Januar?|Frisch spazieren|Reste essen|Im Schlafanzug bleiben|Aufräumen`) },
];
