import type { Paket } from '../../core/types';
/** s Behauptung, w stimmt sie, e Erklärung (nennt bei Fake das Richtige), d Schwierigkeit */
export interface Satz { s: string; w: boolean; e: string; d: 1 | 2 | 3 }
/** "Behauptung|w oder f|Erklärung|d", ein Eintrag pro Zeile */
const L = (t: string): Satz[] => t.trim().split('\n').map(z => { const [s, w, e, d] = z.split('|').map(x => x.trim()); return { s, w: w === 'w', e, d: Number(d || 2) as 1 | 2 | 3 }; });
export const pakete: Paket<Satz>[] = [
  { id: 'tiere', name: 'Tiere', items: L(`
Ein Oktopus hat drei Herzen.|w|Zwei pumpen Blut durch die Kiemen, das dritte durch den Rest des Körpers.|1
Flamingos sind von Geburt an rosa.|f|Die Küken sind grau. Die Farbe kommt erst durch Farbstoffe aus der Nahrung.|2
Wombats machen würfelförmige Häufchen.|w|Ihr Darm formt tatsächlich kleine Würfel. Die rollen beim Markieren nicht so leicht weg.|2
Schmetterlinge schmecken mit den Füßen.|w|An ihren Beinen sitzen Geschmackssensoren, so prüfen sie Pflanzen beim Landen.|2
Eine Giraffe hat mehr Halswirbel als ein Mensch.|f|Beide haben sieben. Die der Giraffe sind nur riesig.|1
Koalas haben Fingerabdrücke, die denen von Menschen sehr ähneln.|w|Selbst unter dem Mikroskop sind sie schwer zu unterscheiden.|3
Beim Seepferdchen wird das Männchen schwanger.|w|Das Weibchen legt die Eier in eine Bruttasche beim Männchen, und er bringt die Jungen zur Welt.|1
Das Herz eines Blauwals wiegt mehr als ein erwachsener Mensch.|w|Es bringt weit über hundert Kilo auf die Waage.|2
Eisbären haben unter ihrem Fell weiße Haut.|f|Die Haut ist schwarz. Und die Haare sind eigentlich durchsichtig.|2
Krähen können sich Gesichter von Menschen merken.|w|Versuche zeigen: Wer sie ärgert, wird noch Jahre später wiedererkannt.|2
Seeotter wickeln sich zum Schlafen in Seetang ein.|w|So treiben sie im Schlaf nicht davon.|3
Goldfische haben ein Gedächtnis von nur drei Sekunden.|f|Sie können sich Futterzeiten und Signale über Monate merken.|1
Fledermäuse sind blind.|f|Alle Arten können sehen. Viele nutzen zusätzlich Echoortung.|1
Strauße stecken bei Gefahr den Kopf in den Sand.|f|Sie rennen weg oder ducken sich flach auf den Boden.|1
Kamele speichern in ihren Höckern Wasser.|f|In den Höckern steckt Fett als Energievorrat.|1
Stiere werden wütend, weil das Tuch rot ist.|f|Rinder sehen Rot kaum. Die Bewegung des Tuchs reizt sie.|2
Haie haben ein Skelett aus Knochen.|f|Ihr Skelett besteht aus Knorpel.|2
Elefanten können mit allen vier Füßen gleichzeitig vom Boden abspringen.|f|Sie haben immer mindestens einen Fuß am Boden.|2
Pinguine leben am Nordpol und am Südpol.|f|Wilde Pinguine gibt es fast nur auf der Südhalbkugel. Am Nordpol lebt keiner.|1
Igel spießen Obst auf ihre Stacheln, um es nach Hause zu tragen.|f|Das ist ein altes Märchen. Igel fressen vor allem Insekten und tragen nichts auf dem Rücken.|2
Schnecken haben keine Zähne.|f|Sie haben eine Raspelzunge mit Tausenden winziger Zähnchen.|2
Eine Wespe stirbt, nachdem sie einen Menschen gestochen hat.|f|Ihr Stachel bleibt nicht stecken. Sie kann mehrmals stechen, anders als die Honigbiene.|1
Die meisten Tausendfüßer haben genau tausend Beine.|f|Die meisten haben deutlich weniger, oft nicht einmal zweihundert.|1
Eine Eintagsfliege lebt insgesamt nur einen Tag.|f|Nur das fliegende Stadium ist so kurz. Als Larve lebt sie oft Monate oder Jahre im Wasser.|2
Maulwürfe halten Winterschlaf.|f|Sie bleiben aktiv, graben tiefer und legen Vorräte an.|3`) },
  { id: 'koerper', name: 'Körper', items: L(`
Babys haben mehr Knochen als Erwachsene.|w|Viele kleine Teile wachsen erst mit der Zeit zusammen.|1
Der kleinste Knochen des Menschen sitzt im Ohr.|w|Es ist der Steigbügel, nur wenige Millimeter groß.|1
Die Leber kann nach einer Teilentfernung wieder nachwachsen.|w|Der verbliebene Rest wächst, bis die Leber wieder fast die alte Größe hat.|1
Im Magen arbeitet Salzsäure.|w|Sie hilft beim Verdauen und tötet viele Keime ab.|1
Die Hornhaut des Auges hat keine Blutgefäße.|w|Sie holt sich Sauerstoff vor allem direkt aus der Luft.|3
Morgens ist man meist etwas größer als abends.|w|Über den Tag werden die Bandscheiben zusammengedrückt, nachts erholen sie sich.|2
Der längste Knochen im Körper ist der Oberschenkelknochen.|w|Er macht ungefähr ein Viertel der Körpergröße aus.|1
Fingernägel wachsen schneller als Zehennägel.|w|Ungefähr doppelt bis dreimal so schnell.|2
Die Haut ist das größte Organ des Menschen.|w|Bei Erwachsenen bedeckt sie rund zwei Quadratmeter.|1
Reife rote Blutkörperchen haben keinen Zellkern.|w|So bleibt mehr Platz für den Sauerstofftransport.|3
Das Gehirn selbst hat keine Schmerzrezeptoren.|w|Kopfschmerz kommt von Hirnhäuten, Gefäßen und Muskeln drumherum.|2
Wir nutzen nur zehn Prozent unseres Gehirns.|f|Über den Tag verteilt sind praktisch alle Bereiche aktiv.|1
Haare und Nägel wachsen nach dem Tod weiter.|f|Die Haut trocknet ein und zieht sich zurück, dadurch wirken sie nur länger.|2
Rasierte Haare wachsen dicker nach.|f|Die stumpfe Schnittkante fühlt sich nur borstiger an.|1
Das Blut in unseren Venen ist blau.|f|Es ist dunkelrot. Die Adern schimmern nur durch die Haut bläulich.|2
Wer mit den Fingern knackt, bekommt davon Arthrose.|f|Es knacken Gasblasen in der Gelenkflüssigkeit. Studien fanden keinen Zusammenhang.|2
Jede Geschmacksrichtung hat ihre eigene Zone auf der Zunge.|f|Süß, sauer, salzig, bitter und umami schmeckt man auf der ganzen Zunge.|2
Den größten Teil der Körperwärme verliert man immer über den Kopf.|f|Der Kopf verliert Wärme wie jede andere unbedeckte Stelle, je nach ihrer Fläche.|2
Lesen bei schwachem Licht macht die Augen dauerhaft kaputt.|f|Es strengt an, richtet aber keinen bleibenden Schaden an.|2
Ein verschluckter Kaugummi bleibt sieben Jahre im Magen.|f|Er wird nicht richtig verdaut, kommt aber nach wenigen Tagen wieder raus.|1
Ein Erwachsener mit vollständigem Gebiss hat 42 Zähne.|f|Es sind 32, inklusive Weisheitszähnen.|1
Das Herz sitzt ganz links außen im Brustkorb.|f|Es liegt fast in der Mitte, nur ein Stück nach links versetzt.|1
Menschen haben genau fünf Sinne.|f|Dazu kommen zum Beispiel Gleichgewicht, Temperatur, Schmerz und das Gefühl für die eigene Körperlage.|3`) },
  { id: 'weltall', name: 'Weltall', items: L(`
Die Venus braucht für eine Drehung um sich selbst länger als für eine Runde um die Sonne.|w|Eine Drehung dauert rund 243 Erdentage, ein Umlauf nur etwa 225.|3
Auf der Venus ist es heißer als auf dem Merkur.|w|Ihre dichte Atmosphäre hält die Wärme fest, obwohl sie weiter von der Sonne weg ist.|2
Die Sonne macht mehr als 99 Prozent der Masse unseres Sonnensystems aus.|w|Alle Planeten zusammen sind dagegen Kleinkram.|2
Der Mond entfernt sich jedes Jahr ein Stück von der Erde.|w|Es sind knapp vier Zentimeter pro Jahr.|2
Auf dem Mars steht ein Vulkan, der mehr als doppelt so hoch ist wie der Mount Everest.|w|Der Olympus Mons ragt über 20 Kilometer auf.|2
Der Saturn hat eine geringere Dichte als Wasser.|w|Er besteht vor allem aus Wasserstoff und Helium. In einer riesigen Wanne würde er schwimmen.|3
Sonnenlicht braucht gut acht Minuten bis zur Erde.|w|Du siehst die Sonne also immer so, wie sie vor acht Minuten war.|1
Der Uranus rollt quasi auf der Seite um die Sonne.|w|Seine Achse ist um fast 98 Grad gekippt.|3
Auch der Jupiter hat Ringe.|w|Sie sind sehr dünn und dunkel, deshalb sieht man sie kaum.|2
Im luftleeren Weltraum breitet sich kein Schall aus.|w|Schall braucht einen Stoff, der schwingen kann.|1
Die Chinesische Mauer kann man vom Mond aus mit bloßem Auge sehen.|f|Dafür ist sie viel zu schmal. Aus dieser Entfernung erkennt man keine Bauwerke.|1
Der Mond hat eine Seite, die nie Sonnenlicht abbekommt.|f|Er hat eine Rückseite, die wir nie sehen. Die bekommt aber genauso viel Sonne.|2
Der Polarstern ist der hellste Stern am Nachthimmel.|f|Der hellste ist der Sirius. Der Polarstern steht nur praktisch genau im Norden.|2
Im Sommer ist es bei uns warm, weil die Erde dann näher an der Sonne ist.|f|Es liegt an der Neigung der Erdachse. Am nächsten ist die Erde der Sonne Anfang Januar.|2
Sternschnuppen sind Sterne, die vom Himmel fallen.|f|Es sind kleine Staubkörner, die in der Atmosphäre verglühen.|1
Der Pluto zählt heute als neunter Planet.|f|Seit 2006 gilt er als Zwergplanet.|1
Die Sonne ist der größte Stern der Milchstraße.|f|Sie ist eher mittelgroß. Manche Sterne haben den tausendfachen Durchmesser.|2
Ein Lichtjahr ist eine Zeiteinheit.|f|Es ist eine Entfernung: die Strecke, die Licht in einem Jahr zurücklegt.|1
Auf der Raumstation schwebt man, weil es dort keine Schwerkraft mehr gibt.|f|Die Schwerkraft ist dort fast so stark wie am Boden. Die Station befindet sich im ständigen freien Fall.|3
Die Mondphasen entstehen durch den Schatten der Erde.|f|Wir sehen nur unterschiedlich viel von der Seite, die gerade von der Sonne beleuchtet wird.|3`) },
  { id: 'erde', name: 'Länder & Erde', items: L(`
Australien ist breiter als der Mond.|w|Australien misst von Ost nach West rund 4000 Kilometer, der Mond knapp 3500.|3
Der tiefste See der Erde ist der Baikalsee.|w|Er ist über 1600 Meter tief und liegt in Sibirien.|2
Istanbul liegt auf zwei Kontinenten.|w|Der Bosporus trennt den europäischen vom asiatischen Teil.|1
Kanada hat die längste Küstenlinie aller Länder.|w|Die unzähligen Inseln und Buchten im Norden machen den Unterschied.|2
Die Antarktis gilt als Wüste.|w|Dort fällt so wenig Niederschlag, dass sie als Kältewüste zählt.|2
Die Donau fließt durch vier Hauptstädte.|w|Wien, Bratislava, Budapest und Belgrad.|2
Der Vatikan ist der kleinste Staat der Welt.|w|Er ist nicht einmal einen halben Quadratkilometer groß.|1
Das Ufer des Toten Meeres liegt tiefer als der Meeresspiegel.|w|Es liegt rund 400 Meter darunter.|1
Der Amazonas führt mehr Wasser als jeder andere Fluss.|w|Er liefert etwa ein Fünftel allen Flusswassers, das im Meer ankommt.|2
Die Zugspitze ist der höchste Berg Deutschlands.|w|Sie ist 2962 Meter hoch.|1
Sydney ist die Hauptstadt von Australien.|f|Die Hauptstadt ist Canberra.|1
Vom Fuß bis zum Gipfel gemessen ist der Mount Everest der höchste Berg der Erde.|f|Der Mauna Kea auf Hawaii ist vom Meeresboden aus gemessen höher.|2
Afrika ist der größte Kontinent.|f|Asien ist deutlich größer.|1
Der Bodensee liegt vollständig in Deutschland.|f|Auch Österreich und die Schweiz liegen an seinem Ufer.|1
Die Hauptstadt von Kanada ist Toronto.|f|Es ist Ottawa. Toronto ist nur die größte Stadt.|1
Grönland ist in Wirklichkeit größer als Afrika.|f|Afrika ist rund vierzehnmal so groß. Viele Weltkarten verzerren den Norden.|2
Der Rhein entspringt in Deutschland.|f|Er entspringt in den Schweizer Alpen.|2
Der Nil mündet ins Rote Meer.|f|Er mündet ins Mittelmeer.|2
Direkt am Äquator liegt nirgends Schnee.|f|Der Vulkan Cayambe in Ecuador trägt genau dort einen Gletscher.|3
Island ist Mitglied der Europäischen Union.|f|Island ist nicht in der EU, macht aber im Europäischen Wirtschaftsraum mit.|2
Rio de Janeiro ist die Hauptstadt von Brasilien.|f|Die Hauptstadt ist Brasília.|1`) },
  { id: 'geschichte', name: 'Geschichte', items: L(`
Früher gab es bei Olympischen Spielen auch Medaillen für Kunst.|w|Von 1912 bis 1948 wurden zum Beispiel Malerei, Musik und Literatur prämiert.|3
In Oxford wurde schon gelehrt, bevor das Aztekenreich entstand.|w|Unterricht in Oxford gab es um 1100. Die Aztekenhauptstadt wurde erst um 1325 gegründet.|3
Kleopatra lebte zeitlich näher an der Mondlandung als am Bau der Cheops-Pyramide.|w|Die Pyramide war bei ihrer Geburt schon rund 2500 Jahre alt.|2
Der Eiffelturm sollte ursprünglich nach 20 Jahren wieder abgebaut werden.|w|Als Funkmast machte er sich dann unentbehrlich.|2
Bei der Kalenderreform 1582 wurden zehn Tage einfach übersprungen.|w|Auf den 4. Oktober folgte direkt der 15. Oktober.|3
Im alten Rom wurde Urin zum Wäschewaschen benutzt.|w|Das enthaltene Ammoniak löst Fett und Schmutz.|2
Wikinger waren rund 500 Jahre vor Kolumbus in Amerika.|w|In Neufundland wurden die Reste ihrer Siedlung ausgegraben.|1
Im Mittelalter wurden auch Tiere vor Gericht gestellt.|w|Es gibt Akten über Prozesse gegen Schweine, Mäuse und Käfer.|2
In Asien druckte man schon vor Gutenberg mit beweglichen Lettern.|w|In China und Korea geschah das Jahrhunderte früher.|2
Schon die alten Römer hatten Fußbodenheizungen.|w|Heiße Luft strömte durch Hohlräume unter dem Boden.|1
Wikinger trugen Helme mit Hörnern.|f|Dafür gibt es keine Funde. Die Hörner sind eine Erfindung viel späterer Zeit.|1
Napoleon war für seine Zeit auffallend klein.|f|Er war etwa so groß wie der Durchschnitt. Verwirrung stiftete wohl das französische Längenmaß.|2
Im Mittelalter hielten die meisten Gelehrten die Erde für eine Scheibe.|f|Dass die Erde eine Kugel ist, war unter Gebildeten längst bekannt.|2
Albert Einstein war in der Schule schlecht in Mathe.|f|Er war in Mathematik sehr gut.|2
Im alten Rom endete jeder Gladiatorenkampf mit einem Toten.|f|Ausgebildete Kämpfer waren teuer. Viele Unterlegene kamen mit dem Leben davon.|2
Der Hundertjährige Krieg dauerte genau hundert Jahre.|f|Er zog sich von 1337 bis 1453, also 116 Jahre.|2
Die Berliner Mauer stand ungefähr 50 Jahre lang.|f|Sie stand 28 Jahre, von 1961 bis 1989.|1
Kolumbus wollte vor allem beweisen, dass die Erde rund ist.|f|Er suchte einen Seeweg nach Asien. Dass die Erde rund ist, wusste man.|2
Das Brandenburger Tor wurde erst nach dem Zweiten Weltkrieg gebaut.|f|Es steht schon seit 1791.|1
Gutenberg hat das Papier erfunden.|f|Papier kommt aus China und war lange vor ihm bekannt.|1
Der erste Mensch im Weltraum war Neil Armstrong.|f|Das war 1961 Juri Gagarin. Armstrong betrat 1969 als Erster den Mond.|1`) },
  { id: 'alltag', name: 'Essen & Alltag', items: L(`
Bananen sind botanisch gesehen Beeren.|w|Die ganze Frucht wächst aus einem Fruchtknoten und hat die Samen innen.|2
Erdbeeren sind botanisch gesehen keine Beeren.|w|Sie sind Sammelnussfrüchte: Die gelben Körnchen außen sind die eigentlichen Früchte.|2
Die Erdnuss ist eine Hülsenfrucht.|w|Sie ist näher mit Erbsen und Bohnen verwandt als mit Walnüssen.|1
Echte weiße Schokolade kommt ganz ohne Kakaomasse aus.|w|Sie enthält Kakaobutter, Milch und Zucker, aber keine braune Kakaomasse.|2
Was bei uns als Wasabi serviert wird, ist oft gefärbter Meerrettich.|w|Echter Wasabi ist schwer anzubauen und teuer.|2
Äpfel schwimmen im Wasser, weil viel Luft in ihnen steckt.|w|Etwa ein Viertel des Apfels besteht aus Luft.|1
Rhabarber zählt botanisch zum Gemüse.|w|Man isst die Blattstiele, nicht eine Frucht.|2
Ananas wachsen an einer Pflanze dicht über dem Boden.|w|Jede Pflanze trägt eine Ananas auf einem kräftigen Stiel.|2
Vanille stammt von einer Orchidee.|w|Die Schoten sind die Früchte der Gewürzvanille.|2
Safran sind die getrockneten Fäden aus der Blüte eines Krokus.|w|Jede Blüte liefert nur drei Fäden, darum ist er so teuer.|2
Wer viele Möhren isst, kann im Dunkeln deutlich besser sehen.|f|Vitamin A hilft nur, wenn man einen Mangel hat. Nachtsicht gibt es davon nicht.|1
Spinat enthält außergewöhnlich viel Eisen.|f|Er enthält ordentlich Eisen, aber keine Rekordmengen. Linsen zum Beispiel liefern mehr.|2
Ein Löffel im Flaschenhals hält die Kohlensäure im Sprudel.|f|Nur ein dichter Deckel und Kälte helfen. Der Löffel bewirkt praktisch nichts.|2
Salz sorgt dafür, dass Nudelwasser schneller kocht.|f|Salzwasser kocht sogar erst bei etwas höherer Temperatur.|2
Braune Eier sind gesünder als weiße.|f|Die Schalenfarbe sagt nichts über den Inhalt. Sie hängt von der Hühnerrasse ab.|1
Kaffeebohnen sind Hülsenfrüchte.|f|Es sind die Samen einer kirschähnlichen Steinfrucht.|2
Alte Kirchenfenster sind unten dicker, weil Glas langsam nach unten fließt.|f|Das Glas wurde von Anfang an ungleich dick hergestellt. Bei Raumtemperatur fließt es nicht messbar.|3
Essen, das weniger als fünf Sekunden am Boden lag, nimmt keine Keime auf.|f|Keime gehen sofort über. Längeres Liegen macht es nur schlimmer.|1
Tomaten sind botanisch gesehen keine Früchte.|f|Die Tomate ist eine Frucht, botanisch sogar eine Beere.|1
Die Kiwi stammt ursprünglich aus Neuseeland.|f|Sie kommt aus China. Neuseeland hat sie berühmt gemacht.|2
Mikrowellen machen Essen radioaktiv.|f|Die Wellen erwärmen nur. Radioaktiv wird dabei nichts.|1`) },
  { id: 'technik', name: 'Physik & Technik', items: L(`
Wasser dehnt sich beim Gefrieren aus.|w|Deshalb platzen volle Flaschen im Gefrierfach.|1
Diamanten bestehen aus reinem Kohlenstoff.|w|Derselbe Stoff steckt auch in Bleistiftminen, nur anders angeordnet.|1
Quecksilber ist ein Metall, das bei Zimmertemperatur flüssig ist.|w|Es erstarrt erst bei knapp minus 39 Grad.|1
Ein Blitz ist um ein Vielfaches heißer als die Oberfläche der Sonne.|w|Die Luft im Blitzkanal erreicht rund 30 000 Grad.|2
Der Eiffelturm ist im Sommer ein Stück höher als im Winter.|w|Das Eisen dehnt sich bei Hitze aus, es sind einige Zentimeter.|2
Bei minus 40 Grad zeigen Celsius und Fahrenheit dieselbe Zahl.|w|Nur an diesem Punkt treffen sich die beiden Skalen.|3
Schall ist im Wasser schneller unterwegs als in der Luft.|w|Im Wasser ist er gut viermal so schnell.|2
Gold lässt sich dünner hämmern als ein Blatt Papier.|w|Blattgold ist weniger als ein Tausendstel Millimeter dick.|2
Das Wort Roboter stammt aus einem tschechischen Theaterstück.|w|Karel Čapek brachte es 1920 in Umlauf. Es kommt vom Wort für Fronarbeit.|3
Der Flugschreiber, die sogenannte Blackbox, ist auffällig orange.|w|So findet man ihn in Trümmern leichter.|2
Ein Blitz schlägt nie zweimal an derselben Stelle ein.|f|Hohe Gebäude werden sogar immer wieder getroffen.|1
Die Luft besteht zum größten Teil aus Sauerstoff.|f|Rund 78 Prozent sind Stickstoff, nur etwa 21 Prozent Sauerstoff.|2
Ohne Luft fällt ein Hammer schneller als eine Feder.|f|Im Vakuum fallen beide genau gleich schnell.|2
Magnete ziehen alle Metalle an.|f|Aluminium, Kupfer und Gold lassen sie zum Beispiel kalt.|1
Eine Münze, die von einem Hochhaus fällt, kann einen Menschen erschlagen.|f|Der Luftwiderstand bremst sie stark. Es tut höchstens weh.|2
Diamanten kann man nicht zerbrechen.|f|Sie sind extrem hart, aber ein gezielter Schlag kann sie spalten.|2
Chemisch reines Wasser leitet Strom besonders gut.|f|Ganz reines Wasser leitet kaum. Erst gelöste Stoffe machen es leitfähig.|3
Moderne Handyakkus muss man vor dem Laden immer ganz leer machen.|f|Lithium-Akkus mögen völlige Entladung nicht. Zwischendurch laden ist besser.|2
Die QWERTZ-Tastatur legt die häufigsten Buchstaben unter die stärksten Finger.|f|Die Anordnung stammt von der Schreibmaschine und ist dafür keineswegs ideal.|3
Internet und World Wide Web sind genau dasselbe.|f|Das Web ist nur einer von vielen Diensten im Internet, so wie E-Mail ein anderer ist.|2`) },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: L(`
Bei Rentieren tragen auch die Weibchen ein Geweih.|w|Das ist unter Hirscharten eine große Ausnahme.|2
Der Weihnachtsstern, die Pflanze, stammt ursprünglich aus Mexiko.|w|Er ist frostempfindlich und mag es warm.|2
Das Lied „Stille Nacht“ erklang zum ersten Mal in Deutschland.|f|Die Uraufführung war 1818 in Oberndorf bei Salzburg, also in Österreich.|2
Schneeflocken wachsen typischerweise mit acht Ecken.|f|Ihre Grundform ist sechseckig.|1
Der Adventskranz wurde in Hamburg erfunden.|w|Der Theologe Johann Hinrich Wichern stellte 1839 den ersten in einem Kinderheim auf.|3
Die ersten Christbaumkugeln waren aus Kunststoff.|f|Sie wurden aus Glas geblasen.|1
Der heilige Nikolaus geht auf einen Bischof aus der heutigen Türkei zurück.|w|Er wirkte in Myra, an der heutigen türkischen Südküste.|2
Das erste Lametta war aus Papier.|f|Früher bestand es aus dünnem Metall, das wie Eiszapfen glitzern sollte.|2`) },
  { id: 'sommer', name: 'Sommer', saison: 'sommer', items: L(`
Wassermelonen bestehen zu mehr als 90 Prozent aus Wasser.|w|Der Name ist also ehrlich.|1
Auch bei bedecktem Himmel kann man einen Sonnenbrand bekommen.|w|Ein großer Teil der UV-Strahlung dringt durch die Wolken.|1
Quallen haben kein Gehirn.|w|Sie kommen mit einem einfachen Nervennetz aus.|2
Bei Stechmücken stechen nur die Weibchen.|w|Sie brauchen das Blut für ihre Eier.|2
Die Hundstage sind nach einem Stern benannt.|w|Gemeint ist der Sirius im Sternbild Großer Hund.|3
Salzwasser gefriert schon bei höheren Temperaturen als Süßwasser.|f|Salz senkt den Gefrierpunkt. Meerwasser gefriert erst bei knapp minus 2 Grad.|2
Sand besteht immer aus zerriebenen Muscheln.|f|Meist sind es vor allem Körnchen aus Quarz.|2
Eiswürfel schwimmen, weil Eis dichter ist als Wasser.|f|Eis ist weniger dicht als Wasser, darum schwimmt es.|2`) },
];
