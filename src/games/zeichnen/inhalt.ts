import type { Paket } from '../../core/types';
/** Ein zeichenbarer Begriff. d bestimmt auch die Punkte (1 bis 3). */
export interface Begriff { w: string; d: 1 | 2 | 3 }
/** Drei Zeilen je Kategorie: leicht; mittel; schwer. */
const L = (...stufen: string[]): Begriff[] => stufen.flatMap((s, i) => s.split(',').map(w => ({ w: w.trim(), d: (i + 1) as 1 | 2 | 3 })));
export const pakete: Paket<Begriff>[] = [
  { id: 'tiere', name: 'Tiere', items: L(
    'Katze, Fisch, Schnecke, Elefant, Giraffe, Schlange, Maus, Ente, Schwein, Igel, Spinne, Schmetterling, Frosch, Hase',
    'Pinguin, Krokodil, Eule, Känguru, Krake, Fledermaus, Seepferdchen, Flamingo, Hummer, Eichhörnchen, Kamel, Pfau, Biber, Maulwurf',
    'Chamäleon, Ameisenbär, Faultier, Stinktier, Glühwürmchen, Einsiedlerkrebs, Pelikan, Kugelfisch') },
  { id: 'essen', name: 'Essen und Trinken', items: L(
    'Apfel, Banane, Pizza, Eis am Stiel, Käse, Karotte, Kirsche, Ei, Brezel, Torte, Erdbeere, Pilz, Wassermelone',
    'Spiegelei, Hotdog, Ananas, Brokkoli, Zuckerwatte, Popcorn, Sushi, Croissant, Teekanne, Döner, Pfannkuchenstapel, Lutscher',
    'Fondue, Müsli, Suppenkelle mit Buchstabensuppe, Knäckebrot, Bratwurststand, Popcornmaschine, Obstsalat') },
  { id: 'dinge', name: 'Dinge', items: L(
    'Regenschirm, Brille, Schlüssel, Uhr, Lampe, Stuhl, Buch, Ballon, Leiter, Schere, Tasse, Hut, Kerze, Besen',
    'Zahnbürste, Staubsauger, Rucksack, Kompass, Mausefalle, Gießkanne, Wäscheklammer, Fernglas, Sanduhr, Toaster, Hängematte, Bügeleisen, Magnet, Föhn',
    'Reißverschluss, Thermometer, Dosenöffner, Fliegenklatsche, Nussknacker, Büroklammer, Wasserwaage, Kuckucksuhr, Feuerlöscher') },
  { id: 'unterwegs', name: 'Fahrzeuge und Orte', items: L(
    'Auto, Fahrrad, Flugzeug, Haus, Zelt, Boot, Zug, Rakete, Brücke, Berg, Insel, Kirche, Traktor',
    'Leuchtturm, Windmühle, Hubschrauber, Ampel, Roller, Burg, U-Boot, Riesenrad, Vulkan, Iglu, Seilbahn, Zebrastreifen, Feuerwehrauto',
    'Tankstelle, Flughafen, Parkhaus, Waschstraße, Baustelle, Fahrstuhl, Autobahnkreuz, Bahnhofshalle') },
  { id: 'natur', name: 'Natur und Wetter', items: L(
    'Sonne, Mond, Stern, Baum, Blume, Wolke, Regen, Blitz, Schneemann, Regenbogen, Kaktus, Welle, Feuer',
    'Tornado, Wasserfall, Höhle, Palme, Lagerfeuer, Pfütze, Eisberg, Vogelnest, Sonnenblume, Kleeblatt, Spinnennetz, Tannenzapfen',
    'Ebbe, Nebel, Erdbeben, Lawine, Sonnenfinsternis, Jahresringe, Wüstenoase, Echo im Tal') },
  { id: 'aktion', name: 'Tun und Machen', items: L(
    'schlafen, lachen, weinen, tanzen, angeln, schwimmen, kochen, lesen, rennen, winken, singen',
    'Zähne putzen, Rasen mähen, Seil springen, Fenster putzen, Drachen steigen lassen, niesen, gähnen, Tauziehen, jonglieren, Schlittschuh laufen, Luftballon aufpusten, Koffer packen',
    'verschlafen, Versteckspiel, Schluckauf, Umzug, Wackelzahn ziehen, Kettenreaktion, Sonnenbrand bekommen, Heimweh') },
  { id: 'figuren', name: 'Fantasie und Berufe', items: L(
    'Geist, Drache, Pirat, Krone, Roboter, Hexe, König, Ritter, Fee, Clown, Zauberer',
    'Meerjungfrau, Astronaut, Schornsteinfeger, Einhorn, Detektiv, Koch, Mumie, Zahnarzt, Gärtnerin, Schatzkarte, fliegender Teppich, Kristallkugel, Außerirdischer',
    'Zeitmaschine, Unsichtbarkeit, Schlafwandler, Bauchredner, Glücksbringer, Geheimagent, Dirigentin, Seifenblasenkünstler') },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: L('Tannenbaum, Geschenk, Christbaumkugel', 'Rentier, Lebkuchenhaus, Adventskranz, Schlitten', 'Weihnachtsmarkt, Krippe') },
  { id: 'silvester', name: 'Silvester', saison: 'silvester', items: L('Feuerwerk, Luftschlange', 'Glücksschwein, Hufeisen, Konfettikanone', 'Countdown, Bleigießen') },
  { id: 'ostern', name: 'Ostern', saison: 'ostern', items: L('Osterei, Küken', 'Osterhase mit Korb, Eiersuche, Narzisse', 'Frühjahrsputz, Osterfeuer') },
  { id: 'halloween', name: 'Halloween', saison: 'halloween', items: L('Kürbis, Skelett', 'Grabstein, Hexenbesen, Vampir', 'Spukschloss, Irrlicht') },
];
