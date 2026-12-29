import type { Paket } from '../../core/types';
export interface Wort { w: string; d: 1 | 2 | 3 }
/** "Wort|d", ein Eintrag pro Zeile */
const L = (s: string): Wort[] => s.trim().split('\n').map(z => { const [w, d] = z.split('|'); return { w, d: Number(d) as 1 | 2 | 3 }; });
export const pakete: Paket<Wort>[] = [
  { id: 'haushalt', name: 'Haushalt', items: L(`
Gießkanne|1
Wäscheständer|1
Kehrblech|2
Toaster|1
Spülschwamm|1
Badewanne|1
Schuhlöffel|3
Kerzenständer|2
Türklingel|1
Heizkörper|1
Gardine|2
Korkenzieher|3
Fußmatte|1
Nähmaschine|2
Lampenschirm|2
Wärmflasche|1
Kleiderbügel|1
Schneebesen|2
Sparschwein|1
Waage|1
Fliegenklatsche|2
Schaukelstuhl|2
Duschvorhang|2
Dosenöffner|2`) },
  { id: 'kueche', name: 'Auf dem Teller', items: L(`
Lasagne|1
Marmeladenglas|1
Butterbrot|1
Tomatensuppe|1
Knödel|1
Maiskolben|1
Kokosnuss|1
Zitrone|1
Honig|1
Sushi|1
Croissant|1
Radieschen|2
Vanillepudding|2
Salzstange|1
Obstsalat|1
Bratapfel|2
Rhabarber|3
Essiggurke|2
Milchreis|2
Fischstäbchen|1
Nudelauflauf|2
Erdnussbutter|2
Peperoni|2
Quarkbällchen|3`) },
  { id: 'zoo', name: 'Tierisch', items: L(`
Elefant|1
Eichhörnchen|1
Krokodil|1
Schnecke|1
Eule|1
Känguru|1
Delfin|1
Hahn|1
Kamel|1
Pfau|2
Frosch|1
Libelle|2
Koala|1
Nashorn|2
Stachelschwein|2
Seestern|2
Marienkäfer|1
Murmeltier|3
Tintenfisch|2
Esel|1
Pelikan|3
Glühwürmchen|2
Walross|2
Wellensittich|2`) },
  { id: 'unterwegs', name: 'Unterwegs', items: L(`
Bahnhof|1
Zeltplatz|2
Strandpromenade|2
Stadtpark|1
Tankstelle|1
Kirmes|1
Aquarium|1
Museum|1
Spielplatz|1
Wochenmarkt|2
Hafen|1
Berghütte|2
Autowaschanlage|2
Parkhaus|1
Eisdiele|1
Krankenhaus|1
Gewächshaus|2
Kletterhalle|2
Fähre|2
Tunnel|1
Zebrastreifen|2
Schrebergarten|2
Trödelladen|3
Busfahrt|1`) },
  { id: 'arbeit', name: 'Wer macht das', items: L(`
Metzger|1
Lehrerin|1
Tierarzt|1
Kapitän|1
Maurer|1
Köchin|1
Richterin|2
Imbissverkäufer|2
Apothekerin|2
Fotograf|1
Florist|2
Elektrikerin|2
Kellner|1
Gerichtsvollzieher|3
Fensterputzer|2
Buchhändlerin|2
Lokführer|1
Schneiderin|2
Förster|1
Rettungsschwimmerin|2
Uhrmacher|3
Stuntfrau|3
Reiseleiter|2
Optikerin|3`) },
  { id: 'spass', name: 'Zeitvertreib', items: L(`
Zaubershow|2
Seilspringen|1
Federball|1
Schachpartie|1
Wasserpistole|1
Purzelbaum|2
Topfschlagen|2
Kegeln|1
Seifenblasen|1
Töpferkurs|2
Rodeln|1
Schatten werfen|3
Jonglieren|2
Luftgitarre|2
Gummistiefelweitwurf|3
Sandkasten|1
Versteckspiel|1
Kreuzworträtsel|2
Wellenreiten|2
Lagerkoller|3
Feuerwerk|1
Modelleisenbahn|2
Einradfahren|2
Theaterprobe|2`) },
  { id: 'winter', name: 'Winterzauber', saison: 'weihnachten', items: L(`
Zimtstern|2
Weihnachtsmarkt|1
Mistelzweig|2
Wunschzettel|1
Eiszapfen|1
Schneeflocke|1
Stollen|2
Kamin|1`) },
  { id: 'silvester', name: 'Silvesternacht', saison: 'silvester', items: L(`
Wunderkerze|1
Bleigießen|2
Countdown|1
Konfetti|1
Glücksklee|2
Mitternacht|1
Tischfeuerwerk|2
Jahresrückblick|3`) },
  { id: 'ostern', name: 'Ostertage', saison: 'ostern', items: L(`
Osternest|1
Küken|1
Eierfärben|2
Narzisse|3
Weidenkätzchen|3
Hasenohren|1
Osterlamm|2
Frühjahrsputz|2`) },
];
