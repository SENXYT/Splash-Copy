/* Alle Figuren sind frei erfunden. "Name|Einzeiler|Preis" */
export interface Figur { n: string; s: string; p: number }
const L = (t: string): Figur[] => t.trim().split('\n').map(z => { const [n, s, p] = z.split('|'); return { n, s, p: Number(p) }; });
export const MAERKTE: Record<string, Figur[]> = {
ueberleben: L(`
Försterin Gundula|Kennt jeden Baum beim Vornamen.|8
Der Vorratsmeister|Hat seit Jahren Dosen im Keller.|7
Schlosser Fiete|Kriegt jede Tür auf, auch die offene.|6
Notärztin Rieke|Bleibt ruhig, selbst beim Formular.|9
Die Funkerin|Empfängt Sender, die es nicht gibt.|5
Barrikaden-Bernd|Baut aus jedem Sofa eine Festung.|6
Sprinter Kalle|Schnell weg, selten zurück.|3
Die Lagerfeuerfrau|Macht Feuer und danach Stockbrot.|4
Kartenleser Udo|Hält die Karte mit Überzeugung falsch herum.|1
Gärtner Mirko|Erntet Radieschen in 24 Tagen.|4
Der Optimist|Findet, es könnte schlimmer sein.|1
Wachhund Keks|Bellt zuverlässig, meistens grundlos.|3
Die Mechanikerin|Bringt alles zum Laufen außer Gespräche.|8
Nachtwächter Ole|Schläft nie, gähnt aber immer.|5
Plan-B-Petra|Hat auch für Plan B einen Plan B.|7
Trommler Jupp|Gute Laune, schlechte Tarnung.|2`),
wildnis: L(`
Fährtenleserin Ylva|Erkennt am Abdruck, wer es eilig hatte.|8
Zeltaufbauer Timo|Zwei Minuten, keine Stange übrig.|5
Pilzprofi Waltraud|Sagt lieber dreimal Nein.|6
Der Kompassmensch|Zeigt auch ohne Kompass nach Norden.|7
Kletterin Jara|Ist schon oben, während ihr noch überlegt.|7
Angler Hinnerk|Erzählt von Fischen, die niemand sah.|2
Die Knotenkönigin|Ihre Knoten halten bis ins nächste Jahr.|4
Träger Bruno|Schleppt alles, auch eure Ausreden.|6
Vogelstimmen-Vera|Antwortet jeder Amsel.|1
Rucksack-Rolf|Hat ein Sieb dabei. Warum auch immer.|3
Die Wetterfühlige|Ihr Knie meldet Regen an.|3
Höhlenkenner Ferdi|Mag es dunkel und hallend.|4
Sanitäterin Imke|Pflaster in vierzig Größen.|8
Floßbauer Severin|Schwimmt fast immer.|5
Die Sternguckerin|Findet nachts den Heimweg, tagsüber nicht.|2
Überlebenskoch Janosch|Macht aus Brennnesseln Abendessen.|9`),
kueche: L(`
Konditorin Amelie|Zuckerrosen ohne Zittern.|9
Teigkneter Vito|Arme wie ein Rührgerät.|5
Die Frühaufsteherin|Um vier schon gesprächig.|4
Soßenmeister Pierrot|Probiert, nickt, probiert noch mal.|8
Spüler Kuno|Der wahre Held, nie gefragt.|3
Gewürzhändlerin Samira|Weiß, was fehlt, bevor du kochst.|7
Grillmeister Heiko|Gibt die Zange niemals ab.|4
Die Resteretterin|Zaubert aus nichts ein Menü.|7
Salzstreuer-Sven|Meint es immer zu gut.|1
Kellnerin Dilara|Trägt neun Teller und merkt sich alles.|6
Der Vorkoster|Kommt nur zum Essen.|1
Bäckermeister Alois|Sein Brot hat Fans.|8
Eisdielen-Enzo|Stapelt Kugeln gegen jede Physik.|6
Die Küchenuhr Hanne|Nichts brennt an, solange sie da ist.|5
Obstschnitzer Milan|Aus der Melone wird ein Schwan.|3
Azubi Flo|Motiviert, aber wo ist das Mehl?|2`),
bau: L(`
Polierin Brigitte|Ein Blick, und die Wand steht gerade.|9
Kranführer Aki|Setzt ein Klavier auf eine Briefmarke.|8
Fliesenleger Marek|Fugen wie mit dem Lineal.|6
Die Elektrikerin|Weiß, welche Sicherung wohin gehört.|7
Hammer-Hugo|Für ihn ist alles ein Nagel.|3
Malerin Fabienne|Abkleben? Braucht sie nicht.|5
Der Zollstock-Zeuge|Misst alles dreimal, baut nie.|1
Schreiner Ansgar|Leimt Dinge, die ewig halten.|7
Gerüstbauerin Ronja|Schwindelfrei und gut gelaunt.|6
Baustellenradio Rudi|Macht Musik und Pause.|2
Die Statikerin|Rechnet, ob das hält. Meist: nein.|8
Schubkarren-Schorsch|Fährt Schutt mit Stil.|4
Klempner Nevio|Findet das Leck am Geräusch.|5
Die Bauleiterin|Drei Telefone, null Panik.|9
Praktikant Lasse|Holt gerade die Wasserwaage. Seit Dienstag.|2
Dachdeckerin Swea|Arbeitet da, wo keiner stört.|4`),
buero: L(`
Chefsekretärin Renate|Weiß alles, sagt wenig.|9
Der Druckerflüsterer|Papierstau? Er streichelt das Gerät.|8
Tabellen-Tanja|Macht aus Chaos Spalten.|7
Meeting-Manfred|Fasst zusammen, was keiner gesagt hat.|2
Die Kaffeeköchin|Ohne sie beginnt kein Montag.|5
Praktikantin Lio|Googelt heimlich jedes Kürzel.|1
IT-Iwan|Hast du es schon neu gestartet?|8
Ideen-Ida|Zwölf Vorschläge, zwei davon gut.|5
Der Aktenschrank-Kenner|Findet den Zettel von 2009.|4
Kuchen-Kerstin|Hat immer jemandes Geburtstag.|3
Verhandler Cosmo|Kriegt Rabatt auf Rabatt.|7
Die Ruhige am Fenster|Erledigt alles, während ihr redet.|9
Pflanzen-Paul|Gießt, also bleibt er.|1
Präsentations-Pia|Folien mit Applausgarantie.|6
Feierabend-Fred|Jacke schon um halb fünf an.|2
Die Terminjägerin|Niemand entkommt ihrem Kalender.|6`),
schule: L(`
Streberin Mathilde|Hausaufgaben schon für nächstes Jahr.|8
Klassenclown Benno|Rettet jede Stunde, außer Mathe.|3
Hausmeister Kowalski|Besitzt den Schlüssel zu allem.|9
Die Spickzettel-Poetin|Schreibt klein, merkt sich alles.|4
Turnbeutel-Vergesser Nils|Kommt barfuß, gewinnt trotzdem.|2
Vertretungslehrer Rost|Zeigt einfach einen Film.|5
AG-Leiterin Sunita|Hat für alles eine Arbeitsgemeinschaft.|6
Der Pausenhändler|Tauscht Brote gegen Gefallen.|5
Sitznachbarin Juna|Hat immer einen zweiten Stift.|4
Die Schulsprecherin|Redet, bis es Hitzefrei gibt.|7
Physiklehrer Brandt|Es knallt, aber mit Absicht.|6
Kioskfrau Ursel|Kennt jedes Geheimnis und jeden Preis.|7
Der Zuspätkommer|Ausreden in Romanlänge.|1
Bibliothekarin Frau Still|Ein Blick, und es ist leise.|8
Tafelmaler Enis|Kreidekunst vor der ersten Stunde.|2
Direktorin Ammer|Unterschreibt, was ihr braucht.|9`),
weltraum: L(`
Kapitänin Vega Sturm|War schon hinter dem Mond falsch abgebogen.|9
Bordingenieur Plonk|Repariert mit Kaugummi und Würde.|7
Robo-Butler R-7|Serviert Tee in der Schwerelosigkeit.|6
Sternenkartografin Nova|Kennt jede Abkürzung durch den Nebel.|8
Der Luftschleusen-Lars|Drückt gern Knöpfe.|1
Gärtnerin Orbit-Olga|Züchtet Tomaten ohne oben und unten.|5
Funker Zisch|Spricht fließend Rauschen.|4
Außerirdische Austauschschülerin|Findet Socken faszinierend.|3
Mondfahrer Gustl|Parkt überall, auch im Krater.|4
Die Navigationskatze|Liegt stets auf der richtigen Taste.|2
Bordärztin Stern|Heilt Raumkrankheit mit Zwieback.|7
Kadett Piet|Zum ersten Mal höher als das Dach.|2
Antriebsflüsterin Juno|Der Motor hört nur auf sie.|8
Der Schlafkapsel-Profi|Meldet sich in zwanzig Jahren.|1
Diplomat Quirin|Gibt jedem Tentakel die Hand.|6
Meteoritensammlerin Elif|Bringt Steine mit, sehr viele.|3`),
see: L(`
Steuerfrau Hanna Flut|Hält Kurs, auch in der Badewanne.|8
Smutje Brösel|Eintopf, jeden Tag anders gleich.|5
Ausguck Krümel|Ruft Land, wenn es eine Wolke ist.|2
Die Schatzkartenmalerin|Ihre Kreuze stimmen fast immer.|7
Papagei Admiral|Verrät alles, was er hört.|3
Taucher Ozzy|Bleibt unten, bis er Hunger hat.|6
Segelflickerin Marit|Näht gegen jeden Sturm.|5
Der Seekranke|Sehr ehrlich, sehr grün.|1
Kanonen-Konrad|Schießt Konfetti, aus Prinzip.|4
Wettergreis Jansen|Sein Holzbein juckt vor Sturm.|7
Schiffsjunge Tjark|Schrubbt und träumt.|2
Kapitän Rotbart der Höfliche|Entert nur mit Anmeldung.|9
Die Rudermeisterin|Allein so schnell wie zehn.|8
Flaschenpost-Fine|Antwortet jeder Welle schriftlich.|1
Zimmermann Planke|Stopft Lecks mit links.|6
Delfinfreund Luca|Holt Hilfe mit Pfeifen.|4`),
zirkus: L(`
Seiltänzerin Mirabell|Geht geradeaus, sogar nach Kettenkarussell.|8
Jongleur Fipps|Jongliert alles, was nicht festgenagelt ist.|5
Die Direktorin Pompadour|Ihr Tusch kommt immer pünktlich.|9
Clown Traurigkeit|Lacht erst nach Feierabend.|3
Feuerkünstlerin Ember|Macht Eindruck und Rauchmelder wach.|7
Der Kartenkünstler|Deine Karte liegt in seinem Schuh.|6
Kassiererin Trude|Zählt Münzen schneller als Licht.|4
Trampolin-Toni|Kommt meistens wieder runter.|4
Ansagerin Lola Laut|Braucht kein Mikrofon.|6
Zeltnäher Ambros|Ohne ihn regnet es auf die Nummer.|3
Einradfahrer Pino|Kann nicht stehen bleiben.|2
Die Bauchrednerin|Ihre Socke hat eigene Meinungen.|5
Entfesselungskünstler Kazim|Kommt aus jedem Schlafsack.|7
Popcorn-Paula|Der Duft verkauft die Karten.|1
Lichttechniker Sam|Trifft mit dem Scheinwerfer jede Nase.|2
Akrobatenfamilie Salto|Zu fünft, aber preislich eine.|9`),
band: L(`
Sängerin Cleo Nacht|Hält den Ton bis zum Nachschlag.|9
Schlagzeuger Wumms|Trommelt auch beim Zähneputzen.|6
Bassistin Tiefe Tina|Sagt wenig, wummert viel.|7
Gitarrist Solo-Sebi|Sein Solo ist noch nicht fertig.|4
Die Triangel-Spezialistin|Ein Schlag, perfekt getimt.|1
Keyboarder Orgel-Otto|Hat 300 Sounds und nutzt zwei.|3
Tontechnikerin Mo|Rettet, was zu retten ist.|8
Roadie Matze|Trägt Boxen und alle Sorgen.|4
Songschreiber Elia|Reimt Herz auf Fernwärme.|6
Managerin Frau Gold|Bucht euch sogar beim Gartenfest.|7
Akkordeon-Oma Friedl|Spielt alles, auch Techno.|8
Blockflöten-Bodo|Mutig. Sehr mutig.|1
Die Background-Zwillinge|Doppelter Schubidu.|5
Plakatmalerin Yuna|Eure Band sieht endlich aus wie eine.|3
Tänzer Glitzer-Gino|Spielt nichts, rettet die Show.|2
Der Notenleser|Als Einziger. Unheimlich.|5`),
fantasy: L(`
Zauberin Morwenna|Ihre Sprüche reimen sich meistens.|9
Ritter Kunibert|Rüstung poliert, Mut auf Anfrage.|4
Bogenschützin Lind|Trifft den Apfel und entschuldigt sich.|8
Der Hofnarr|Sagt als Einziger die Wahrheit.|3
Zwergenschmied Brumm|Haut zu, bis es glänzt.|7
Kräuterhexe Salbei|Hat gegen alles einen Tee.|6
Knappe Oswin|Trägt das Schwert, meist richtig herum.|2
Kleiner Drache Funke|Niest gelegentlich Flammen.|8
Barde Klimperich|Besingt euch, ob ihr wollt oder nicht.|2
Die Kartenkundige|Weiß, wo der Sumpf anfängt.|5
Riese Gutmut|Stark, freundlich, passt durch keine Tür.|7
Sprechender Spiegel|Ehrlich bis zur Unhöflichkeit.|3
Elfenbotin Aira|Schneller als jedes Gerücht.|6
Frosch mit Krone|Behauptet, er sei mal jemand gewesen.|1
Orakel Oma Runa|Sieht alles, außer ihre Brille.|5
Troll Gregor|Hütet Brücken und Gefühle.|4`),
agenten: L(`
Agentin Amsel|Verschwindet mitten im Satz.|9
Codeknacker Ferenc|Löst Kreuzworträtsel rückwärts.|7
Verkleidungsprofi Ulla|War gestern noch euer Briefträger.|8
Fahrer Konstantin|Parkt rückwärts, lautlos.|5
Der Schleicher|Knarzende Dielen schweigen bei ihm.|6
Tüftlerin Dr. Zange|Baut Spione aus Kugelschreibern.|8
Ablenker Freddy|Fällt hin, wenn es nötig ist.|3
Die Lauscherin|Hört Flüstern durch drei Wände.|6
Planer Professor Kreide|Hat alles an die Tafel gemalt.|7
Taube Berta|Überbringt Nachrichten, irgendwann.|1
Doppelgänger Dario|Sieht irgendwem immer ähnlich.|4
Die Unauffällige|Ihr kennt sie schon. Nur wisst ihr es nicht.|9
Sonnenbrillen-Sepp|Trägt sie auch nachts. Problem.|1
Kletterkünstler Nuno|Nimmt nie die Tür.|5
Zeitansagerin Tick|Jede Sekunde sitzt.|2
Maulwurf Manni|Gräbt Tunnel, fragt später wohin.|4`),
sport: L(`
Torfrau Kralle|Hält Bälle und Versprechen.|8
Dauerläufer Jannis|Merkt erst bei Kilometer 30 etwas.|6
Trainerin Schleifer|Noch eine Runde. Und noch eine.|9
Ersatzbank-Erwin|Bereit, seit Jahren.|1
Sprunggenie Amara|Landet, wann sie will.|8
Die Schiedsrichterin|Pfeift auch beim Abendessen.|4
Kraftpaket Ragnar|Öffnet jedes Gurkenglas.|5
Tischtennis-Opa Heinz|Dreht Bälle um Ecken.|7
Maskottchen Zottel|Schwitzt für die Stimmung.|2
Taktikfuchs Leyla|Hat den Spielzug auf der Serviette.|7
Wasserträger Ole|Niemand verdurstet.|2
Skaterin Flick|Bremsen ist für andere.|5
Der Schönwettersportler|Bei Niesel raus.|1
Schwimmerin Delfine Kurz|Unter Wasser zu Hause.|6
Physio Fatih|Knetet Krämpfe weg.|4
Fanblock-Frieda|Allein so laut wie hundert.|3`),
tiere: L(`
Elefantin Erna|Vergisst nichts, auch nicht euch.|9
Schlauer Fuchs Kasimir|Hat die Abkürzung und eine Ausrede.|7
Eichhörnchen Flitz|Versteckt alles, findet die Hälfte.|2
Hütehündin Bella|Hält die Gruppe zusammen.|8
Faultier Friedbert|Kommt an. Irgendwann.|1
Rabe Corvin|Klaut Glänzendes mit Verstand.|6
Biberin Berta|Baut in einer Nacht einen Damm.|7
Gans Gisela|Die Sicherheitsabteilung.|5
Oktopus Octavia|Acht Aufgaben gleichzeitig.|9
Esel Egon|Trägt viel, diskutiert jedes Mal.|4
Glühwürmchen-Trupp|Licht ohne Stromrechnung.|3
Katze Majestät|Hilft, wenn ihr passt.|3
Igel Ingo|Verteidigung durch Zusammenrollen.|2
Brieftaube Paula|Findet immer zurück.|4
Bärin Brunhilde|Stark, sanft, Winterpause beachten.|8
Ameisenkolonne|Klein, aber sehr viele.|6`),
};
/** Aushilfen: vergrößern den offenen Markt, wenn viele Parteien um Karten streiten. */
export const AUSHILFEN: Figur[] = L(`
Nachbar mit der Leiter|Leiht alles, erzählt dabei alles.|3
Cousine auf Besuch|Macht mit, weil ihr langweilig ist.|2
Der Mann vom Kiosk|Hat Batterien und Rat.|4
Tante Organisation|Listen, Klemmbrett, Butterbrote.|5
Ein sehr netter Fremder|Keiner weiß, wie er heißt.|1
Schwager Holger|Kennt da jemanden.|2
Die Babysitterin|Schreckt nichts mehr.|5
Opa mit Werkzeuggürtel|Früher war das stabiler.|4
Hobbyfotografin Lu|Hält alles fest, hilft selten.|2
Der Freiwillige|Hand oben, Plan unten.|1
Postbotin Gabi|Kennt jede Ecke und jeden Hund.|3
Ein Karton voller Kabel|Irgendeins davon passt.|1`);
