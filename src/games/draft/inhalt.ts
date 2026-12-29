import type { Paket } from '../../core/types';
/** Ein Auftrag und der Markt (Figurenliste), aus dem man ihn besetzt. markt '' = zufällig. */
export interface Auftrag { titel: string; markt: string; d?: 1 | 2 | 3 }
const A = (markt: string, t: string): Auftrag[] => t.trim().split('\n').map(titel => ({ titel, markt }));
export const pakete: Paket<Auftrag>[] = [
  { id: 'notfall', name: 'Notfälle', items: [...A('ueberleben', `
Euer Team für die Zombie-Apokalypse
Die Truppe für eine Woche Stromausfall
Wer hält das Haus, wenn die Schneekatastrophe kommt?
Die Crew, die eine Insel aus dem Nichts aufbaut
Euer Trupp gegen eine Invasion von Riesenschnecken
Die Leute für den Bunker unter der Turnhalle
Rettungstruppe für eine Stadt ohne Internet
Das Team, das nach dem großen Sturm aufräumt`), ...A('wildnis', `
Expedition in einen Wald ohne Wege
Eure Gruppe für die Überquerung eines Gebirges
Die Crew, die einen verschollenen Wasserfall sucht
Zeltlager-Leitung für dreißig wache Kinder
Wanderung bei Nacht mit nur einer Taschenlampe
Floßfahrt auf einem sehr langen Fluss
Team für die Suche nach dem entlaufenen Alpaka
Eine Woche ohne Dosenöffner in der Wildnis`)] },
  { id: 'handwerk', name: 'Küche und Baustelle', items: [...A('kueche', `
Crew für eine Bäckerei auf dem Mond
Das Küchenteam für eine Hochzeit mit 400 Gästen
Eröffnet das beste Café der Kleinstadt
Die Mannschaft für einen Imbiss am Autobahnrand
Kocht für einen sehr hungrigen König
Das Team für eine Torte, höher als die Decke
Schulmensa, die plötzlich alle lieben sollen
Ein Restaurant, das nur nachts öffnet`), ...A('bau', `
Baut in einer Nacht ein Baumhaus mit Aufzug
Die Truppe für die Renovierung eines Gruselschlosses
Errichtet eine Brücke über den Dorfteich
Die Crew für eine Rutsche vom Dach bis zum Garten
Ein Haus für eine Familie mit neun Hunden
Baut eine Bühne, die wirklich nicht wackelt
Das Team für eine Kletterhalle in der alten Fabrik
Ein Iglu-Hotel mit Zimmerservice`)] },
  { id: 'alltag', name: 'Büro und Schule', items: [...A('buero', `
Gründet die Firma, die endlich Socken wiederfindet
Die Abteilung, die den Jahresabschluss übersteht
Organisiert das Betriebsfest, das keiner vergisst
Das Team für eine Werbung für trockenes Knäckebrot
Büro in einem Leuchtturm: Wer zieht mit ein?
Die Truppe, die den Drucker bezwingt
Rettet eine Messe, die morgen beginnt
Verwaltet ein Königreich von 9 bis 17 Uhr`), ...A('schule', `
Die Mannschaft für den besten Abistreich ohne Ärger
Eure Klasse für das große Schulfest
Leitet eine Schule für einen Tag
Die Gruppe, die eine Schülerzeitung rettet
Team für die Klassenfahrt, bei der alles schiefgeht
Gewinnt den Vorlesewettbewerb der Herzen
Die Truppe, die Hitzefrei durchsetzt
Baut die beste Geisterbahn im Werkraum`)] },
  { id: 'fern', name: 'Weit weg', items: [...A('weltraum', `
Erste Siedlung auf dem Mars
Die Besatzung für eine Müllabfuhr im Orbit
Eure Delegation zum Treffen mit Außerirdischen
Ein Pizzadienst zwischen den Planeten
Rettet eine Raumstation mit kaputter Heizung
Crew für die Suche nach dem verlorenen Satelliten
Das erste Hotel am Ring eines Planeten
Fliegt ein Riesenaquarium zum nächsten Stern`), ...A('see', `
Piratencrew für eine Schatzsuche
Die Mannschaft für eine Regatta mit selbstgebauten Booten
Betreibt eine Fähre bei Windstärke acht
Sucht die versunkene Glocke vor der Küste
Ein Hausboot für den ganzen Sommer
Die Besatzung, die ein Seeungeheuer besänftigt
Liefert tausend Kisten Zwieback über das Meer
Rettet einen Kapitän von einer winzigen Insel`)] },
  { id: 'buehne', name: 'Bühne', items: [...A('zirkus', `
Gründet den besten Wanderzirkus
Die Truppe für eine Gala mit nur einem Scheinwerfer
Rettet die Vorstellung, der Elefant ist aus Pappe
Ein Jahrmarktstand, an dem alle stehen bleiben
Die Show zur Eröffnung eines neuen Parks
Straßenkunst, die den Hut wirklich füllt
Ein Geburtstag, der wie eine Manege aussieht
Die Nummer, die im Fernsehen Zeitlupe verdient`), ...A('band', `
Stellt eine Band für das Stadtfest zusammen
Die Truppe für euren ersten Riesenhit
Eine Hochzeitsband, die alle tanzen lässt
Vertont eine Werbung für Gummistiefel
Die Crew für eine Tour im klapprigen Bus
Gewinnt den Talentwettbewerb im Dorfsaal
Weckt ein ganzes Zeltlager mit Musik
Spielt ein Konzert für sehr skeptische Katzen`)] },
  { id: 'abenteuer', name: 'Abenteuer', items: [...A('fantasy', `
Heldengruppe gegen einen schlecht gelaunten Drachen
Die Begleitung auf dem Weg zum Wolkenschloss
Regiert ein Königreich während der Krönungspause
Holt die gestohlene Sonne zurück
Die Truppe, die den verwunschenen Wald entwirrt
Verteidigt eine Burg aus Lebkuchen
Sucht den Schlüssel zum Keller des Zauberers
Die Gesandtschaft zum Fest der Riesen`), ...A('agenten', `
Holt den goldenen Gartenzwerg aus dem Museum zurück
Team für eine Überraschungsparty, die geheim bleibt
Beschattet den Verdächtigen im Fall der leeren Keksdose
Die Truppe, die das Rezept der Stadtwurst schützt
Tauscht unbemerkt ein schiefes Bild gegen ein gerades
Findet heraus, wer nachts den Rasen mäht
Bringt eine geheime Geburtstagstorte durch die Stadt
Die Mission, den Wecker des Nachbarn zu finden`)] },
  { id: 'bewegung', name: 'Sport und Tiere', items: [...A('sport', `
Das Team für die erste Kissenschlacht-Weltmeisterschaft
Gewinnt das Tauziehen beim Dorffest
Die Staffel für einen Lauf mit Eierlöffeln
Ein Verein, der endlich mal aufsteigt
Völkerball gegen die Lehrerschaft
Die Mannschaft für das Schlittenrennen am Hang
Rudert gegen das Nachbardorf
Die Truppe für einen Umzug ohne Aufzug`), ...A('tiere', `
Ein tierisches Team für den Bauernhof
Die Retter, die eine Katze vom Dach holen
Gründet eine Spedition ganz ohne Menschen
Die Wachmannschaft für den Gemüsegarten
Eine Truppe, die den Keller aufräumt
Tierisches Personal für ein kleines Hotel
Findet den verlorenen Haustürschlüssel im Park
Die Crew für einen Winter im Baumhaus`)] },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: [...A('kueche', `
Plätzchenfabrik drei Tage vor Heiligabend
Das Festessen, bei dem alle satt und friedlich sind`), ...A('tiere', `
Zieht den Schlitten, der Fahrer ist schon dick eingepackt
Die Darsteller für ein Krippenspiel im Stall`), ...A('bau', `
Baut die hellste Lichterdeko der Straße`), ...A('band', `
Die Kapelle für den Weihnachtsmarkt`)] },
  { id: 'halloween', name: 'Halloween', saison: 'halloween', items: [...A('fantasy', `
Die Besetzung für ein Spukhaus
Eure Truppe für die Nacht auf dem Nebelhügel`), ...A('agenten', `
Sammelt heimlich die meisten Süßigkeiten im Viertel`), ...A('zirkus', `
Ein Gruselkabinett, aus dem man lachend rauskommt`), ...A('buero', `
Kostümparty im Großraumbüro`), ...A('ueberleben', `
Überlebt das Maislabyrinth bei Mondschein`)] },
  { id: 'sommer', name: 'Sommer', saison: 'sommer', items: [...A('see', `
Strandbude mit Tretbootverleih
Die Rettung der riesigen aufblasbaren Ente`), ...A('kueche', `
Eisstand bei 35 Grad`), ...A('wildnis', `
Baggersee-Tag mit allem Drum und Dran`), ...A('sport', `
Turnier im Freibad`), ...A('band', `
Das Festival auf der Wiese hinterm Haus`)] },
];
