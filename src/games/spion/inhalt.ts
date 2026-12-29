import type { Paket } from '../../core/types';
export interface Ort { o: string; r: string[]; d: 1 | 2 | 3 }
/** "Ort|d|Rolle, Rolle, ...", ein Ort pro Zeile */
const L = (s: string): Ort[] => s.trim().split('\n').map(z => { const [o, d, r] = z.split('|'); return { o, d: Number(d) as 1 | 2 | 3, r: r.split(', ') }; });
export const pakete: Paket<Ort>[] = [
  { id: 'stadt', name: 'In der Stadt', items: L(`
Bäckerei|1|Bäckerin, Lehrling, Frühkundin, Lieferfahrer, Tortenbesteller
Supermarkt|1|Kassierer, Regalauffüllerin, Filialleiter, Kundin mit Einkaufszettel, Pfandsammler, Probierstand-Betreuerin
Bank|2|Kassiererin, Berater, Wachmann, Sparer, Azubi
Postfiliale|2|Schalterbeamtin, Paketzusteller, Briefmarkensammler, Rücksendekönigin, Sortierer
Friseursalon|1|Friseurin, Azubi am Waschbecken, Stammkunde, Braut vor der Hochzeit, Kind mit erstem Haarschnitt
Rathaus|2|Bürgermeisterin, Standesbeamter, Wartende mit Nummer, Pförtner, Praktikantin
Eisdiele|1|Eisverkäuferin, Chef an der Eismaschine, Kind mit drei Kugeln, Pärchen am Tisch, Kellnerin
Waschsalon|2|Student mit Wäschesack, Automatentechnikerin, Sockensucher, Lesende Kundin, Aufsicht
Parkhaus|2|Parkwächter, Falschparkerin, Kassenautomat-Monteur, Fahranfänger, Autosucher
Apotheke|1|Apothekerin, Kunde mit Schnupfen, Lieferant, Praktikant, Oma mit Rezept
Baumarkt|1|Fachberater, Heimwerkerin, Gabelstaplerfahrer, Farbmischer, Ratloser Kunde
Polizeiwache|1|Kommissarin, Streifenpolizist, Zeugin, Fahrraddiebstahl-Melder, Diensthundeführer
Feuerwache|2|Einsatzleiter, Fahrerin des Löschzugs, Funker, Jugendfeuerwehr-Mitglied, Koch der Schicht
Krankenhaus|1|Chefärztin, Pfleger, Patient mit Gips, Besucherin mit Blumen, Reinigungskraft, Küchenhilfe
Wochenmarkt|2|Gemüsehändler, Käseverkäuferin, Marktmeister, Stammkundin mit Korb, Straßenmusiker
Fahrradwerkstatt|2|Mechanikerin, Lehrling, Kurier mit Platten, Kundin mit Klapprad, Ersatzteillieferant
Buchhandlung|2|Buchhändlerin, Autor bei der Signierstunde, Stöberer, Geschenksucherin, Vorlesepate
Tierheim|2|Tierpflegerin, Gassigeher, Adoptivfamilie, Tierarzt, Spendensammlerin`) },
  { id: 'freizeit', name: 'Freizeit und Spaß', items: L(`
Freibad|1|Bademeister, Turmspringerin, Pommesverkäufer, Sonnenanbeter, Schwimmlehrerin
Kino|1|Filmvorführer, Popcornverkäuferin, Zuspätkommer, Kritikerin, Platzanweiser
Zoo|1|Tierpfleger, Zoodirektorin, Schulklassenlehrer, Fotograf, Eisverkäufer
Zirkus|1|Zirkusdirektorin, Clown, Trapezkünstler, Jongleurin, Kartenverkäufer
Freizeitpark|1|Achterbahnführer, Maskottchen, Familienvater, Souvenirverkäuferin, Techniker
Bowlingbahn|1|Bahnwart, Schuhausgabe, Ligaspielerin, Geburtstagskind, Kellner
Kletterhalle|2|Trainerin, Sicherungspartner, Anfänger, Routenschrauber, Kassiererin
Campingplatz|1|Platzwart, Dauercamperin, Zeltneuling, Grillmeister, Kiosktante
Minigolfplatz|2|Schlägerverleiher, Bahnenpfleger, Ehrgeizige Oma, Ballsucher, Schiedsrichterin
Kegelabend|3|Kegelbruder, Punkteschreiberin, Wirt, Neuling, Vereinsvorsitzende
Stadion|1|Stürmerin, Trainer, Fan im Trikot, Stadionsprecher, Würstchenverkäufer, Platzwartin
Eislaufbahn|1|Eismeisterin, Kunstläufer, Wackelkandidat, Schlittschuhverleih, Discjockey
Kirmes|2|Losverkäufer, Karussellbremser, Zuckerwattefrau, Schießbudenbesitzer, Riesenradfahrerin
Fitnessstudio|1|Trainer, Gewichtheberin, Neujahrsvorsätzler, Mann am Empfang, Kursleiterin
Spielplatz|1|Mutter auf der Bank, Sandburgenbauer, Schaukelchefin, Opa mit Brotdose, Rutschenkönig
Tanzschule|2|Tanzlehrerin, Tanzpartner mit zwei linken Füßen, Turnierpaar, Klavierspieler, Anmeldekraft
Schrebergarten|2|Vereinsvorstand, Rosenzüchterin, Nachbar am Zaun, Gartenzwergsammler, Heckenschneider
Sauna|2|Aufgussmeister, Schwitzneuling, Handtuchverleiherin, Stammgast, Masseurin`) },
  { id: 'unterwegs', name: 'Unterwegs', items: L(`
Flugzeug|1|Pilotin, Flugbegleiter, Fluggast am Fenster, Vielflieger, Kind auf Erstflug
Flughafen|1|Sicherheitskontrolleur, Gepäckfahrer, Gestrandete Reisende, Fluglotse, Zollbeamtin
Bahnhof|1|Schaffnerin, Kioskverkäufer, Pendler, Ansagesprecherin, Kofferschlepper
Schnellzug|1|Lokführerin, Zugbegleiter, Bordbistro-Kraft, Schläfer, Sitzplatzstreiter
Kreuzfahrtschiff|2|Kapitän, Animateurin, Bordkoch, Urlauber an Deck, Offizierin
U-Bahn|1|Fahrer, Kontrolleurin, Musiker im Wagen, Tourist mit Stadtplan, Schülerin
Autobahnraststätte|2|Tankwart, Fernfahrerin, Kaffeeverkäufer, Familie auf Urlaubsfahrt, Toilettenfee
Hotel|1|Rezeptionist, Zimmermädchen, Page, Hotelgast, Direktorin, Frühstückskoch
Fähre|2|Deckmann, Kapitänin, Seekranker, Autofahrer im Laderaum, Möwenfütterer
Reisebus|1|Busfahrer, Reiseleiterin, Rückbankbande, Fensterschläfer, Stadtführer
Taxi|1|Taxifahrerin, Fahrgast in Eile, Zentrale am Funk, Koffergast, Tourist
Seilbahn|2|Kabinenführer, Skifahrerin, Höhenängstlicher, Wanderer, Bergretterin
Autowerkstatt|2|Meisterin, Geselle, Kunde ohne Auto, Prüfingenieurin, Lehrling
Tankstelle|1|Kassierer, Motorradfahrerin, Nachtschwärmer, Lastwagenfahrer, Waschanlagenwart
Segelboot|2|Skipperin, Leichtmatrose, Seekarten-Leser, Smutje, Landratte
Heißluftballon|3|Ballonfahrerin, Gewinner eines Gutscheins, Bodencrew, Fotografin, Hochzeitspaar
Grenzübergang|3|Zöllner, Lastwagenfahrerin, Urlauber mit Dachbox, Hundeführerin, Dolmetscher
Jugendherberge|2|Herbergsvater, Klassenlehrerin, Heimwehkind, Küchendienst, Nachtwanderer`) },
  { id: 'arbeit', name: 'Arbeit und Lernen', items: L(`
Schule|1|Lehrerin, Hausmeister, Schüler in der letzten Reihe, Direktor, Schulsekretärin, Pausenaufsicht
Kindergarten|1|Erzieherin, Praktikant, Trotzkopf, Abholender Vater, Köchin
Universität|2|Professorin, Erstsemester, Tutor, Mensakraft, Langzeitstudentin
Bibliothek|1|Bibliothekarin, Lernender, Mahngebühren-Schuldner, Vorleserin, Buchsortierer
Großraumbüro|1|Chefin, Praktikantin, IT-Techniker, Kollege mit Kuchen, Buchhalter
Bauernhof|1|Landwirtin, Melker, Erntehelfer, Ferienkind, Tierärztin
Baustelle|1|Polier, Kranführerin, Maurer, Architekt, Bauherrin
Fabrik|2|Schichtleiter, Fließbandarbeiterin, Qualitätsprüfer, Betriebsrätin, Pförtner
Labor|2|Forscherin, Laborassistent, Doktorand, Sicherheitsbeauftragte, Gerätetechniker
Restaurantküche|1|Küchenchefin, Tellerwäscher, Konditor, Kellnerin, Lebensmittelkontrolleur
Fernsehstudio|2|Moderatorin, Kameramann, Maskenbildnerin, Studiogast, Regisseur
Tonstudio|3|Sängerin, Tontechniker, Produzent, Schlagzeuger, Kaffeeholer
Gericht|2|Richterin, Verteidiger, Zeugin, Angeklagter, Protokollführer, Schöffin
Zahnarztpraxis|1|Zahnärztin, Assistent, Angstpatient, Empfangskraft, Zahntechnikerin
Callcenter|3|Agent mit Headset, Teamleiterin, Neuling in der Schulung, Techniker, Pausenraum-Philosophin
Gärtnerei|2|Gärtnermeisterin, Azubi, Blumenkäufer, Lieferfahrerin, Hobbygärtner
Redaktion|3|Chefredakteurin, Reporter, Fotografin, Korrektor, Volontär
Leuchtturm|3|Leuchtturmwärter, Besucherin, Fischer, Vogelkundler, Malerin`) },
  { id: 'kultur', name: 'Kunst und Feste', items: L(`
Theater|1|Hauptdarstellerin, Souffleuse, Bühnenbildner, Regisseur, Zuschauer in der Loge
Opernhaus|2|Sopranistin, Dirigent, Geigerin, Garderobenfrau, Abonnent
Museum|1|Museumswärter, Führerin, Kunstfälscher, Restauratorin, Schulklassenschüler
Kunstgalerie|3|Galeristin, Malerin, Sammler, Kellner mit Häppchen, Kritiker
Hochzeitsfeier|1|Braut, Bräutigam, Trauzeugin, Tortenlieferant, Ungeladener Gast, Fotografin
Rockfestival|1|Gitarristin, Security, Camper im Matsch, Bühnentechniker, Merch-Verkäuferin
Kindergeburtstag|1|Geburtstagskind, Gestresste Mutter, Zauberkünstler, Spielverderber, Onkel mit Kamera
Zauberschau|2|Magier, Assistentin, Freiwilliger aus dem Publikum, Skeptikerin, Beleuchter
Quizshow|2|Quizmaster, Kandidatin, Telefonjoker, Publikumsklatscher, Notar
Filmset|2|Regisseurin, Stuntman, Statist, Klappenschläger, Hauptdarstellerin, Caterer
Modenschau|3|Model, Designerin, Näherin in Not, Gast in der ersten Reihe, Visagist
Flohmarkt|1|Trödelhändler, Schnäppchenjägerin, Kind mit Spielzeugstand, Sammler, Platzwart
Straßenfest|2|Bierbankaufbauer, Kuchenverkäuferin, Blaskapellen-Mitglied, Ortsvorsteherin, Hüpfburgaufsicht
Schachturnier|3|Großmeisterin, Turnierleiter, Wunderkind, Zuschauer, Uhrensteller
Planetarium|3|Astronomin, Vorführer, Schulklassenlehrerin, Sternenfan, Eingeschlafener Besucher
Escape Room|2|Spielleiterin, Rätselprofi, Panischer Teilnehmer, Kombinationsschloss-Knacker, Gutscheinschenker
Kochkurs|2|Kursleiterin, Hobbykoch, Zwiebelschneider, Paar beim ersten Date, Spülhilfe
Chorprobe|3|Chorleiter, Sopran, Bass, Neue Stimme, Notenwartin`) },
  { id: 'abenteuer', name: 'Ferne Welten', items: L(`
Raumstation|1|Kommandantin, Bordingenieur, Weltraumtouristin, Forscher, Funkerin
U-Boot|1|Kapitänin, Sonar-Operator, Smutje, Maschinist, Taucher
Piratenschiff|1|Kapitän mit Augenklappe, Steuerfrau, Schiffskoch, Gefangener, Ausguck
Ritterburg|1|Burgherrin, Ritter, Hofnarr, Stallbursche, Köchin, Turmwächter
Königsschloss|1|König, Prinzessin, Butler, Hofmalerin, Vorkoster
Pyramide|2|Archäologin, Grabräuber, Reiseführer, Ausgrabungshelfer, Mumienforscherin
Dschungel|2|Forscherin, Fährtenleser, Schmetterlingssammler, Kameramann, Verirrter Tourist
Antarktisstation|2|Eisforscherin, Funker, Köchin, Pinguinzähler, Ärztin
Wüstenoase|2|Kamelführer, Händlerin, Durstiger Wanderer, Dattelbauer, Geologin
Berggipfel|2|Bergführerin, Kletterer, Hüttenwirt, Hubschrauberpilot, Fahnenhisserin
Einsame Insel|1|Schiffbrüchiger, Kokosnusspflückerin, Schatzsucher, Flaschenpost-Schreiberin, Retter im Boot
Western-Saloon|2|Sheriff, Pianist, Barkeeperin, Kartenspieler, Postkutscher
Tropfsteinhöhle|2|Höhlenforscherin, Führer, Fledermauskundler, Ängstliche Besucherin, Fotograf
Spukschloss|2|Schlossgeist, Geisterjägerin, Verwalter, Übernachtungsgast, Erbin
Zauberschule|2|Schulleiterin, Erstklässler, Lehrer für Zaubertränke, Eulenpfleger, Hausmeister
Römisches Amphitheater|3|Gladiatorin, Kaiser, Löwenwärter, Zuschauer, Brotverkäuferin
Wikingerschiff|2|Häuptling, Ruderer, Sagenerzählerin, Navigator, Schildmacherin
Goldmine|3|Sprengmeisterin, Goldsucher, Lorenschieber, Gutachterin, Köhler`) },
  { id: 'weihnachten', name: 'Winterzauber', saison: 'weihnachten', items: L(`
Weihnachtsmarkt|1|Punschverkäuferin, Kerzenzieherin, Taschendieb-Fahnder, Karussellkind, Bläser
Werkstatt des Weihnachtsmanns|1|Weihnachtsmann, Wichtel, Rentierpfleger, Geschenkpackerin, Wunschzettelleser
Skihütte|1|Wirtin, Skilehrer, Snowboarderin, Schneepflugfahrer, Kaminsitzer
Krippenspiel|2|Hirte, Engel, Joseph, Souffleur, Stolzer Opa
Rodelhang|2|Schlittenkönigin, Vater mit kalten Füßen, Kakaoverkäufer, Schneeballwerfer, Sanitäterin
Christbaumverkauf|2|Verkäufer, Netzmaschinen-Bedienerin, Wählerischer Kunde, Förster, Kind mit Meterstab`) },
  { id: 'sommer', name: 'Sommerferien', saison: 'sommer', items: L(`
Sandstrand|1|Rettungsschwimmerin, Eisverkäufer, Sandburgenbauer, Surflehrer, Sonnenverbrannter
Grillparty|1|Grillmeisterin, Salatmitbringer, Nachbar, Wespenjäger, Gitarrenspieler
Ferienlager|1|Betreuerin, Küchenchef, Heimwehkind, Nachtwächter, Lagerfeuerheizer
Badesee|2|Angler, Luftmatratzenkapitänin, Kioskbetreiber, Entenfütterer, Wasserwacht
Gartenlokal|3|Brezelverkäuferin, Schattensucher, Kellner, Hund unter dem Tisch, Wirtin
Open-Air-Kino|2|Vorführer, Deckenmitbringerin, Mückenopfer, Kartenkontrolleur, Snackverkäuferin`) },
  { id: 'halloween', name: 'Gruselnacht', saison: 'halloween', items: L(`
Geisterbahn|1|Erschrecker, Wagenschieber, Schreiende Besucherin, Kassiererin, Techniker
Kürbisfeld|2|Bäuerin, Schnitzmeister, Vogelscheuchenbauer, Familie mit Bollerwagen, Traktorfahrer
Friedhof bei Nacht|2|Friedhofsgärtner, Nachtwächterin, Mutprobenkind, Gruselgeschichtenerzähler, Eulenkundler
Hexenhaus|2|Hexe, Schwarzer Kater, Verlaufenes Kind, Besenmacher, Kräuterhändlerin
Kostümparty|1|Gastgeberin, Vampir, Mumie in Klopapier, Kürbiskopf, Nachbar ohne Kostüm
Gruselkabinett|3|Wachsfigurenmacher, Führerin, Besucher mit Taschenlampe, Restauratorin, Kartenabreißer`) },
];
