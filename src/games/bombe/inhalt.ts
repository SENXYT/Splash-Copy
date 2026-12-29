import type { Paket } from '../../core/types';
/** Eine Kategorie zum Aufzählen. Jede gibt mindestens 20 Antworten her. */
export interface Kat { k: string; d: 1 | 2 | 3 }
/** "Kategorie|d", ein Eintrag pro Zeile */
const L = (s: string): Kat[] => s.trim().split('\n').map(z => { const [k, d] = z.split('|').map(x => x.trim()); return { k, d: Number(d || 2) as 1 | 2 | 3 }; });
export const pakete: Paket<Kat>[] = [
  { id: 'zuhause', name: 'Zuhause', items: L(`
Dinge, die man nie wiederfindet|2
Dinge in einer Küchenschublade|1
Dinge im Badezimmer|1
Dinge, die einen Stecker haben|1
Dinge, die unter dem Sofa landen|2
Dinge im Kleiderschrank|1
Möbelstücke|1
Dinge, die man im Keller lagert|2
Dinge, die kaputtgehen, wenn man sie fallen lässt|1
Sachen, die man beim Putzen braucht|1
Dinge auf einem Schreibtisch|1
Dinge, die Krach machen|1
Sachen, die man beim Umzug verflucht|2
Dinge mit Knöpfen|2
Dinge, die man aufladen muss|2
Dinge, die in eine Werkzeugkiste gehören|2
Dinge, die man verleiht und nie zurückbekommt|3
Dinge mit einem Deckel|2
Dinge auf dem Balkon oder im Garten|1
Dinge, die nach ein paar Jahren vergilben|3
Dinge, die man nachts neben dem Bett hat|2`) },
  { id: 'essen', name: 'Essen und Trinken', items: L(`
Obstsorten|1
Gemüsesorten|1
Dinge, die man auf eine Pizza legt|1
Eissorten|1
Dinge, die man aufs Brot schmiert oder legt|1
Süßigkeiten|1
Gerichte mit Kartoffeln|2
Gewürze und Kräuter|2
Dinge, die man beim Bäcker kauft|1
Getränke ohne Alkohol|1
Nudelgerichte und Nudelsorten|2
Dinge, die knuspern|2
Frühstückssachen|1
Dinge, die sauer schmecken|2
Kuchen und Torten|1
Zutaten für eine Suppe|1
Essen, das man mit den Fingern isst|2
Nüsse, Kerne und Samen|3
Dinge in der Mensa oder Kantine|3
Essen aus anderen Ländern|2
Rote Lebensmittel|2`) },
  { id: 'natur', name: 'Tiere und Natur', items: L(`
Tiere auf dem Bauernhof|1
Tiere im Zoo|1
Tiere, die fliegen können|1
Tiere im Meer|1
Tiere mit Fell|1
Vogelarten|2
Insekten und Krabbeltiere|2
Tiere im Wald|1
Haustiere und ihre Rassen|2
Tiere, die kleiner sind als eine Hand|2
Blumen|2
Bäume|2
Dinge, die man im Wald findet|1
Dinge am Strand|1
Wetter und alles, was vom Himmel kommt|2
Grüne Dinge|1
Tiere mit Streifen oder Punkten|3
Gefährliche Tiere|1
Dinge in den Bergen|2
Tiere, die Winterschlaf halten oder träge wirken|3
Pflanzen, die man essen kann|3`) },
  { id: 'unterwegs', name: 'Orte und Unterwegs', items: L(`
Länder in Europa|2
Städte in Deutschland|1
Länder außerhalb Europas|2
Hauptstädte|3
Flüsse und Seen|3
Fahrzeuge|1
Dinge im Koffer|1
Dinge am Bahnhof|1
Dinge, die man an der Straße sieht|1
Orte, an denen man warten muss|2
Dinge in einem Supermarkt|1
Dinge auf einem Campingplatz|2
Orte, an denen es leise sein soll|3
Geschäfte, aber nur die Art, keine Namen|2
Dinge auf einem Spielplatz|1
Gebäude in einer Stadt|1
Teile eines Autos|1
Dinge am Flughafen|2
Teile eines Fahrrads|2
Reiseziele, an denen es warm ist|2
Dinge in einer Arztpraxis|2`) },
  { id: 'menschen', name: 'Leute und Leben', items: L(`
Berufe|1
Berufe mit Uniform oder Arbeitskleidung|2
Vornamen mit zwei Silben|1
Hobbys|1
Sportarten|1
Dinge, die man in der Schule braucht|1
Schulfächer und Kurse|2
Kleidungsstücke|1
Kopfbedeckungen und Schuhe|2
Körperteile|1
Gefühle und Launen|2
Ausreden fürs Zuspätkommen|2
Dinge, die man an einem Sonntag tut|1
Dinge, die Eltern ständig sagen|2
Tätigkeiten im Haushalt|1
Gründe, warum man gute Laune hat|2
Dinge, die man auf einer Party sieht|1
Instrumente|2
Tänze und Musikrichtungen|3
Dinge, die man beim ersten Treffen fragt|3
Charaktereigenschaften|2`) },
  { id: 'schraeg', name: 'Schräg', items: L(`
Dinge, die rund sind|1
Dinge, die weich sind|1
Dinge, die man aufblasen kann|2
Dinge, die man falten kann|2
Dinge mit Löchern|2
Dinge, die kleben|2
Dinge, die man nur einmal benutzt|2
Dinge, die man nicht im Fahrstuhl tun sollte|3
Dinge, die länger sind als ein Auto|3
Dinge, die man im Dunkeln schwer findet|3
Gelbe Dinge|1
Dinge, die stinken|1
Dinge mit Zahlen drauf|2
Dinge, die man werfen kann|1
Dinge, die man in eine Hosentasche steckt|2
Wörter, die mit „Haus“ anfangen|2
Zusammengesetzte Wörter mit „Hand“|2
Dinge, die ein Zauberer oder Clown dabeihat|3
Dinge, die im Film immer passieren|3
Spiele, die man ohne Bildschirm spielt|2
Dinge, die man bei Stromausfall vermisst|2`) },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: L(`
Dinge, die am Weihnachtsbaum hängen oder darunter liegen|1
Dinge auf dem Weihnachtsmarkt|1
Weihnachtsgebäck und Festessen|2
Geschenke, die niemand braucht|2
Wörter, die mit „Schnee“ anfangen|2
Dinge, die man mit dem Advent verbindet|1
Winterkleidung und alles, was wärmt|1
Wörter, die mit „Weihnachts“ anfangen|1`) },
  { id: 'sommer', name: 'Sommer', saison: 'sommer', items: L(`
Dinge im Freibad|1
Dinge, die auf den Grill kommen|1
Dinge, die man zum Picknick mitnimmt|1
Spiele für draußen|2
Dinge, die in der Hitze schmelzen oder verderben|2
Urlaubssouvenirs|2
Dinge, die man im Sommer anzieht|1
Dinge, die summen, stechen oder nerven|2`) },
  { id: 'halloween', name: 'Halloween', saison: 'halloween', items: L(`
Verkleidungen zum Gruseln|1
Dinge, vor denen man sich fürchtet|1
Dinge in einem Spukhaus|2
Monster und Fabelwesen|2
Dinge, die in der Nacht Geräusche machen|2
Orte, an denen es gruselig ist|2
Orange Dinge|2
Dinge, die man aus einem Kürbis oder Herbstlaub machen kann und was sonst zum Herbst gehört|3`) },
];
