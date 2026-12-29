import type { Paket } from '../../core/types';
/** Zwei Möglichkeiten, jeweils Ergänzung zu „Würdest du eher …“. d: 1 leicht zu entscheiden, 3 fies */
export interface Paar { a: string; b: string; d: 1 | 2 | 3 }
/** "A|B|d", ein Paar pro Zeile */
const L = (s: string): Paar[] => s.trim().split('\n').map(z => { const [a, b, d] = z.split('|').map(x => x.trim()); return { a, b, d: Number(d || 2) as 1 | 2 | 3 }; });
export const pakete: Paket<Paar>[] = [
  { id: 'alltag', name: 'Alltag', items: L(`
jeden Morgen eiskalt duschen|jeden Abend eine Stunde früher ins Bett müssen|2
nie wieder einen Parkplatz suchen|nie wieder in einer Schlange stehen|2
immer eine Socke nass haben|immer ein Steinchen im Schuh haben|3
alle Türen nur rückwärts durchqueren|jede Treppe seitwärts hochgehen|2
dein Handy nur mit den Ellbogen bedienen|deine Schuhe nur einhändig binden|2
nie wieder einen Wecker brauchen|nie wieder Wäsche zusammenlegen müssen|2
jede Woche alle Fenster putzen|jeden Tag das Bad schrubben|2
beim Aufstehen immer das Kissen mitnehmen müssen|immer mit Bademantel ans Telefon gehen müssen|1
nur noch mit dem Fahrrad fahren|nur noch zu Fuß gehen|1
immer zehn Minuten zu früh sein|immer zehn Minuten zu spät sein|2
ein Zimmer ohne Fenster haben|ein Zimmer ohne Tür haben|2
alle deine Passwörter singen müssen|jeden Einkaufszettel reimen müssen|2
nie wieder Schlüssel verlieren|nie wieder ein Ladekabel suchen|1
jedes Geschirr sofort abspülen müssen|einmal im Monat einen Berg Geschirr abspülen|2
eine Woche ohne Stuhl leben|eine Woche ohne Tisch leben|1
immer eine Nummer zu große Schuhe tragen|immer eine Nummer zu kleine Pullover tragen|2
deine Haare jeden Tag von anderen frisieren lassen|jeden Tag dasselbe Outfit tragen|2
beim Gehen immer leise quietschen|beim Sitzen immer leise knarzen|3
alles nur noch mit Stäbchen essen|alles nur noch mit einem Teelöffel essen|2
nie wieder frieren|nie wieder schwitzen|1
jeden Abend dein Zimmer komplett aufräumen|nie wieder wissen, wo etwas liegt|3`) },
  { id: 'essen', name: 'Essen', items: L(`
nur noch lauwarme Suppe essen|nur noch geschmolzenes Eis essen|3
Pizza nie wieder warm essen|Pommes nie wieder salzen|2
auf Käse verzichten|auf Schokolade verzichten|3
jedes Essen mit Zimt würzen|jedes Essen mit Senf würzen|2
ein Jahr lang jeden Mittag Nudeln essen|ein Jahr lang jeden Mittag Kartoffeln essen|1
Brötchen mit Gummibärchen belegen|Waffeln mit Gewürzgurken belegen|2
alles eine Spur zu scharf essen|alles völlig ungewürzt essen|3
nur noch Obst naschen|nur noch Nüsse knabbern|1
beim Kochen nie probieren dürfen|beim Backen nie abwiegen dürfen|2
Rosenkohl lieben lernen|Lakritz lieben lernen|2
eine Woche lang nur Frühstück essen|eine Woche lang nur Abendbrot essen|1
dein Lieblingsgericht nie wieder essen|jeden Tag nur dein Lieblingsgericht essen|3
Ketchup im Müsli haben|Kakao auf den Nudeln haben|3
mit verbundenen Augen kochen|mit Fäustlingen kochen|2
immer das erste Stück Kuchen bekommen|immer das größte Stück, aber erst zuletzt|2
nie wieder Krümel im Bett haben|nie wieder Flecken auf dem Shirt haben|1
nur noch kalte Getränke trinken|nur noch heiße Getränke trinken|1
Essen, das gut riecht und fad schmeckt|Essen, das seltsam riecht und köstlich ist|3
jeden Bissen dreißigmal kauen|jede Mahlzeit in drei Minuten schaffen|2
ein Restaurant ohne Stühle besuchen|ein Restaurant ohne Besteck besuchen|1
Kochbuchautor werden, ohne kochen zu können|toll kochen, aber es darf nie jemand wissen|2`) },
  { id: 'superkraefte', name: 'Superkräfte', items: L(`
fliegen können, aber nur in Schrittgeschwindigkeit|teleportieren können, aber immer ohne Schuhe landen|2
Gedanken lesen, aber nur von Tieren|mit Pflanzen reden, die ständig jammern|2
unsichtbar sein, solange du die Luft anhältst|durch Wände gehen, aber dabei niesen müssen|2
die Zeit zehn Sekunden zurückdrehen können|zehn Sekunden in die Zukunft sehen können|3
alle Sprachen der Welt sprechen|jedes Instrument spielen|3
nie müde werden|nie Muskelkater bekommen|2
riesige Kräfte haben, aber nur dienstags|schnell wie ein Blitz sein, aber nur rückwärts|2
unter Wasser atmen können|ohne Jacke jede Kälte aushalten|1
jedes Lied nach einmal Hören singen|jedes Gesicht für immer wiedererkennen|2
auf Knopfdruck einschlafen|ohne Schlaf topfit sein|3
jedes Schloss öffnen können|jeden verlorenen Gegenstand orten können|3
Wetter machen, aber nur Nieselregen|Blumen wachsen lassen, wo immer du niest|1
dich auf Mausgröße schrumpfen|dich auf Hausgröße aufblasen|2
Lügen riechen können|immer glaubhaft schwindeln können|3
Geräte durch Anstarren reparieren|Staub durch Schnipsen verschwinden lassen|1
ein fotografisches Gedächtnis haben|jedes Buch in einer Minute lesen|2
Tiere herbeipfeifen, aber es kommen immer zu viele|Dinge schweben lassen, die leichter als ein Apfel sind|2
jeden Würfelwurf bestimmen|bei jedem Münzwurf recht haben|1
an Decken laufen|über Wasser hüpfen|1
die Lautstärke von Menschen leiser stellen|das Tempo von langweiligen Momenten vorspulen|3
dein Aussehen jeden Morgen neu wählen|deine Stimme beliebig verstellen|2`) },
  { id: 'peinlich', name: 'Peinlich', items: L(`
vor allen laut den falschen Namen rufen|allen begeistert auf den falschen Geburtstag gratulieren|2
mit Zahnpasta im Gesicht durch den Tag laufen|mit offenem Hosenstall eine Rede halten|3
bei jeder Begrüßung einen Knicks machen|bei jedem Abschied salutieren|2
nur noch flüstern können|nur noch rufen können|3
beim Lachen immer grunzen|beim Niesen immer jodeln|2
jede Nachricht mit „Hochachtungsvoll“ beenden|jeden Anruf mit einem Lied beginnen|2
deine Gedanken als Untertitel über dem Kopf tragen|jede Stimmung mit Hintergrundmusik verraten|3
in einer vollen Bahn lautstark mitsingen|mitten auf dem Marktplatz einen Tanz aufführen|3
deine alten Schulfotos als Plakat in der Stadt sehen|dein altes Tagebuch als Hörspiel hören|3
jemandem minutenlang zuwinken, der dich nicht meint|jemandem die Tür aufhalten, der noch hundert Meter weit weg ist|1
einen Schluckauf während der Prüfung haben|Magenknurren in völliger Stille haben|2
Clownsschuhe zur Hochzeit tragen|ein Hummerkostüm zum Vorstellungsgespräch tragen|2
jede Frage zuerst mit einer Gegenfrage beantworten|jeden Satz mit „sozusagen“ beenden|1
beim Stolpern immer „Tada“ rufen|nach jedem Fehler dich verbeugen|1
dein Gesicht nicht unter Kontrolle haben|deine Stimme nicht unter Kontrolle haben|2
im Kino das Popcorn in die Reihe davor kippen|im Museum den Alarm auslösen|2
von Fremden ständig für jemand Berühmtes gehalten werden|von Freunden ständig verwechselt werden|2
nur noch in Reimen schimpfen dürfen|nur noch in Opernstimme bestellen dürfen|2
eine Perücke tragen, die alle bemerken|einen Schnurrbart aus Filz tragen, den keiner anspricht|1
bei jedem Foto die Augen zu haben|auf jedem Foto verschwommen sein|1
als Einzige oder Einziger verkleidet erscheinen|als Einzige oder Einziger nicht verkleidet sein|2`) },
  { id: 'abenteuer', name: 'Abenteuer', items: L(`
eine Nacht allein im Museum verbringen|eine Nacht allein im Möbelhaus verbringen|1
einen Monat im Baumhaus wohnen|einen Monat auf einem Hausboot wohnen|1
den Meeresgrund erkunden|den Mond betreten|2
in der Steinzeit eine Woche überleben|in hundert Jahren eine Woche zurechtkommen|3
auf einem Kamel durch die Wüste reiten|mit Hunden durch den Schnee sausen|1
eine einsame Insel mit Buch, aber ohne Musik|eine einsame Insel mit Musik, aber ohne Buch|2
dich in einer Höhle abseilen|über eine wackelige Hängebrücke laufen|2
als Ritter gegen einen Drachen ziehen|als Pirat nach einem Schatz tauchen|1
allein den Weg ohne Karte finden|mit zehn Leuten und zehn Meinungen den Weg finden|3
im Dschungel schlafen|im Eisiglu schlafen|2
ein Jahr auf Weltreise ohne eigenes Bett|ein Jahr im Traumhaus ohne jede Reise|3
mit einem Heißluftballon fahren, der macht, was er will|mit einem U-Boot fahren, das nur ein Fenster hat|2
in einem alten Schloss Gespenster suchen|in einem verlassenen Freizeitpark eine Runde drehen|2
einen Vulkan von Weitem beobachten|einen Wal von Nahem sehen|2
eine Zeitreise in deine Kindheit machen|eine Zeitreise in dein hohes Alter machen|3
als Zirkusartist durchs Land ziehen|als Leuchtturmwärter am Meer leben|2
ein geheimes Zimmer im eigenen Haus entdecken|eine Schatzkarte im eigenen Keller finden|2
mit einer Nussschale über einen See paddeln|auf Stelzen durch eine Stadt laufen|1
bei einer Expedition das Kochen übernehmen|bei einer Expedition die Karte tragen|1
eine Woche ohne Uhr leben|eine Woche ohne Spiegel leben|2
der erste Mensch auf einem neuen Planeten sein|eine unbekannte Tierart entdecken|2`) },
  { id: 'leute', name: 'Leben und Leute', items: L(`
immer die Wahrheit sagen müssen|nie mehr eine ehrliche Antwort bekommen|3
einen sehr lauten besten Freund haben|einen sehr stillen Freund haben, der alles aufschreibt|2
berühmt für etwas Albernes sein|unbekannt, aber heimlich genial|2
jeden Tag jemand Neues kennenlernen|nur fünf Menschen kennen, die dafür perfekt sind|3
in einer großen Stadt ohne Garten wohnen|auf dem Land ohne Busverbindung wohnen|2
viel Freizeit und wenig Geld haben|viel Geld und wenig Freizeit haben|3
deinen Traumberuf mit schrecklichem Chef haben|einen öden Beruf mit großartigen Leuten haben|3
drei Geschwister haben|ein Geschwisterkind haben, das alles besser kann|2
immer das letzte Wort haben|immer den besten ersten Satz haben|1
alle Geburtstage deiner Freunde vergessen|dass alle deinen Geburtstag vergessen|3
in jeder Diskussion recht haben|bei jedem Spiel gewinnen|2
eine Stunde mit deinem Ich von früher reden|eine Stunde mit deinem Ich von später reden|3
in einer WG mit sieben Leuten wohnen|ganz allein in einer riesigen Villa wohnen|2
nur noch Briefe schreiben|nur noch persönlich vorbeikommen|2
von allen um Rat gefragt werden|von allen zum Feiern eingeladen werden|2
deine Träume jeden Morgen als Film sehen|nie wieder einen schlechten Traum haben|2
eine Katze mit Meinung haben|einen Hund mit Kalender haben|1
immer wissen, wer gerade an dich denkt|nie mehr grübeln müssen, was andere denken|3
ein Jahr lang keine Filme sehen|ein Jahr lang keine Musik hören|3
jedes Fest selbst planen|bei jedem Fest hinterher aufräumen|2
ewig Sommer haben|alle vier Jahreszeiten an einem Tag erleben|1`) },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: L(`
den ganzen Dezember ein Rentiergeweih tragen|den ganzen Dezember bei jedem Satz klingeln|1
nur noch Geschenke basteln|nur noch Gutscheine verschenken|2
den Baum allein schmücken|das Festessen allein kochen|2
jeden Abend dasselbe Weihnachtslied hören|nie wieder Plätzchen backen|3
als Engel im Krippenspiel schweben|als Esel im Krippenspiel stehen|1
weiße Weihnachten ohne Heizung|warme Weihnachten am Strand|2
dein Geschenk eine Woche zu früh sehen|dein Geschenk eine Woche zu spät bekommen|2
Lebkuchen zum Frühstück, Mittag und Abend|einen Monat lang gar kein Gebäck|2`) },
  { id: 'silvester', name: 'Silvester', saison: 'silvester', items: L(`
das neue Jahr auf einem Berggipfel begrüßen|das neue Jahr im warmen Schlafanzug begrüßen|1
einen guten Vorsatz sicher durchhalten|alle Vorsätze anderer erraten können|2
das letzte Jahr noch einmal erleben|das nächste Jahr schon im Voraus kennen|3
um Mitternacht eine Rede halten|um Mitternacht allein vortanzen|3
ein Jahr lang jeden Freitag Silvester feiern|zehn Jahre lang keinen Jahreswechsel feiern|2
beim Raclette immer das letzte Pfännchen bekommen|beim Fondue immer das Brot verlieren|1
mit Glitzerhut ins neue Jahr starten|mit Gummistiefeln ins neue Jahr starten|1
die beste Feier organisieren und dabei nichts genießen|eine lahme Feier völlig entspannt erleben|2`) },
];
