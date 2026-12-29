import type { Paket } from '../../core/types';
/** Eine Aufgabe für eine Person, Zeit in Sekunden, Schwierigkeit 1-3 */
export interface Aufgabe { a: string; s: number; d: 1 | 2 | 3 }
/** "Aufgabe|Sekunden|d", ein Eintrag pro Zeile */
const L = (s: string): Aufgabe[] => s.trim().split('\n').map(z => { const [a, sek, d] = z.split('|'); return { a, s: Number(sek), d: Number(d) as 1 | 2 | 3 }; });
export const pakete: Paket<Aufgabe>[] = [
  { id: 'geschick', name: 'Geschick', items: L(`
Balanciere 20 Sekunden einen Schuh auf dem Kopf.|20|1
Halte 15 Sekunden lang ein Buch auf der flachen Hand, während du dich einmal hinsetzt und wieder aufstehst.|15|1
Wirf ein Paar zusammengerollte Socken dreimal aus drei Schritten Abstand in einen Kochtopf.|30|2
Baue einen Turm aus 10 Münzen, mit nur einer Hand.|30|1
Stecke dir 10 Wäscheklammern an den Pulli, eine nach der anderen.|20|1
Balanciere einen Löffel 20 Sekunden lang auf deiner Nase.|20|3
Stehe 30 Sekunden auf einem Bein und halte dabei die Augen geschlossen.|30|2
Halte eine zusammengeknüllte Papierkugel 15 Mal hintereinander mit der flachen Hand in der Luft.|20|2
Falte aus einem Blatt Papier ein Flugzeug, das weiter als vier Schritte fliegt.|60|2
Lege eine Münze auf deinen Ellbogen und fange sie mit derselben Hand.|30|3
Binde eine Schleife an einem Schuh, nur mit zwei Fingern pro Hand.|45|2
Trage ein Kissen 20 Sekunden lang auf dem Kopf einmal quer durch den Raum und zurück.|20|1
Drehe einen Stift fünfmal um deinen Daumen.|30|3
Wirf eine Münze so in eine Tasse, dass sie beim dritten Versuch oder früher drin bleibt.|30|3
Baue ein Kartenhaus oder Zettelhaus mit zwei Stockwerken.|60|3
Fädle eine Schnur durch fünf Knöpfe oder Büroklammern.|45|2
Halte zwei Stifte wie Essstäbchen und befördere 8 Münzen in eine Schüssel.|60|2
Klemme ein Blatt Papier zwischen Nase und Oberlippe und gehe damit einmal durch den Raum.|20|1
Wickle eine Rolle Klopapier sauber um deinen Arm ab und wieder auf, ohne dass es reißt.|60|3
Jongliere zwei Paar Socken 10 Würfe lang mit nur einer Hand.|30|3
Staple 6 Plastikbecher oder Tassen aus Kunststoff zur Pyramide und baue sie wieder ab.|30|2
Schreibe deinen Namen lesbar mit dem Stift zwischen den Zähnen.|45|1
Fange eine fallende Papierkugel fünfmal hintereinander zwischen zwei Fingern.|30|2
Puste eine Feder oder einen Papierschnipsel 15 Sekunden lang in der Luft.|15|2`) },
  { id: 'wissen', name: 'Wissen', items: L(`
Nenne 8 europäische Hauptstädte.|20|2
Nenne 10 Tiere mit 10 verschiedenen Anfangsbuchstaben.|30|1
Nenne 6 Flüsse, die durch Deutschland fließen.|30|2
Nenne alle 7 Farben des Regenbogens in der richtigen Reihenfolge.|20|2
Nenne 5 Gemüsesorten, die unter der Erde wachsen.|20|1
Nenne 5 Länder, die mit dem Buchstaben M anfangen.|25|2
Nenne alle 12 Monate rückwärts.|20|1
Nenne 6 Planeten unseres Sonnensystems.|15|1
Nenne 10 Berufe, in denen man eine Uniform oder Arbeitskleidung trägt.|40|2
Nenne 7 deutsche Bundesländer samt Landeshauptstadt.|45|3
Nenne 5 Musikinstrumente, in die man hineinbläst.|15|1
Nenne 8 Wörter, die auf -haus enden.|30|2
Nenne 6 Säugetiere, die im Meer leben.|30|3
Zähle von 100 in Siebenerschritten rückwärts bis unter 30.|40|3
Nenne 5 Märchen, in denen ein Tier sprechen kann.|30|2
Buchstabiere „Rhythmus“ und „Portemonnaie“ fehlerfrei.|30|3
Nenne 10 Dinge, die in einen Werkzeugkasten gehören.|30|2
Nenne 8 Länder in Afrika.|40|3
Nenne 6 Sportarten, die man mit einem Ball spielt.|10|1
Nenne 6 Baumarten.|20|2
Rechne 6 Malaufgaben aus dem großen Einmaleins, die die Gruppe stellt.|45|3
Nenne 5 Metalle.|10|1
Nenne 6 Vornamen, die mit O beginnen.|45|3
Nenne 7 Obstsorten mit Kern oder Stein.|20|1`) },
  { id: 'gedaechtnis', name: 'Gedächtnis', items: L(`
Die Gruppe legt 10 Dinge auf den Tisch. Schau 20 Sekunden hin, dreh dich um und nenne 7 davon.|50|2
Jemand nennt 7 Zahlen. Wiederhole sie in derselben Reihenfolge.|20|2
Jemand nennt 5 Zahlen. Wiederhole sie rückwärts.|20|3
Schau dir 15 Sekunden alle an, schließ die Augen und nenne bei zwei Leuten die Farbe des Oberteils.|40|1
Die Gruppe macht 6 Gesten vor. Mach sie in derselben Reihenfolge nach.|30|2
Jemand nennt 8 Wörter. Wiederhole mindestens 6.|30|2
Schließ die Augen und nenne 6 Gegenstände, die in diesem Raum stehen und grün, rot oder blau sind.|30|2
Die Gruppe tauscht zwei Plätze, während du wegschaust. Finde sie.|30|1
Jemand verändert drei Dinge an seinem Aussehen. Finde alle drei.|45|3
Sag den Satz „Fischers Fritz fischt frische Fische“ fünfmal fehlerfrei.|20|2
Merk dir eine Einkaufsliste mit 9 Sachen und sag sie auf.|45|3
Lege 8 Münzen in ein Muster. Nach 10 Sekunden wird verdeckt, du baust es nach.|60|3
Jemand klopft einen Rhythmus auf den Tisch. Klopf ihn genau nach.|20|1
Bis zu fünf Leute nennen ein Lieblingsessen. Ordne alle richtig zu.|40|2
Die Gruppe versteckt eine Münze unter einer von drei Tassen und mischt. Finde sie zweimal hintereinander.|40|3
Merk dir 6 Kartenfarben oder Stiftfarben in Reihenfolge und sag sie auf.|30|2
Nenne nach 30 Sekunden Betrachten 8 Titel aus einem Regal.|60|2
Erzähle eine Geschichte nach, die jemand in 20 Sekunden erzählt hat, mit allen Namen.|45|2
Sag die Namen aller Mitspielenden im Uhrzeigersinn auf, mit geschlossenen Augen.|30|1
Jemand zeigt 8 Sekunden lang ein Bild oder eine Buchseite. Nenne 5 Einzelheiten daraus.|40|2
Wiederhole den Zungenbrecher „Blaukraut bleibt Blaukraut und Brautkleid bleibt Brautkleid“ dreimal flüssig.|20|2
Die Gruppe nennt 6 Tiere mit je einer Farbe. Sag alle Paare auf.|45|3
Buchstabiere deinen vollen Namen rückwärts ohne Fehler.|25|2
Sag das Alphabet bis M rückwärts, beginnend bei M.|15|2`) },
  { id: 'schauspiel', name: 'Schauspiel', items: L(`
Stell einen Pinguin dar, ohne Worte. Die Gruppe muss es in der Zeit erraten.|30|1
Spiele Zähneputzen so, dass die Gruppe es erkennt, ohne Geräusche.|20|1
Stell eine Waschmaschine im Schleudergang dar. Die Gruppe muss raten.|40|2
Bring mindestens zwei Leute zum Lachen, nur mit deinem Gesicht.|30|2
Halte ein ernstes Gesicht, während alle anderen dich zum Lachen bringen wollen.|30|2
Spiele eine Nachrichtensendung über einen verlorenen Socken, ohne zu lachen.|30|2
Mach drei Tierstimmen, die die Gruppe alle erkennt.|30|1
Stell pantomimisch dar, wie du ein Zelt im Sturm aufbaust. Die Gruppe muss es erraten.|45|3
Verkaufe einen Löffel so gut, dass jemand sagt, er würde ihn nehmen.|45|2
Sprich 30 Sekunden wie ein Roboter, ohne aus der Rolle zu fallen.|30|2
Spiele in Zeitlupe, wie du über eine Bananenschale stolperst, ohne wirklich hinzufallen.|20|1
Stell drei verschiedene Gefühle dar, die die Gruppe in der richtigen Reihenfolge rät.|40|2
Sei eine Statue. Kein Zucken, kein Blinzeln für 15 Sekunden.|15|3
Spiele einen Zauberer, dessen Trick schiefgeht, sodass alle merken, was passiert ist.|40|3
Gib eine Wettervorhersage für das Wohnzimmer, mit Handbewegungen und ohne Lachen.|30|2
Mime das Anziehen einer viel zu engen Hose. Die Gruppe muss es erraten.|30|2
Sing eine Zeile aus einem Kinderlied wie in einer großen Oper.|30|1
Stell das Braten eines Spiegeleis dar, du bist das Ei.|30|3
Erkläre ohne Worte, dass dein Bus gerade weggefahren ist. Die Gruppe muss es verstehen.|30|2
Spiele ein kleines Kind, das unbedingt ein Eis will, ohne das Wort Eis zu sagen.|30|1
Stell eine Ampel mit allen drei Farben dar, ohne Farben zu nennen.|40|3
Imitiere eine Person aus dem Raum nur durch Gesten, bis die Gruppe sie errät. Freundlich bleiben.|40|2
Reite pantomimisch ein Pferd, das nicht will. Die Gruppe muss es erkennen.|30|2
Spiele eine Durchsage am Bahnhof wegen Verspätung so echt, dass niemand lacht.|25|2`) },
  { id: 'tempo', name: 'Schnelligkeit', items: L(`
Berühre nacheinander 5 Dinge im Raum, die aus Holz sind.|15|1
Bringe der Gruppe 3 Dinge, die rund sind.|20|1
Zieh deine Socken aus und wieder an.|30|1
Klatsche 50 Mal.|15|2
Schreibe 10 verschiedene Tiere lesbar auf ein Blatt.|45|2
Ziehe zwei Pullis oder Jacken übereinander an und mache alle Verschlüsse zu.|40|2
Sortiere 15 Münzen nach ihrem Wert.|25|1
Mach 12 Kniebeugen.|20|2
Sag das ganze Alphabet auf.|8|2
Male ein Haus mit Baum, Sonne und Hund, das die Gruppe vollständig erkennt.|30|2
Bringe etwas Weiches, etwas Kaltes und etwas, das Geräusche macht.|30|2
Falte 3 Handtücher ordentlich zusammen.|40|2
Sag 15 Wörter mit S, ohne eines zu wiederholen.|30|1
Zähle vorwärts bis 30, klatsche statt jeder Zahl mit 3.|30|3
Tipp dir mit dem Zeigefinger abwechselnd 20 Mal an Nase und gegenüberliegendes Ohr, ohne dich zu vertun.|25|3
Zerreiße ein Blatt Papier in genau 16 gleich große Stücke.|40|2
Finde in einem Buch das Wort „vielleicht“.|60|2
Lege alle Schuhe im Flur paarweise nebeneinander.|45|1
Reime 6 Wörter auf „Haus“.|20|2
Schüttle reihum 6 Mal eine Hand und sag dabei jedes Mal einen anderen Gruß.|25|2
Schreibe die Zahlen von 1 bis 20 rückwärts auf.|30|2
Bringe 4 Dinge, deren Namen mit K beginnen.|30|2
Drehe dich dreimal und tippe danach sofort auf drei Gegenstände, die die Gruppe nennt.|20|2
Stapel 5 Bücher vom kleinsten zum größten.|25|1`) },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: L(`
Nenne 6 Dinge, die an einem Tannenbaum hängen können.|20|1
Falte aus Papier einen Stern mit mindestens fünf Zacken.|60|2
Sing eine Strophe eines Weihnachtslieds ohne Hänger.|40|2
Verpacke ein Buch in Zeitungspapier, mit nur einer Hand.|60|3
Nenne 9 Sachen, die man in Plätzchen backen kann.|30|2
Male in der Zeit einen Schneemann mit geschlossenen Augen, den alle erkennen.|30|2
Spiele den Weihnachtsmann, der im Kamin feststeckt, bis die Gruppe es errät.|40|2
Nenne 8 Wörter, die mit „Weihnachts“ beginnen.|30|1`) },
  { id: 'sommer', name: 'Sommer', saison: 'sommer', items: L(`
Nenne 8 Eissorten.|15|1
Packe pantomimisch einen Koffer für den Strand, die Gruppe rät 5 Dinge.|45|2
Nenne 6 Urlaubsländer mit Meer.|20|1
Falte ein Papierschiff, das in einer Schüssel Wasser schwimmt.|90|3
Spiele, wie du barfuß über heißen Sand läufst, bis alle es erkennen.|25|1
Wedle ein Blatt 10 Sekunden lang mit einem Buch in der Luft.|10|2
Nenne 7 Dinge, die man ins Freibad mitnimmt.|20|1
Halte ein Stück Eis oder etwas Gekühltes 20 Sekunden in der Hand.|20|2`) },
];
