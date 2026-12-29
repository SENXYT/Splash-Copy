import type { Paket } from '../../core/types';
/** Eine Vorgabe: n Stück von t, z. B. "3 Tiere mit S". */
export interface Vorgabe { t: string; n: number; d: 1 | 2 | 3 }
/** "n|Vorgabe|d", ein Eintrag pro Zeile */
const L = (s: string): Vorgabe[] => s.trim().split('\n').map(z => { const [n, t, d] = z.split('|').map(x => x.trim()); return { t, n: Number(n), d: Number(d || 2) as 1 | 2 | 3 }; });
export const pakete: Paket<Vorgabe>[] = [
  { id: 'anfang', name: 'Anfangsbuchstabe', items: L(`
3|Tiere mit S|1
3|Tiere mit K|1
3|Tiere mit B|1
3|Tiere mit H|1
3|Tiere mit M|1
3|Tiere mit E|2
3|Tiere mit G|1
3|Vornamen mit A|1
3|Vornamen mit L|1
3|Vornamen mit M|1
3|Berufe mit M|2
3|Berufe mit B|2
3|Berufe mit K|2
3|Lebensmittel mit P|1
3|Lebensmittel mit K|1
3|Lebensmittel mit S|1
3|Städte mit B|1
3|Städte mit M|1
3|Städte mit H|2
3|Länder mit S|2
3|Pflanzen mit R|3
3|Kleidungsstücke mit S|1
4|Dinge im Haus mit T|2
4|Verben mit W|1
4|Adjektive mit F|2
3|Obst oder Gemüse mit A|2
3|Sportarten mit S|2
3|Dinge aus Metall mit S|3
3|Körperteile mit H|2
3|Fahrzeuge mit F|2`) },
  { id: 'endung', name: 'Endungen', items: L(`
4|Wörter, die auf -ung enden|1
4|Wörter, die auf -chen enden|1
4|Wörter, die auf -er enden|1
3|Wörter, die auf -heit enden|2
3|Wörter, die auf -keit enden|2
3|Wörter, die auf -schaft enden|2
3|Wörter, die auf -lich enden|1
3|Wörter, die auf -ig enden|1
3|Wörter, die auf -bar enden|2
3|Wörter, die auf -nis enden|3
3|Wörter, die auf -tum enden|3
3|Wörter, die auf -ling enden|3
4|Wörter, die auf -el enden|1
3|Wörter, die auf -ei enden|2
3|Wörter, die auf -ie enden|2
3|Wörter, die auf -ion enden|2
3|Wörter, die auf -ment enden|3
3|Wörter, die auf -haus enden|2
3|Wörter, die auf -zeug enden|2
3|Wörter, die auf -baum enden|1
3|Wörter, die auf -ball enden|1
3|Wörter, die auf -tag enden|1
3|Wörter, die auf -raum enden|2`) },
  { id: 'orte', name: 'Wo man sowas findet', items: L(`
5|Dinge im Kühlschrank|1
5|Dinge im Badezimmer|1
5|Dinge in der Küche|1
4|Dinge in einer Schultasche|1
5|Dinge im Kleiderschrank|1
4|Dinge in der Garage|2
4|Dinge auf dem Dachboden|2
5|Dinge im Supermarkt|1
4|Dinge im Büro|1
4|Dinge in einer Handtasche|2
4|Dinge am Strand|1
4|Dinge im Wald|1
4|Dinge auf einem Bauernhof|1
4|Dinge im Krankenhaus|2
4|Dinge auf einem Jahrmarkt|2
3|Dinge im Kofferraum|2
3|Dinge unter einem Bett|2
4|Dinge auf einer Baustelle|2
4|Dinge in einer Werkstatt|3
3|Dinge in einem Zelt|2
3|Dinge in einer Bibliothek|2
3|Dinge auf einem Schiff|3`) },
  { id: 'eigenschaft', name: 'Eigenschaften', items: L(`
4|Dinge, die rund sind|1
4|Dinge, die rot sind|1
4|Dinge, die weich sind|1
4|Dinge, die kalt sind|1
4|Dinge, die heiß werden|1
4|Dinge, die fliegen|1
4|Dinge, die schwimmen|2
3|Dinge, die Räder haben|1
3|Dinge, die leuchten|1
3|Dinge, die man aufdrehen kann|3
3|Dinge, die schneiden|2
3|Dinge aus Glas|2
4|Dinge aus Holz|1
4|Dinge aus Papier|1
3|Dinge, die nach ein paar Tagen schlecht werden|2
3|Dinge, die quietschen|2
3|Dinge, die man zusammenklappen kann|3
3|Dinge, die Löcher haben|2
4|Dinge, die kleiner sind als ein Daumen|3
3|Dinge, die schwerer sind als du|2
3|Dinge, die man schütteln kann|3
4|Tiere mit vier Beinen und einem Schwanz|1`) },
  { id: 'wortbau', name: 'Wortbau', items: L(`
3|Wörter, die mit Haus anfangen|1
3|Wörter, die mit Sonne anfangen|1
3|Wörter, die mit Hand anfangen|1
3|Wörter, die mit Fuß anfangen|1
3|Wörter, die mit Wasser anfangen|1
3|Wörter, die mit Feuer anfangen|1
3|Wörter, die mit Schlaf anfangen|2
3|Wörter, die mit Ober oder Unter anfangen|2
3|Wörter mit Doppel-t|2
3|Wörter mit Doppel-m|2
3|Wörter mit Doppel-l|1
3|Wörter mit ö|2
3|Wörter mit ü|2
3|Wörter mit ch in der Mitte|2
3|Wörter mit genau drei Buchstaben|1
3|Wörter mit zwölf oder mehr Buchstaben|3
3|Wörter, die mit Ver anfangen|1
3|Wörter, die sich auf Haus reimen|2
3|Wörter, die sich auf Hose reimen|3
3|Wörter, die sich auf Baum reimen|2
3|Wörter mit zwei gleichen Vokalen hintereinander|3
3|Tiernamen mit einer Silbe|2`) },
  { id: 'leben', name: 'Aus dem Leben', items: L(`
3|Ausreden, warum die Hausaufgaben fehlen|2
4|Dinge, die man morgens tut|1
4|Dinge, die man vor dem Urlaub erledigt|2
3|Komplimente|1
4|Sachen, die man auf einer Feier sagt|2
3|Dinge, die man Haustieren zuruft|2
3|Gründe, früh ins Bett zu gehen|2
4|Berufe, bei denen man draußen arbeitet|2
4|Hobbys, für die man nichts kaufen muss|3
4|Sportarten mit Ball|1
3|Sportarten ohne Ball|1
3|Instrumente mit Saiten|2
3|Instrumente, in die man bläst|2
4|Farben, die keine Grundfarben sind|2
3|Gefühle, die mit Freude zu tun haben|3
4|Dinge, die man beim Zahnarzt sieht oder hört|3
3|Dinge, die Lehrkräfte sagen|2
3|Regeln, die in fast jeder Familie gelten|3
4|Arten, sich zu begrüßen|2`) },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: L(`
3|Dinge, die nach Weihnachten duften|1
4|Geschenke, die in einen Schuh passen|2
3|Wörter, die mit Schnee anfangen|1
3|Wörter, die mit Weihnachts anfangen|1
4|Dinge am Weihnachtsbaum|1
3|Dinge, die man nur im Winter braucht|2
3|Gerichte zum Festessen|2
3|Weihnachtsplätzchen|2`) },
  { id: 'sommer', name: 'Sommer', saison: 'sommer', items: L(`
4|Dinge in der Badetasche|1
3|Eissorten mit S oder E|2
4|Dinge für den Grillabend|1
3|Spiele im Wasser|2
3|Insekten im Sommer|2
3|Wörter, die mit Sommer anfangen|2
4|Urlaubsziele am Meer|2
3|Dinge, die in der Sonne schmelzen|1`) },
  { id: 'ostern', name: 'Ostern', saison: 'ostern', items: L(`
3|Dinge im Osternest|1
3|Tierkinder im Frühling|2
3|Blumen im Frühling|2
3|Verstecke für Ostereier|1
3|Wörter, die mit Oster anfangen|1
3|Dinge, die man mit Eiern machen kann|2`) },
];
