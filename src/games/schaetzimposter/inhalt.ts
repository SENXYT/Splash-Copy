import type { Paket } from '../../core/types';
/** Schätzfrage: q Frage, z richtige Zahl, e Einheit, x kurze Erklärung. Nur zeitlose, gut belegte Werte, keine Jahreszahlen. */
export interface Schaetz { q: string; z: number; e: string; x: string; d: 1 | 2 | 3 }
/** "Frage~Zahl~Einheit~Erklärung~d", ein Eintrag pro Zeile */
const L = (s: string): Schaetz[] => s.trim().split('\n').map(l => { const [q, z, e, x, d] = l.split('~'); return { q, z: Number(z.replace(',', '.')), e, x, d: Number(d) as 1 | 2 | 3 }; });
export const pakete: Paket<Schaetz>[] = [
  { id: 'tiere', name: 'Tiere', items: L(`
Wie viele Beine hat eine Spinne?~8~Beine~Spinnentiere haben vier Beinpaare, Insekten nur drei.~1
Wie viele Herzen hat ein Oktopus?~3~Herzen~Zwei versorgen die Kiemen, eines den restlichen Körper.~2
Wie viele Arme hat ein Kalmar, die Fangtentakel mitgezählt?~10~Arme~Acht Arme und zwei lange Fangtentakel.~2
Wie viele Halswirbel hat eine Giraffe?~7~Wirbel~Genauso viele wie fast alle Säugetiere, nur viel längere.~2
Wie viele Mägen hat eine Kuh, wenn man jede Kammer zählt?~4~Kammern~Pansen, Netzmagen, Blättermagen und Labmagen.~2
Wie viele Augen hat eine Honigbiene?~5~Augen~Zwei große Facettenaugen und drei kleine Punktaugen auf der Stirn.~3
Wie viele Flügel hat eine Biene?~4~Flügel~Vorder- und Hinterflügel werden im Flug zusammengehakt.~2
Wie viele Flügel hat eine Stubenfliege?~2~Flügel~Das hintere Paar ist zu winzigen Schwingkölbchen geworden.~2
Wie viele Zähne hat ein erwachsener Hund normalerweise?~42~Zähne~Beim Menschen sind es nur 32.~2
Wie viele Zähne hat eine erwachsene Katze normalerweise?~30~Zähne~Katzen gehören zu den Raubtieren mit den wenigsten Zähnen.~2
Wie viele Zehen hat eine Katze normalerweise an allen Pfoten zusammen?~18~Zehen~Vorne fünf je Pfote, hinten vier.~2
Wie viele Tage brütet ein Huhn, bis das Küken schlüpft?~21~Tage~Drei Wochen lang wird gewärmt und regelmäßig gewendet.~1
Wie viele Monate dauert die Tragzeit eines Elefanten ungefähr?~22~Monate~Fast zwei Jahre, länger als bei jedem anderen Säugetier.~2
Wie viele Monate ist eine Pferdestute ungefähr trächtig?~11~Monate~Das Fohlen kann kurz nach der Geburt schon stehen.~2
Wie viele Höcker hat ein Dromedar?~1~Höcker~Das Trampeltier hat zwei.~1
Wie viele Paar Beine hat ein Flusskrebs zum Laufen und Greifen, Scheren mitgezählt?~5~Paare~Er gehört zu den Zehnfußkrebsen.~3
Wie viele Arme hat der häufige Gemeine Seestern normalerweise?~5~Arme~Verlorene Arme können nachwachsen.~1
Wie viele Körperabschnitte hat ein Insekt?~3~Abschnitte~Kopf, Brust und Hinterleib.~2`) },
  { id: 'koerper', name: 'Körper', items: L(`
Wie viele Knochen hat ein erwachsener Mensch ungefähr?~206~Knochen~Babys haben rund 300, viele davon wachsen später zusammen.~2
Wie viele Zähne hat ein vollständiges Milchgebiss?~20~Zähne~Das bleibende Gebiss hat bis zu 32.~1
Wie viele Zähne hat ein vollständiges Erwachsenengebiss, Weisheitszähne inklusive?~32~Zähne~Ohne Weisheitszähne sind es 28.~1
Wie viele Chromosomen hat eine normale menschliche Körperzelle?~46~Chromosomen~23 Paare, je eine Hälfte von jedem Elternteil.~2
Wie viele Rippen hat ein Mensch normalerweise?~24~Rippen~Zwölf auf jeder Seite, bei Frauen wie bei Männern.~2
Wie viele Halswirbel hat der Mensch?~7~Wirbel~Der oberste heißt Atlas.~2
Wie viele Brustwirbel hat der Mensch?~12~Wirbel~An jedem hängt ein Rippenpaar.~3
Wie viele Knochen hat eine menschliche Hand, Handwurzel mitgezählt?~27~Knochen~Acht in der Handwurzel, fünf in der Mittelhand, 14 in den Fingern.~3
Wie viele Knochen hat ein Daumen ohne den Mittelhandknochen?~2~Knochen~Die anderen Finger haben je drei.~2
Wie viele Herzklappen hat das menschliche Herz?~4~Klappen~Sie sorgen dafür, dass das Blut nur in eine Richtung fließt.~2
Wie viele Lungenlappen hat ein Mensch in beiden Lungen zusammen?~5~Lappen~Rechts drei, links zwei, weil dort das Herz Platz braucht.~3
Wie viele Grad Celsius gelten als übliche Körpertemperatur eines Menschen, rund?~37~Grad~Sie schwankt über den Tag um einige Zehntel.~1
Wie viele Wochen dauert eine Schwangerschaft, gerechnet ab der letzten Periode?~40~Wochen~Nur wenige Kinder kommen genau am errechneten Tag.~2
Wie viele Paar Hirnnerven hat der Mensch?~12~Paare~Sie steuern unter anderem Sehen, Riechen und Mimik.~3
Wie viele Gehörknöchelchen hat ein Mensch in beiden Ohren zusammen?~6~Knöchelchen~Hammer, Amboss und Steigbügel, auf jeder Seite.~2
Wie viele Grundgeschmacksrichtungen nennt man heute meistens?~5~Richtungen~Süß, sauer, salzig, bitter und umami.~2`) },
  { id: 'welt', name: 'Erde und All', items: L(`
Wie viele Planeten hat unser Sonnensystem?~8~Planeten~Pluto gilt seit 2006 nur noch als Zwergplanet.~1
Wie viele Menschen haben bisher den Mond betreten?~12~Menschen~Alle zwischen 1969 und 1972.~2
Wie viele Minuten braucht das Sonnenlicht ungefähr bis zur Erde?~8~Minuten~Genau sind es etwa 8 Minuten und 20 Sekunden.~2
Wie viele Tage braucht der Mond von Vollmond zu Vollmond, ganze Tage gerundet?~30~Tage~Genau sind es rund 29,5 Tage.~2
Wie viele Tage hat ein Schaltjahr?~366~Tage~Der Zusatztag ist der 29. Februar.~1
Wie viele Kontinente zählt man in der Schule meistens?~7~Kontinente~Afrika, Antarktis, Asien, Australien, Europa, Nord- und Südamerika.~1
Wie viele Meter ist der Mount Everest hoch, gerundet auf 50?~8850~Meter~Offiziell werden 8849 Meter angegeben.~2
Wie viele Meter ist die Zugspitze hoch, auf 10 gerundet?~2960~Meter~Genau 2962 Meter, Deutschlands höchster Berg.~2
Wie viele Grad Celsius hat siedendes Wasser auf Meereshöhe?~100~Grad~Auf hohen Bergen kocht es schon früher.~1
Wie viele Grad Celsius ist der absolute Nullpunkt kalt, ohne Minuszeichen und gerundet?~273~Grad~Genau sind es minus 273,15 Grad.~3
Wie viel Prozent der Erdoberfläche sind ungefähr mit Wasser bedeckt?~71~Prozent~Das meiste davon ist salziges Meerwasser.~2
Wie viel Prozent der Luft sind ungefähr Sauerstoff?~21~Prozent~Der größte Teil ist Stickstoff.~2
Wie viel Prozent der Luft sind ungefähr Stickstoff?~78~Prozent~Sauerstoff kommt nur auf rund 21 Prozent.~2
Wie viele Stunden Zeitunterschied entsprechen 90 Längengraden?~6~Stunden~Pro Stunde dreht sich die Erde um 15 Grad.~3
Wie viele Sterne sind auf der Flagge der Europäischen Union?~12~Sterne~Die Zahl steht für Vollkommenheit, nicht für Mitgliedsländer.~2
Wie viele Bundesländer hat Deutschland?~16~Länder~Drei davon sind Stadtstaaten.~1
Wie viele Nachbarländer hat Deutschland?~9~Länder~Mehr als jedes andere Land der Europäischen Union.~2
Wie viele Jahre braucht der Halleysche Komet ungefähr für eine Runde?~76~Jahre~Manche Menschen sehen ihn zweimal im Leben.~3`) },
  { id: 'spiele', name: 'Spiel und Sport', items: L(`
Wie viele Felder hat ein Schachbrett?~64~Felder~Acht mal acht, abwechselnd hell und dunkel.~1
Wie viele Figuren stehen zu Beginn einer Schachpartie auf dem Brett?~32~Figuren~16 pro Seite.~1
Wie viele Bauern hat jede Seite beim Schach am Anfang?~8~Bauern~Sie bilden die vordere Reihe.~1
Wie viele Karten hat ein Skatblatt?~32~Karten~Zehn für jeden der drei Spieler und zwei im Skat.~2
Wie viele Karten hat ein Rommé-Kartenspiel ohne Joker, mit beiden Sätzen?~104~Karten~Zwei Sätze zu je 52 Karten.~3
Wie viele Augen haben alle sechs Seiten eines Würfels zusammen?~21~Augen~Gegenüberliegende Seiten ergeben immer sieben.~1
Wie viele Spieler einer Fußballmannschaft stehen am Anfang auf dem Platz?~11~Spieler~Der Torwart zählt mit.~1
Wie viele Spieler einer Volleyballmannschaft stehen in der Halle auf dem Feld?~6~Spieler~Beim Beachvolleyball sind es nur zwei.~1
Wie viele Spieler einer Basketballmannschaft stehen gleichzeitig auf dem Feld?~5~Spieler~Gewechselt werden darf beliebig oft.~1
Wie viele Spieler hat eine Handballmannschaft auf dem Feld, Torwart inklusive?~7~Spieler~Sechs Feldspieler und ein Torwart.~2
Wie viele Ringe sind im olympischen Symbol?~5~Ringe~Sie stehen für die fünf bewohnten Erdteile.~1
Wie viele Kilometer lang ist ein Marathon, auf ganze Kilometer gerundet?~42~Kilometer~Genau sind es 42,195 Kilometer.~2
Wie viele Meter liegt der Elfmeterpunkt vom Tor entfernt, rund?~11~Meter~Genau 10,97 Meter, weil die Regel aus England stammt.~1
Wie viele Löcher spielt man auf einer vollen Golfrunde?~18~Löcher~Kleine Plätze haben oft nur neun.~1
Wie viele Kegel stehen beim Bowling?~10~Pins~Beim klassischen Kegeln sind es neun.~1
Wie viele Felder mit Zahlen hat ein klassisches Sudoku insgesamt?~81~Felder~Neun Blöcke mit je neun Feldern.~2
Wie viele Punkte zählt ein Volltreffer in die Mitte der Dartscheibe?~50~Punkte~Der Ring darum bringt 25.~2
Wie viele Minuten dauert ein Fußballspiel ohne Nachspielzeit und Verlängerung?~90~Minuten~Zwei Halbzeiten zu je 45 Minuten.~1`) },
  { id: 'dinge', name: 'Dinge und Technik', items: L(`
Wie viele Tasten hat ein normales Klavier?~88~Tasten~52 weiße und 36 schwarze.~2
Wie viele weiße Tasten hat ein normales Klavier?~52~Tasten~Dazu kommen 36 schwarze.~3
Wie viele Saiten hat eine normale Gitarre?~6~Saiten~Ein E-Bass hat meist vier.~1
Wie viele Saiten hat eine Geige?~4~Saiten~Gestimmt auf G, D, A und E.~1
Wie viele Buchstaben hat das deutsche Alphabet ohne Umlaute und ß?~26~Buchstaben~Mit Ä, Ö, Ü und ß sind es 30.~1
Wie viele sichtbare Steine hat ein klassischer Zauberwürfel, Mittelsteine inklusive?~26~Steine~Ganz innen sitzt statt eines Steins die Mechanik.~3
Wie viele bunte Felder hat ein klassischer Zauberwürfel auf allen Seiten zusammen?~54~Felder~Sechs Seiten zu je neun Feldern.~2
Wie viele Zeichen hat eine deutsche IBAN insgesamt?~22~Zeichen~DE, zwei Prüfziffern, acht Stellen für die Bank und zehn fürs Konto.~3
Wie viele Meter ist der Eiffelturm mit Antennen hoch, auf 10 gerundet?~330~Meter~Seit 2022 sind es 330 Meter.~2
Wie viele Lichter hat eine gewöhnliche Verkehrsampel für Autos?~3~Lichter~Rot, Gelb und Grün.~1
Wie viele Punkte hat ein Buchstabe in der Blindenschrift höchstens?~6~Punkte~Die Punkte stehen in zwei Spalten zu je drei.~2
Wie viele Bit hat ein Byte?~8~Bit~Damit lassen sich 256 Werte darstellen.~2
Wie viele Millimeter hoch ist ein Blatt im Format A4?~297~Millimeter~Die Breite beträgt 210 Millimeter.~3
Wie viele Cent ist die größte Euro-Münze wert?~200~Cent~Das Zwei-Euro-Stück.~1
Wie viele verschiedene Euro-Münzen gibt es, vom Cent bis zum Zwei-Euro-Stück?~8~Münzen~1, 2, 5, 10, 20 und 50 Cent sowie 1 und 2 Euro.~2
Wie viele Zentimeter misst ein Zoll, auf eine Nachkommastelle?~2,5~Zentimeter~Genau 2,54 Zentimeter.~2
Wie viele Möglichkeiten hat ein Zahlenschloss mit vier Ziffern?~10000~Möglichkeiten~Von 0000 bis 9999.~2
Wie viele Pedale hat ein Konzertflügel üblicherweise?~3~Pedale~Das rechte hält die Töne.~2`) },
  { id: 'masse', name: 'Zahlen und Zeit', items: L(`
Wie viele Sekunden hat eine Stunde?~3600~Sekunden~60 Minuten mal 60 Sekunden.~1
Wie viele Stunden hat eine Woche?~168~Stunden~Sieben Tage zu je 24 Stunden.~1
Wie viele Minuten hat ein Tag?~1440~Minuten~24 mal 60.~2
Wie viele Wochen hat ein Jahr, abgerundet?~52~Wochen~Ein oder zwei Tage bleiben übrig.~1
Wie viele Monate eines Jahres haben genau 31 Tage?~7~Monate~Januar, März, Mai, Juli, August, Oktober und Dezember.~2
Wie viele Stück sind ein Dutzend?~12~Stück~Ein Gros sind zwölf Dutzend.~1
Wie viele Stück sind ein Gros?~144~Stück~Zwölf mal zwölf.~3
Wie viele Meter sind eine Seemeile?~1852~Meter~Sie entspricht etwa einer Winkelminute auf der Erdkugel.~3
Wie viele Quadratmeter hat ein Hektar?~10000~Quadratmeter~Ein Quadrat mit 100 Metern Seitenlänge.~2
Wie viele Liter passen in einen Kubikmeter?~1000~Liter~Ein Würfel mit einem Meter Kantenlänge.~1
Wie viele Ecken hat ein Würfel?~8~Ecken~Dazu zwölf Kanten und sechs Flächen.~1
Wie viele Kanten hat ein Würfel?~12~Kanten~An jeder Ecke treffen sich drei.~2
Wie viele Grad haben die Innenwinkel eines Dreiecks zusammen?~180~Grad~Das gilt auf jeder ebenen Fläche.~1
Wie viel ergibt die Summe aller Zahlen von 1 bis 100?~5050~als Summe~50 Paare, die jeweils 101 ergeben.~3
Wie viel ergibt zwei hoch zehn?~1024~als Ergebnis~Deshalb hat ein Kibibyte 1024 Byte.~2
Wie viele Primzahlen gibt es unter 100?~25~Primzahlen~Die größte davon ist 97.~3
Wie viele Tage vergehen in vier Jahren mit genau einem Schaltjahr?~1461~Tage~Dreimal 365 plus einmal 366.~3`) },
  { id: 'weihnachten', name: 'Winterzauber', saison: 'weihnachten', items: L(`
Wie viele Türchen hat ein üblicher Adventskalender?~24~Türchen~Eines für jeden Tag bis Heiligabend.~1
Wie viele Kerzen hat ein klassischer Adventskranz?~4~Kerzen~Jeden Adventssonntag brennt eine mehr.~1
Wie viele Zacken hat eine Schneeflocke als regelmäßiger Eisstern meistens?~6~Zacken~Das liegt am sechseckigen Aufbau von Eiskristallen.~2
Am wievielten Dezember ist Nikolaustag?~6~Dezember~Am Abend davor stellt man die Stiefel raus.~1
Wie viele Rentiere nennt das berühmte amerikanische Gedicht über den Weihnachtsmann?~8~Rentiere~Rudolph mit der roten Nase kam erst später dazu.~3
Wie viele Könige kommen in den üblichen Krippenfiguren vor?~3~Könige~Die Bibel nennt gar keine Zahl.~1`) },
  { id: 'silvester', name: 'Silvesternacht', saison: 'silvester', items: L(`
Wie viele Glockenschläge ertönen um Mitternacht bei einer Uhr mit Stundenschlag?~12~Schläge~Einer für jede Stunde auf dem Zifferblatt.~1
Wie viele Monatsnamen beginnen mit dem Buchstaben J?~3~Monate~Januar, Juni und Juli.~1
Wie viele Buchstaben hat das Wort Feuerwerk?~9~Buchstaben~Nachzählen ist erlaubt, aber erst jetzt.~1
Am wievielten Dezember ist Silvester?~31~Dezember~Benannt nach Papst Silvester.~1
Wie viele Blätter hat ein Glücksklee?~4~Blätter~Normaler Klee hat drei.~1
Wie oft schlägt eine Uhr mit reinem Stundenschlag in zwölf Stunden insgesamt?~78~Schläge~Alle Zahlen von 1 bis 12 addiert.~3`) },
  { id: 'ostern', name: 'Ostertage', saison: 'ostern', items: L(`
Wie viele Tage liegen zwischen Karfreitag und Ostersonntag?~2~Tage~Dazwischen liegt der Karsamstag.~1
Wie viele Wochen nach Ostern beginnt Pfingsten?~7~Wochen~Pfingstsonntag ist der fünfzigste Tag der Osterzeit.~2
Wie viele Tage dauert die Fastenzeit ohne die Sonntage?~40~Tage~Sie beginnt am Aschermittwoch.~2
Am wievielten März kann Ostern frühestens sein?~22~März~Spätestens fällt es auf den 25. April.~3
Am wievielten April kann Ostern spätestens sein?~25~April~Frühestens fällt es auf den 22. März.~3
Wie viele Schneidezähne hat ein Hase im Oberkiefer?~4~Zähne~Hinter den großen sitzen zwei kleine Stiftzähne.~3`) },
];
