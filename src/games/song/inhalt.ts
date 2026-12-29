import type { Paket } from '../../core/types';
/** Ein Thema, zu dem zwei Seiten je einen Song nennen. Keine Titel, Texte oder Künstler. */
export interface Thema { t: string; d: 1 | 2 | 3 }
/** "Thema|d", ein Eintrag pro Zeile */
const L = (s: string): Thema[] => s.trim().split('\n').map(z => { const [t, d] = z.split('|').map(x => x.trim()); return { t, d: Number(d || 1) as 1 | 2 | 3 }; });
export const pakete: Paket<Thema>[] = [
  { id: 'party', name: 'Party', items: L(`
Ein Song, bei dem jeder mitsingt
Der Song, der jede leere Tanzfläche rettet
Ein Lied, zu dem sogar die Nachbarn mitwippen
Der beste Song für eine Polonaise durch die Küche
Ein Song, bei dem alle die Arme hochreißen
Das Lied, das um Mitternacht laufen muss
Ein Song für die letzte Runde vor dem Heimweg
Der Song, bei dem Stillsitzen verboten ist
Ein Lied, zu dem man auf dem Stuhl tanzt|2
Der Song, den der DJ sich nicht wegzulassen traut|2
Ein Song, bei dem der Refrain lauter ist als das Gespräch
Die Hymne für eine Party im Treppenhaus|2
Ein Lied, das man im Chor viel zu hoch singt|2
Der Song, bei dem plötzlich alle eine Choreografie kennen|2
Ein Song, der eine Geburtstagsfeier sofort in Gang bringt
Das Lied für den großen Auftritt durch die Wohnzimmertür|2
Ein Song, zu dem Luftgitarre Pflicht ist
Der Song, bei dem auch Tanzmuffel schwach werden
Ein Lied, das eine Grillparty komplett übernimmt|2
Der beste Song, um die Gäste freundlich zum Gehen zu bewegen|3
`) },
  { id: 'film', name: 'Kopfkino', items: L(`
Der beste Song für eine Verfolgungsjagd mit Einkaufswagen
Die Musik, wenn du in Zeitlupe aus dem Supermarkt gehst
Ein Song für den Abspann deines Lebens|2
Das Lied, zu dem ein Held seinen Toaster repariert|2
Ein Song für den Moment vor dem großen Duell
Die Titelmusik für eine Serie über deine Wohnung|2
Ein Lied für eine Liebesszene im Baumarkt|2
Der Soundtrack zum Einbruch in den eigenen Kühlschrank
Ein Song, wenn die Bösewichtin den Raum betritt|2
Die Trainingsmusik vor dem Kampf gegen den Wäscheberg
Ein Lied für die Rückblende in die Grundschulzeit|2
Der Song zum Sonnenuntergang, in den man reitet, nur auf dem Roller
Musik für eine dramatische Abschiedsszene am Fahrradständer|2
Ein Song, bei dem die Kamera langsam auf dich zufährt
Das Lied, wenn der Plan endlich aufgeht
Ein Song für die Szene, in der alles schiefläuft
Die Musik zu einem Raumschiffstart aus dem Vorgarten|2
Ein Lied für den geheimen Agenten in Hausschuhen
Der Song, mit dem die Außenseiter gewinnen
Ein Song, zu dem man im Regen stehen bleibt, obwohl man einen Schirm hat|3
`) },
  { id: 'alltag', name: 'Alltag', items: L(`
Der Song, der dich aus dem Bett kriegt
Ein Lied zum Putzen mit vollem Körpereinsatz
Die beste Musik für eine zähe Warteschlange
Ein Song für die Fahrt in den Feierabend
Das Lied, das unter der Dusche am besten klingt
Ein Song für den Montagmorgen ohne Kaffee
Musik zum Geschirrspülen, die aus Arbeit ein Konzert macht
Ein Lied, das beim Kochen den Takt vorgibt
Der Song für den Sprint zum Bus
Ein Lied gegen schlechte Laune im Stau
Der passende Song, wenn das Paket endlich kommt
Ein Song für die Suche nach dem zweiten Socken|2
Das Lied für den ersten freien Tag
Ein Song, der beim Hausaufgabenberg durchhalten hilft
Musik, die beim Aufräumen jede Ausrede vertreibt
Ein Lied für den Moment, wenn das Internet wieder geht|2
Der Song für den Spaziergang mit dem eigensinnigsten Hund der Welt|2
Ein Song für eine Fahrt mit offenem Fenster
Das Lied, bei dem man noch kurz im Auto sitzen bleibt
Ein Song, um eine schlechte Note zu verdauen|2
`) },
  { id: 'gefuehl', name: 'Große Gefühle', items: L(`
Ein Song, bei dem man heimlich eine Träne wegdrückt
Das Lied, das sofort nach Sommerferien klingt
Ein Song, der Mut macht, wenn gar nichts klappt
Das Lied, das dich an lange Autofahrten erinnert
Ein Song für Fernweh
Ein Song, der nach Heimkommen klingt
Das Lied für beste Freunde, die sich lange nicht gesehen haben
Ein Song, bei dem man aus dem Fenster schaut und tut, als wäre es ein Film|2
Der Song, der dir nie zum Hals raushängt
Ein Lied, das Gänsehaut macht, schon bei den ersten Tönen|2
Ein Song für den ganz großen Triumph
Das Lied, das man seinem jüngeren Ich vorspielen würde|3
Ein Song, der zum Verzeihen einlädt|3
Ein Lied für die Stunde, in der alle still werden|2
Ein Song, der nach Neuanfang klingt|2
Das Lied, das gute Laune ansteckend macht
Ein Song gegen Liebeskummer
Der Song, den du zum Einschlafen hören würdest
Ein Lied voller Nostalgie
Ein Song, der sich anfühlt wie eine Umarmung|2
`) },
  { id: 'peinlich', name: 'Heimliche Lieblinge', items: L(`
Ein Song, den du heimlich liebst und öffentlich abstreitest
Das Kinderlied, das Erwachsene nicht mehr loswerden
Der schlimmste Ohrwurm, den man jemandem antun kann
Ein Song, dessen Text alle falsch singen|2
Das Lied mit dem albernsten Refrain
Ein Song, bei dem die Eltern plötzlich tanzen und es unangenehm wird
Der beste Song, um jemanden beim Aufwachen zu nerven
Ein Lied, das viel zu lang ist und trotzdem gut|3
Ein Song mit einem Teil, bei dem jeder die falschen Geräusche macht|2
Das Lied, das seit Jahren jeder kennt und niemand gewählt hat
Ein Song, der in einem Aufzug völlig übertrieben wäre|2
Der Song, den man beim Zähneputzen laut mitgurgelt
Ein Lied, bei dem man sich beim Mitsingen die Stimme ruiniert
Ein Song mit dem unnötigsten Gitarrensolo|3
Das beste Lied mit einem Tier im Mittelpunkt
Ein Song, der nach 2000er Jugendzimmer klingt|2
Das Lied, das beim Schulausflug im Bus lief
Ein Song, bei dem man so tut, als könne man Spanisch|2
`) },
  { id: 'absurd', name: 'Völlig absurd', items: L(`
Die Hymne für ein Land, das nur aus Katzen besteht|2
Ein Song für eine Hochzeit zwischen zwei Gartenzwergen|2
Das Lied, mit dem man ein Ufo begrüßt
Ein Song für den Einzug eines Kaktus ins neue Zimmer|2
Die Musik für ein Wettrennen auf Bürostühlen
Ein Lied, das eine Ente beim Watscheln unterstützt|2
Der Song für die Krönung des Toastbrots|3
Ein Lied für die Eröffnung eines Museums für verlorene Deckel|3
Der Song, mit dem man Zombies ablenkt
Ein Song für den Sieg über den Drucker
Die Werbemusik für unsichtbare Schuhe|3
Ein Lied für eine Kissenschlacht von epischem Ausmaß
Der Song, den ein Roboter beim Frühstück singt|2
Ein Song für die Beerdigung eines Lieblingsstifts|2
Die Einlaufmusik für dein Meerschweinchen beim Boxkampf|2
Ein Lied für die erste Fahrstunde eines Drachen|3
Der Song, der beim Untergang der Sandburg läuft
Ein Song für eine Wahlkampagne für mehr Nachtisch|3
`) },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: L(`
Ein Weihnachtslied, das ab dem ersten Advent nervt
Der Song zum Plätzchenbacken mit Mehlschlacht
Ein Lied für das Geschenkeauspacken in Rekordzeit
Die Musik für den Kampf mit der verknoteten Lichterkette
Ein Winterlied, das gar kein Weihnachtslied sein will|2
Der Song für den Heimweg im ersten Schnee
Ein Lied, bei dem die ganze Familie schief mitsingt
Der Song, der den Tannenbaum beim Aufstellen anfeuert
`) },
  { id: 'silvester', name: 'Silvester', saison: 'silvester', items: L(`
Der erste Song im neuen Jahr
Das letzte Lied im alten Jahr
Ein Song für die guten Vorsätze, die bis Dienstag halten|2
Die Musik zum Countdown
Ein Lied für das größte Konfettichaos
Der Song, der das vergangene Jahr zusammenfasst|2
Ein Song für die Frage, wer noch wach ist
Das Lied zum Feuerwerk hinter Nachbars Schornstein|2
`) },
  { id: 'sommer', name: 'Sommer', saison: 'sommer', items: L(`
Der Song des Sommers, den du durchsetzen würdest
Ein Lied für die Arschbombe vom Beckenrand
Die Musik für die Eisschlange vor der Bude
Ein Song für die Nacht im Zelt
Das Lied für die Heimfahrt vom Badesee
Ein Song, der nach Sonnencreme klingt|2
Der Song für eine Wasserbombenschlacht
Ein Lied, das bei 35 Grad noch zum Tanzen reicht|2
`) },
];
