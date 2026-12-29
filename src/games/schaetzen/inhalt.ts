import type { Paket } from '../../core/types';
/** f Frage, a Antwort, ein Einheit ("Jahr" = Jahreszahl), e kurze Erklärung, d Schwierigkeit */
export interface Frage { f: string; a: number; ein: string; e: string; d: 1 | 2 | 3 }
/** "Frage|Antwort|Einheit|Erklärung|d", ein Eintrag pro Zeile */
const L = (t: string): Frage[] => t.trim().split('\n').map(z => { const [f, a, ein, e, d] = z.split('|').map(x => x.trim()); return { f, a: Number(a.replace(',', '.')), ein, e, d: Number(d || 2) as 1 | 2 | 3 }; });
export const pakete: Paket<Frage>[] = [
  { id: 'koerper', name: 'Körper', items: L(`
Wie viele Knochen hat ein Fuß ungefähr?|26|Knochen|Zusammen haben beide Füße rund ein Viertel aller Knochen.|3
Wie viel Prozent des Körpers eines Erwachsenen sind ungefähr Wasser?|60|%|Bei Babys ist der Anteil noch höher.|2
Wie viel Prozent der Energie in Ruhe verbraucht ungefähr das Gehirn?|20|%|Dabei macht es nur etwa 2 Prozent des Gewichts aus.|3
Wie viele Liter Blut hat ein Erwachsener ungefähr?|5|Liter|Je nach Körpergröße etwas mehr oder weniger.|1
Wie viel Kilogramm wiegt ein erwachsenes Gehirn ungefähr?|1,4|kg|Etwa so viel wie eine große Ananas.|2
Wie viel Gramm wiegt ein erwachsenes Herz ungefähr?|300|g|Es ist ungefähr so groß wie eine Faust.|2
Wie oft schlägt ein Herz an einem Tag bei 70 Schlägen pro Minute?|100800|Schläge|70 mal 60 mal 24.|2
Wie dick ist ein menschliches Haar ungefähr, in Tausendstel Millimetern?|70|µm|Je nach Person zwischen etwa 40 und 120.|3
Wie viele Zentimeter wachsen Kopfhaare ungefähr in einem Jahr?|12|cm|Rund ein Zentimeter pro Monat.|2
Wie viele Lendenwirbel hat ein Mensch normalerweise?|5|Wirbel|Sie tragen das meiste Gewicht.|3
Wie viel Kilogramm wiegt die Leber eines Erwachsenen ungefähr?|1,5|kg|Sie ist das größte innere Organ.|3
Wie viele Liter Luft fasst die Lunge eines Erwachsenen ungefähr?|6|Liter|Bei einem normalen Atemzug wird nur etwa ein halber Liter bewegt.|3
Wie viele Milliliter Blut pumpt eine Herzkammer in Ruhe ungefähr pro Schlag?|70|ml|Rund fünf Liter kommen so pro Minute zusammen.|3
Wie viel Prozent der Menschen sind ungefähr Linkshänder?|10|%|Die Welt ist überwiegend für die anderen gebaut.|2`) },
  { id: 'bauwerke', name: 'Bauwerke', items: L(`
Wie viele Stufen führen im Kölner Dom hinauf zur Aussichtsplattform im Südturm?|533|Stufen|Ohne Aufzug. Die Aussicht muss man sich verdienen.|3
Wie hoch sind die Türme des Kölner Doms?|157|m|Von 1880 bis 1884 war er das höchste Bauwerk der Welt.|2
Wie hoch ist der Turm des Ulmer Münsters, auf ganze Meter gerundet?|162|m|Über 130 Jahre lang war kein Kirchturm der Welt höher.|3
Wie hoch ist der Berliner Fernsehturm mit Antenne?|368|m|Er steht seit 1969 am Alexanderplatz.|2
Wie hoch ist der Burj Khalifa in Dubai?|828|m|Er wurde 2010 eröffnet.|2
Wie hoch war die Cheops-Pyramide ursprünglich ungefähr?|147|m|Heute fehlt die Spitze, sie ist knapp zehn Meter niedriger.|2
Wie viele Stockwerke hat das Empire State Building?|102|Stockwerke|Gebaut wurde es in gut einem Jahr.|2
Wie hoch ist die Freiheitsstatue mit Sockel ungefähr?|93|m|Die Figur selbst misst rund 46 Meter.|2
Wie lang ist die Spannweite zwischen den beiden Türmen der Golden Gate Bridge ungefähr?|1280|m|Bei der Eröffnung 1937 war das Weltrekord.|3
Wie lang ist der Gotthard-Basistunnel, auf ganze Kilometer gerundet?|57|km|Er führt seit 2016 unter den Schweizer Alpen hindurch.|2
Wie lang ist der Eurotunnel zwischen England und Frankreich ungefähr?|50|km|Ein großer Teil davon liegt unter dem Meer.|2
Wie viele Durchfahrten hat das Brandenburger Tor?|5|Durchfahrten|Die mittlere ist die breiteste.|2
Wie viele Säulen hat das Brandenburger Tor vorne und hinten zusammen?|12|Säulen|Sechs auf jeder Seite.|3
Wie viele Eingangsbögen hatte das Kolosseum in Rom rundherum?|80|Bögen|So kamen Zehntausende schnell hinein und wieder hinaus.|3
Wie hoch ist das Atomium in Brüssel?|102|m|Es wurde für die Weltausstellung 1958 gebaut.|3
Wie viele Kugeln hat das Atomium in Brüssel?|9|Kugeln|Sie stellen ein stark vergrößertes Eisenkristall dar.|2
Wie hoch ist der Olympiaturm in München mit Antenne?|291|m|Er steht seit 1968.|3
Wie hoch ist die Hamburger Elbphilharmonie?|110|m|Der Konzertsaal sitzt auf einem alten Speicher.|2
Wie hoch ist die Christusstatue von Rio ohne Sockel?|30|m|Die ausgebreiteten Arme spannen rund 28 Meter.|2
Wie hoch ist die Dresdner Frauenkirche ungefähr?|91|m|Sie wurde bis 2005 wieder aufgebaut.|3
Wie lang ist der Panamakanal ungefähr?|82|km|Er erspart Schiffen die Fahrt um Südamerika.|3
Wie hoch ist der Obelisk des Washington Monument ungefähr?|169|m|Als er fertig war, war er das höchste Bauwerk der Welt.|3
Wie viele Jahre dauerte es vom Baubeginn des Kölner Doms bis zu seiner Vollendung?|632|Jahre|Von 1248 bis 1880, mit sehr langer Pause.|3
Wie hoch ist der Stuttgarter Fernsehturm, auf ganze Meter gerundet?|217|m|Er war 1956 der erste seiner Art aus Stahlbeton.|3`) },
  { id: 'technik', name: 'Alltagstechnik', items: L(`
Wie viele Blätter DIN A4 passen auf ein Blatt DIN A0?|16|Blätter|A0 ist genau einen Quadratmeter groß.|2
Wie viele Millimeter ist eine Scheckkarte breit, also die lange Seite?|85,6|mm|Das ist weltweit genormt.|3
Welche Netzspannung kommt in Deutschland aus der Steckdose?|230|Volt|Früher waren es 220 Volt.|1
Mit welcher Frequenz wechselt der Strom im europäischen Netz?|50|Hz|In Nordamerika sind es 60 Hertz.|2
Welchen Durchmesser hat eine normale CD in Millimetern?|120|mm|Also genau zwölf Zentimeter.|2
Wie viele Megabyte stehen auf der klassischen 3,5-Zoll-Diskette drauf?|1,44|MB|Ein einziges Handyfoto passt heute meist nicht drauf.|3
Wie viele Gigabyte fasst eine einlagige DVD?|4,7|GB|Zweilagige schaffen rund 8,5.|3
Wie viele Minuten hat ein Jahr mit 365 Tagen?|525600|Minuten|365 mal 24 mal 60.|2
Wie viele Watt entsprechen ungefähr einer Pferdestärke?|735,5|Watt|Die Einheit sollte Dampfmaschinen mit Pferden vergleichbar machen.|3
Wie viele Meter sind eine Landmeile?|1609|m|Eine Seemeile ist mit 1852 Metern länger.|2
Wie viele Steine hat ein klassischer Dominosatz bis zur Doppelsechs?|28|Steine|Jede Kombination von leer bis sechs kommt einmal vor.|2
Wie viele Gramm wiegt eine 1-Euro-Münze?|7,5|g|Die 2-Euro-Münze wiegt 8,5 Gramm.|3
Wie viele Bildpunkte ist ein Full-HD-Bild breit?|1920|Pixel|Und 1080 Bildpunkte hoch.|2
Wie viele Bildzeilen hat Full HD?|1080|Zeilen|Daher kommt die Bezeichnung 1080p.|2
Wie viele Millimeter ist ein Blatt DIN A5 breit?|148|mm|Halb so groß wie A4.|3
Wie viele Zentimeter Durchmesser hat eine große Schallplatte ungefähr?|30|cm|Genau sind es zwölf Zoll.|2
Wie viele Umdrehungen pro Minute macht eine Langspielplatte ungefähr?|33|U/min|Genau sind es 33 und ein Drittel.|2`) },
  { id: 'weltall', name: 'Weltall', items: L(`
Wie weit ist der Mond im Schnitt von der Erde entfernt?|384400|km|Dazwischen hätten etwa 30 Erden nebeneinander Platz.|2
Wie groß ist der Durchmesser des Mondes ungefähr?|3474|km|Gut ein Viertel des Erddurchmessers.|3
Wie lang ist der Äquator ungefähr?|40075|km|Der Meter war ursprünglich genau darauf abgestimmt.|2
Wie viele Kilometer legt Licht ungefähr in einer Sekunde zurück?|300000|km|Genau sind es 299 792 Kilometer.|2
Wie weit ist die Erde im Schnitt von der Sonne entfernt, in Millionen Kilometern?|150|Mio. km|Diese Strecke heißt Astronomische Einheit.|2
Wie viele Erden passen nebeneinander quer durch die Sonne?|109|Erden|Vom Volumen her wären es über eine Million.|3
Wie alt ist die Erde, in Milliarden Jahren?|4,5|Mrd. Jahre|Das verraten uralte Gesteine und Meteoriten.|2
Wie alt ist das Universum, in Milliarden Jahren?|13,8|Mrd. Jahre|Gerechnet seit dem Urknall.|2
Wie viele Erdentage braucht der Merkur für eine Runde um die Sonne?|88|Tage|Er ist der flinkste Planet.|3
Wie viele Erdjahre braucht der Neptun für eine Runde um die Sonne?|165|Jahre|Seit seiner Entdeckung hat er gerade eine Runde geschafft.|3
Wie viele Erdjahre braucht der Jupiter für eine Runde um die Sonne?|12|Jahre|Genau sind es knapp zwölf.|3
Wie viele Monde hat der Mars?|2|Monde|Sie heißen Phobos und Deimos.|2
Wie viele Sternbilder sind offiziell festgelegt?|88|Sternbilder|Sie teilen den ganzen Himmel lückenlos auf.|3
Wie viele Minuten dauerte der erste bemannte Raumflug von Juri Gagarin?|108|Minuten|Er umrundete die Erde einmal.|3
Wie heiß ist die Oberfläche der Sonne ungefähr?|5500|°C|Im Kern sind es rund 15 Millionen Grad.|2
Wie viel Prozent der Erdschwerkraft herrschen ungefähr auf dem Mars?|38|%|Sprünge gehen dort deutlich weiter.|3
Wie viele Sekunden braucht Licht ungefähr vom Mond bis zu uns?|1,3|Sekunden|Funkgespräche mit Astronauten hatten deshalb eine kleine Pause.|3
In wie vielen Kilometern Höhe kreist die Internationale Raumstation ungefähr?|400|km|Etwa die Strecke von Hamburg nach Frankfurt.|2
Wie viele Tage braucht der Mond für eine Runde um die Erde, auf eine Nachkommastelle?|27,3|Tage|Von Vollmond zu Vollmond dauert es etwas länger, weil die Erde weiterwandert.|3`) },
  { id: 'geschichte', name: 'Jahreszahlen', items: L(`
In welchem Jahr fiel die Berliner Mauer?|1989|Jahr|Am Abend des 9. November.|1
In welchem Jahr begann die Französische Revolution?|1789|Jahr|Mit dem Sturm auf die Bastille.|1
In welchem Jahr kam Kolumbus erstmals in Amerika an?|1492|Jahr|Er hielt das Ziel für Asien.|1
In welchem Jahr veröffentlichte Luther seine 95 Thesen?|1517|Jahr|Der Beginn der Reformation.|2
In welchem Jahr endete der Dreißigjährige Krieg?|1648|Jahr|Mit dem Westfälischen Frieden.|2
In welchem Jahr war die Schlacht bei Hastings?|1066|Jahr|Die Normannen eroberten England.|3
Wie viele Jahre vor Christus wurde Julius Cäsar ermordet?|44|v. Chr.|An den Iden des März.|2
In welchem Jahr vor Christus soll Rom der Sage nach gegründet worden sein?|753|v. Chr.|Sieben, fünf, drei: Rom schlüpft aus dem Ei.|2
In welchem Jahr wurde das Grundgesetz verkündet?|1949|Jahr|Am 23. Mai.|2
In welchem Jahr sank die Titanic?|1912|Jahr|Auf ihrer ersten Fahrt.|2
In welchem Jahr begann der Erste Weltkrieg?|1914|Jahr|Er dauerte bis 1918.|2
In welchem Jahr gab es erstmals Euro-Münzen und Euro-Scheine im Geldbeutel?|2002|Jahr|Als Buchgeld gab es den Euro schon drei Jahre früher.|2
In welchem Jahr erklärten die USA ihre Unabhängigkeit?|1776|Jahr|Am 4. Juli.|2
In welchem Jahr gelang den Brüdern Wright der erste Motorflug?|1903|Jahr|Er dauerte nur zwölf Sekunden.|2
In welchem Jahr meldete Carl Benz seinen Motorwagen zum Patent an?|1886|Jahr|Er hatte drei Räder.|3
In welchem Jahr wurden die ersten Olympischen Spiele der Neuzeit ausgetragen?|1896|Jahr|In Athen.|2
In welchem Jahr wurde der Mount Everest erstmals bestiegen?|1953|Jahr|Von Edmund Hillary und Tenzing Norgay.|3
In welchem Jahr wurde der Eiffelturm eröffnet?|1889|Jahr|Pünktlich zur Weltausstellung.|2
In welchem Jahr bekamen Frauen in Deutschland das Wahlrecht?|1918|Jahr|Gewählt wurde dann im Januar 1919.|3
In welchem Jahr wurde Karl der Große zum Kaiser gekrönt?|800|Jahr|Am Weihnachtstag in Rom.|2
In welchem Jahr wurde Sputnik, der erste Satellit, gestartet?|1957|Jahr|Er piepte aus der Umlaufbahn.|2
In welchem Jahr wurde das Grab von Tutanchamun entdeckt?|1922|Jahr|Howard Carter fand es fast unversehrt.|3
In welchem Jahr entdeckte Wilhelm Röntgen die Röntgenstrahlen?|1895|Jahr|Er nannte sie X-Strahlen.|3
In welchem Jahr erschien Darwins Buch über die Entstehung der Arten?|1859|Jahr|Die erste Auflage war sofort vergriffen.|3`) },
  { id: 'sport', name: 'Spielfelder & Regeln', items: L(`
Wie breit ist ein Fußballtor?|7,32|m|Das entspricht acht englischen Yards.|2
Wie hoch ist ein Fußballtor?|2,44|m|Acht englische Fuß.|2
In welcher Höhe hängt ein Basketballkorb?|3,05|m|Zehn Fuß.|2
Wie lang ist ein Tennisplatz?|23,77|m|Seit dem 19. Jahrhundert unverändert.|3
Wie lang ist eine Tischtennisplatte in Zentimetern?|274|cm|In der Mitte teilt ein Netz sie in zwei gleiche Hälften.|3
Wie hoch ist ein Tischtennistisch in Zentimetern?|76|cm|Das Netz darüber ist gut 15 Zentimeter hoch.|3
Welchen Durchmesser hat ein Tischtennisball in Millimetern?|40|mm|Früher waren es 38.|2
Wie lang ist ein Volleyballfeld?|18|m|Zwei Quadrate mit je neun Metern.|2
In welcher Höhe hängt das Volleyballnetz der Männer?|2,43|m|Bei den Frauen sind es 2,24 Meter.|3
Wie lang ist ein Handballfeld?|40|m|Und 20 Meter breit.|2
Wie lang ist die Bahn in einem olympischen Schwimmbecken?|50|m|Kurzbahnen messen 25 Meter.|1
Was ist die höchste Punktzahl mit drei Darts?|180|Punkte|Dreimal die dreifache 20.|2
Wie viele Meter Abstand hat die Wurflinie beim Steeldart zur Scheibe?|2,37|m|Die Scheibenmitte hängt auf 1,73 Meter.|3
Wie viele Spieler eines Teams stehen beim Rugby Union auf dem Feld?|15|Spieler|Bei Rugby League sind es 13.|3
Wie viele Punkte bringt beim Snooker ein perfektes Maximum-Break?|147|Punkte|15 Rote mit 15 Schwarzen und dann alle Farben.|3
Wie viele Hürden stehen auf der Strecke beim 110-Meter-Hürdenlauf?|10|Hürden|Umwerfen ist erlaubt, kostet aber Zeit.|3
Welchen Radius hat der Mittelkreis auf dem Fußballplatz?|9,15|m|Das ist auch der Mindestabstand beim Freistoß.|3
Wie viele Meter ist eine Runde auf einer normalen Leichtathletikbahn?|400|m|Gemessen auf der Innenbahn.|1
Wie breit ist eine Tischtennisplatte in Zentimetern?|152,5|cm|Ein weißer Strich halbiert sie fürs Doppel.|3
Wie hoch ist ein Tennisnetz in der Mitte, in Zentimetern?|91,4|cm|An den Pfosten ist es höher.|3
Welchen Innendurchmesser hat ein Basketballring in Zentimetern?|45|cm|Der Ball ist gut halb so breit.|3
Wie viele Zahlenfelder hat eine Dartscheibe rundherum?|20|Felder|Sie sind absichtlich durcheinander angeordnet.|2
Wie viele Sätze muss ein Team beim Volleyball in der Halle gewinnen, um zu siegen?|3|Sätze|Gespielt werden also höchstens fünf.|2`) },
  { id: 'musik', name: 'Musik', items: L(`
Wie viele Saiten hat eine große Konzertharfe ungefähr?|47|Saiten|Dazu kommen sieben Pedale.|3
Wie viele Pedale hat eine Konzertharfe?|7|Pedale|Eines für jeden Ton der Tonleiter.|3
Auf wie viel Hertz ist der Kammerton A üblicherweise festgelegt?|440|Hz|Manche Orchester stimmen etwas höher.|2
Wie viele Linien hat ein Notensystem?|5|Linien|Was darüber hinausgeht, bekommt Hilfslinien.|1
Wie viele Halbtonschritte hat eine Oktave?|12|Schritte|Alle schwarzen und weißen Tasten dazwischen.|2
Wie viele Sechzehntelnoten füllen eine ganze Note?|16|Noten|Der Name sagt es.|1
Wie viele Sinfonien hat Beethoven vollendet?|9|Sinfonien|Die neunte mit Chor.|2
Wie alt wurde Wolfgang Amadeus Mozart?|35|Jahre|Er starb 1791 in Wien.|2
In welchem Jahr wurde Johann Sebastian Bach geboren?|1685|Jahr|In Eisenach.|3
In welchem Jahr wurde Ludwig van Beethoven geboren?|1770|Jahr|In Bonn.|3
In welchem Jahr wurde Mozart geboren?|1756|Jahr|In Salzburg.|3
Wie viele Ventile hat eine gewöhnliche Trompete?|3|Ventile|Damit und mit den Lippen geht die ganze Tonleiter.|2
Wie viele Saiten hat eine Ukulele normalerweise?|4|Saiten|Klein, aber hörbar.|1
Wie viele Saiten hat eine übliche Mandoline?|8|Saiten|Vier Paare.|3
Wie viele Saiten hat eine Balalaika?|3|Saiten|Und einen dreieckigen Körper.|3
Wie viele Opern gehören zu Wagners „Ring des Nibelungen“?|4|Opern|Zusammen dauern sie rund 15 Stunden.|3
Wie viele Leute spielen in einem Oktett?|8|Personen|Okto heißt acht.|1
In welchem Jahr wurde Richard Wagner geboren?|1813|Jahr|In Leipzig.|3
Wie viele Sätze haben Vivaldis „Vier Jahreszeiten“ zusammen?|12|Sätze|Vier Konzerte mit je drei Sätzen.|3`) },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: L(`
In welchem Jahr erklang „Stille Nacht“ zum ersten Mal?|1818|Jahr|In Oberndorf bei Salzburg.|3
In welchem Jahr stellte Wichern in Hamburg den ersten Adventskranz auf?|1839|Jahr|Die Kinder wollten wissen, wie lange es noch dauert.|3
Wie viele Tage liegen zwischen Nikolaus und Heiligabend, also vom 6. bis zum 24. Dezember?|18|Tage|Ausreichend Zeit, um die Stiefel wieder zu putzen.|1
Wie viele Tage dauert der kürzestmögliche Advent?|22|Tage|Dann ist der vierte Advent zugleich Heiligabend.|3
Der wievielte Tag des Jahres ist Heiligabend, wenn es kein Schaltjahr ist?|358|. Tag|Danach bleibt noch eine Woche.|3`) },
];
