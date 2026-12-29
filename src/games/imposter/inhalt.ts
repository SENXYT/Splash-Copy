import type { Paket } from '../../core/types';
/** Ein Wort mit Schwierigkeit 1-3 und einem Tipp für den Imposter (nur sichtbar, wenn eingeschaltet) */
export interface Wort { w: string; tipp: string; d: 1 | 2 | 3 }
/** "Wort|Tipp|d", ein Eintrag pro Zeile */
const L = (s: string): Wort[] => s.trim().split('\n').map(z => { const [w, tipp, d] = z.split('|').map(x => x.trim()); return { w, tipp, d: Number(d || 2) as 1 | 2 | 3 }; });
export const pakete: Paket<Wort>[] = [
  { id: 'alltag', name: 'Alltag', items: L(`
Regenschirm|Wetter|1
Zahnbürste|Bad|1
Einkaufswagen|Laden|1
Kaffeemaschine|Küche|1
Wecker|Morgen|1
Staubsauger|laut|1
Schlüsselbund|Tasche|1
Bügeleisen|heiß|2
Kühlschrank|Küche|1
Mülleimer|Geruch|1
Fahrstuhl|eng|1
Briefkasten|Post|1
Rolltreppe|Bewegung|2
Fernbedienung|Sofa|1
Wäscheklammer|klein|2
Taschenlampe|dunkel|1
Klebeband|Büro|2
Luftmatratze|Luft|2
Handtuch|nass|1
Steckdose|Wand|2
Kopfkissen|weich|1
Pfandflasche|Geld|2
Treppenhaus|Haus|2
Parkuhr|Straße|3
Nagelschere|scharf|2`) },
  { id: 'essen', name: 'Essen', items: L(`
Döner|unterwegs|1
Spaghetti|lang|1
Brezel|Teig|1
Pommes|salzig|1
Pfannkuchen|flach|1
Gurkensalat|Beilage|2
Käsefondue|Runde|2
Wassermelone|Sommer|1
Zuckerwatte|klebrig|1
Rührei|Frühstück|1
Lebkuchenherz|süß|2
Kartoffelpuffer|Fett|2
Senf|scharf|1
Popcorn|laut|1
Sauerkraut|sauer|2
Currywurst|Imbiss|1
Knoblauch|Atem|1
Waffeleis|kalt|1
Grießbrei|Kindheit|3
Spiegelei|rund|1
Müsliriegel|Rucksack|2
Rosenkohl|Streit|2
Ananas|stachelig|1
Kaugummi|kauen|1`) },
  { id: 'tiere', name: 'Tiere', items: L(`
Pinguin|kalt|1
Faultier|langsam|1
Giraffe|hoch|1
Igel|Garten|1
Papagei|bunt|1
Maulwurf|unten|1
Waschbär|Nacht|1
Oktopus|Wasser|1
Kolibri|schnell|2
Chamäleon|Farbe|1
Biber|Holz|1
Flamingo|Beine|1
Ameise|viele|1
Schildkröte|alt|1
Fledermaus|Nacht|1
Kuh|Wiese|1
Qualle|glibberig|2
Seepferdchen|klein|2
Specht|Baum|2
Regenwurm|Erde|1
Erdmännchen|Gruppe|2
Hamster|Backen|1
Stinktier|Abstand|1`) },
  { id: 'orte', name: 'Orte', items: L(`
Leuchtturm|Küste|1
Freibad|Sommer|1
Flughafen|warten|1
Bibliothek|leise|1
Zahnarztpraxis|Angst|1
Baumarkt|groß|1
Achterbahn|Höhe|1
Sauna|heiß|1
Campingplatz|draußen|1
Waschsalon|warten|2
Autobahnraststätte|Pause|2
Friseursalon|Spiegel|1
Aussichtsturm|oben|2
Tropfsteinhöhle|dunkel|2
Tiefgarage|unten|2
Bäckerei|früh|1
Minigolfplatz|Loch|2
Fundbüro|suchen|3
Sternwarte|Nacht|3
Skilift|Winter|2
Zirkus|Zelt|1
Fitnessstudio|Schweiß|1`) },
  { id: 'berufe', name: 'Berufe', items: L(`
Feuerwehrfrau|Einsatz|1
Pilot|oben|1
Detektivin|Fragen|1
Schornsteinfeger|Glück|2
Zauberer|Bühne|1
Bademeister|Pfeife|1
Schiedsrichter|Pfiff|1
Postbote|Straße|1
Gärtnerin|grün|1
Synchronsprecher|Stimme|3
Imkerin|Schutz|2
Tätowierer|Nadel|2
Astronautin|weit weg|1
Türsteher|Abend|2
Fahrlehrer|Geduld|1
Clown|Schminke|1
Dirigent|Arme|2
Hebamme|Anfang|2
Archäologin|graben|2
Müllwerker|früh|2`) },
  { id: 'freizeit', name: 'Freizeit', items: L(`
Trampolin|hoch|1
Karaoke|Mut|1
Puzzle|Geduld|1
Bowling|rollen|1
Tauchkurs|Luft|2
Lagerfeuer|warm|1
Schnitzeljagd|suchen|1
Wanderung|Füße|1
Flohmarkt|handeln|2
Tischtennis|klein|1
Hängematte|faul|1
Escape Room|eingesperrt|2
Drachensteigen|Wind|1
Kissenschlacht|Federn|1
Origami|falten|2
Schlittschuh|glatt|1
Kinoabend|dunkel|1
Angeln|still|1
Skateboard|Rollen|1
Tanzkurs|Schritte|2
Picknick|Decke|1
Billard|Kugel|1`) },
  { id: 'fantasie', name: 'Fantasie', items: L(`
Drache|Feuer|1
Meerjungfrau|Wasser|1
Zeitmaschine|früher|1
Vampir|Zähne|1
Einhorn|selten|1
Ritterburg|Mauer|1
Schatzkarte|Kreuz|1
Fliegender Teppich|oben|1
Roboter|Metall|1
Geisterschiff|Nebel|2
Zaubertrank|Kessel|1
Riese|groß|1
Zwerg|klein|1
Unsichtbarkeit|weg|2
Kristallkugel|später|2
Mumie|alt|1
Raumstation|schweben|2
Yeti|Schnee|2`) },
  { id: 'weihnachten', name: 'Winterzauber', saison: 'weihnachten', items: L(`
Adventskalender|warten|1
Lichterkette|hell|1
Wichtelgeschenk|Zufall|1
Schneemann|draußen|1
Christbaumkugel|zerbrechlich|1
Rentier|ziehen|1
Plätzchenteig|naschen|1
Schlittenfahrt|bergab|1
Nussknacker|Holz|2
Geschenkpapier|reißen|1`) },
  { id: 'halloween', name: 'Gruselnacht', saison: 'halloween', items: L(`
Kürbislaterne|leuchten|1
Spinnennetz|klebrig|1
Friedhof|still|1
Hexenbesen|fegen|1
Skelett|innen|1
Spukhaus|knarren|1
Süßigkeitentüte|klingeln|1
Schwarze Katze|Pech|1`) },
  { id: 'sommer', name: 'Sommerferien', saison: 'sommer', items: L(`
Sonnencreme|Haut|1
Sandburg|Eimer|1
Eiswürfel|kalt|1
Wasserrutsche|schnell|1
Sonnenbrand|rot|1
Schnorchel|atmen|1
Strandkorb|Reihe|2
Mückenstich|jucken|1`) },
];
