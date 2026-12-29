import type { Paket } from '../../core/types';
/** Ein Begriff mit genau fünf verbotenen Wörtern und Schwierigkeit 1-3 */
export interface Begriff { w: string; v: string[]; d: 1 | 2 | 3 }
/** "Begriff|verboten,verboten,verboten,verboten,verboten|d", ein Eintrag pro Zeile */
const L = (s: string): Begriff[] => s.trim().split('\n').map(z => { const [w, v, d] = z.split('|'); return { w, v: v.split(','), d: Number(d) as 1 | 2 | 3 }; });
export const pakete: Paket<Begriff>[] = [
  { id: 'alltag', name: 'Alltag', items: L(`
Regenschirm|nass,Wetter,aufspannen,Tropfen,Stock|1
Zahnbürste|putzen,Mund,Paste,Bad,Borsten|1
Wecker|morgens,klingeln,aufstehen,Schlaf,Uhr|1
Schlüssel|Tür,Schloss,Bund,aufsperren,verlieren|1
Kühlschrank|kalt,Küche,Lebensmittel,Milch,Strom|1
Staubsauger|Rüssel,Dreck,Teppich,laut,Beutel|1
Fernbedienung|Sofa,Knöpfe,Programm,umschalten,Batterie|1
Kopfkissen|Bett,weich,schlafen,Feder,Nacken|1
Handtuch|trocknen,Dusche,Bad,Frottee,abrubbeln|1
Briefmarke|Post,kleben,Umschlag,Porto,sammeln|2
Bügeleisen|heiß,Falten,Hemd,glätten,Brett|1
Taschenlampe|dunkel,leuchten,Batterie,Strahl,Keller|1
Einkaufswagen|Supermarkt,schieben,Münze,Räder,voll|1
Spiegel|Gesicht,Glas,Bad,anschauen,Bild|1
Steckdose|Strom,Wand,Kabel,Buchse,Loch|2
Luftpumpe|Reifen,Fahrrad,drücken,platt,aufblasen|2
Wäscheklammer|Leine,aufhängen,zwicken,Holz,trocknen|2
Schubkarre|Garten,schieben,Rad,Erde,Baustelle|2
Lesezeichen|Buch,Seite,merken,Streifen,aufhören|2
Gießkanne|Blumen,Wasser,Tülle,Garten,wässern|1
Klebeband|Rolle,abreißen,haften,Paket,befestigen|2
Aufzug|Stockwerk,Knopf,Treppe,hoch,Kabine|1
Sonnenbrille|Augen,dunkel,Sommer,Gläser,blenden|1
Haustürklingel|drücken,Besuch,läuten,Eingang,Ding Dong|2`) },
  { id: 'essen', name: 'Essen und Trinken', items: L(`
Spaghetti|Nudeln,lang,Italien,Gabel,Tomatensoße|1
Brezel|Lauge,Salz,Bäcker,Knoten,Bayern|1
Popcorn|Kino,Mais,puffen,Tüte,Film|1
Pfannkuchen|Teig,wenden,flach,Eier,Sirup|1
Wassermelone|rot,Kerne,Sommer,saftig,grün|1
Honig|Biene,süß,Glas,klebrig,Brot|1
Kartoffelsalat|Würstchen,Grillen,Mayonnaise,Essig,Schüssel|1
Zuckerwatte|Jahrmarkt,süß,rosa,Stiel,Wolke|1
Döner|Fleisch,Spieß,Fladenbrot,Imbiss,Soße|1
Rührei|Frühstück,Pfanne,Huhn,schlagen,gelb|1
Senf|scharf,Wurst,gelb,Tube,Körner|2
Sauerkraut|Kohl,Fass,gären,Bratwurst,vergoren|2
Grießbrei|Milch,Zimt,löffeln,Kindheit,warm|3
Knoblauch|Zehe,riechen,Vampir,Atem,Knolle|1
Croissant|Frankreich,Butter,Halbmond,Blätterteig,Frühstück|2
Lasagne|Schichten,Ofen,Italien,Platten,überbacken|2
Schokolade|Kakao,Tafel,süß,braun,naschen|1
Pizza|Teig,Belag,rund,Italien,Ofen|1
Joghurt|Becher,Löffel,Kultur,Milch,Frucht|1
Apfelschorle|Saft,Sprudel,Mischung,Durst,Obst|2
Zwiebel|weinen,schneiden,Ringe,Schale,Tränen|1
Marmelade|Glas,Brot,Früchte,süß,einkochen|1
Kaugummi|kauen,Blase,Minze,kleben,Mund|1
Tiramisu|Dessert,Italien,Kaffee,Löffelbiskuit,Mascarpone|3`) },
  { id: 'tiere', name: 'Tiere', items: L(`
Pinguin|Eis,schwarz,Frack,Südpol,watscheln|1
Giraffe|Hals,groß,Afrika,Flecken,Blätter|1
Faultier|langsam,Baum,hängen,schlafen,Dschungel|1
Igel|Stacheln,Laub,rollen,Winter,Garten|1
Papagei|sprechen,bunt,Vogel,Pirat,nachmachen|1
Maulwurf|graben,Hügel,blind,Erde,Schaufel|1
Waschbär|Maske,Mülltonne,Nacht,Pfoten,Streifen|2
Krake|Arme,acht,Tinte,Meer,Saugnäpfe|1
Kolibri|klein,schnell,Nektar,Flügel,schwirren|2
Chamäleon|Farbe,wechseln,Zunge,Echse,tarnen|2
Biber|Damm,Holz,nagen,Fluss,Schwanz|1
Flamingo|rosa,Beine,stehen,Vogel,See|1
Fledermaus|Nacht,Höhle,Vampir,Ultraschall,hängen|1
Schildkröte|Panzer,langsam,alt,Kopf,Salat|1
Qualle|glibberig,brennen,Meer,durchsichtig,Strand|2
Specht|klopfen,Baum,Schnabel,Wald,hämmern|2
Eichhörnchen|Nuss,Baum,buschig,rot,verstecken|1
Elefant|Rüssel,groß,grau,Ohren,Stoßzähne|1
Känguru|Beutel,hüpfen,Australien,boxen,Schwanz|1
Schnecke|langsam,Haus,Schleim,Fühler,Salat|1
Pfau|Federn,Rad,stolz,Vogel,schillern|2
Ameise|Haufen,klein,Volk,tragen,Königin|1
Hamster|Backen,Laufrad,Käfig,Nager,horten|1
Seepferdchen|Meer,Reiter,klein,Abzeichen,Schwimmen|2`) },
  { id: 'orte', name: 'Orte', items: L(`
Leuchtturm|Küste,Licht,Schiff,Meer,Wärter|1
Freibad|schwimmen,Sommer,Becken,Liegewiese,Pommes|1
Flughafen|Koffer,Start,Gate,Reise,Maschine|1
Bibliothek|Bücher,leise,ausleihen,Regale,lesen|1
Zahnarztpraxis|Bohrer,Karies,Stuhl,Termin,Mund|1
Baumarkt|Werkzeug,Schrauben,Bretter,heimwerken,Farbe|1
Achterbahn|Looping,Jahrmarkt,schnell,schreien,Wagen|1
Sauna|heiß,schwitzen,Holzbank,Aufguss,nackt|1
Campingplatz|Zelt,Wohnwagen,draußen,Urlaub,Heringe|1
Waschsalon|Kleidung,Münzen,Trommel,schleudern,warten|2
Tropfsteinhöhle|Fels,dunkel,unterirdisch,Zapfen,Führung|2
Aussichtsturm|oben,Treppen,Blick,Fernglas,hoch|2
Tiefgarage|parken,Auto,Keller,unterirdisch,Schranke|2
Bäckerei|Brötchen,früh,Ofen,Teig,Brot|1
Minigolfplatz|Schläger,Ball,Loch,Bahn,einlochen|2
Fundbüro|verlieren,abholen,suchen,Sachen,Schalter|2
Sternwarte|Teleskop,Nacht,Kuppel,Planeten,Himmel|3
Skilift|Berg,Schnee,Piste,Sessel,hochfahren|2
Zirkus|Zelt,Clown,Manege,Artisten,Vorstellung|1
Friedhof|Grab,Stein,Kerze,tot,Kirche|2
Wochenmarkt|Stände,Gemüse,Platz,frisch,Händler|2
Turnhalle|Sport,Matten,Schule,Körbe,schwitzen|1
Aquarium|Fische,Glas,Wasser,Pumpe,Becken|1
Kirmes|Karussell,Buden,Riesenrad,Lose,Festplatz|2`) },
  { id: 'berufe', name: 'Berufe', items: L(`
Feuerwehrfrau|Brand,löschen,Schlauch,Sirene,rot|1
Pilot|fliegen,Cockpit,Flugzeug,Kapitän,landen|1
Detektivin|Lupe,Fall,ermitteln,Spur,Verbrecher|1
Schornsteinfeger|Kamin,Glück,schwarz,Dach,Ruß|2
Zauberer|Hut,Kaninchen,Trick,Stab,Bühne|1
Bademeister|Pool,Pfeife,retten,Schwimmbad,Aufsicht|1
Schiedsrichter|Pfiff,Karte,Fußball,Spiel,Regeln|1
Postbote|Brief,Paket,Fahrrad,zustellen,klingeln|1
Gärtnerin|Pflanzen,Erde,Beet,gießen,Blumen|1
Imkerin|Bienen,Honig,Schleier,Rauch,Wabe|2
Tätowierer|Nadel,Haut,Tinte,Motiv,Farbe|2
Astronautin|Weltall,Rakete,schwerelos,Anzug,Mond|1
Türsteher|Club,Einlass,breit,Ausweis,Schlange|2
Fahrlehrer|Auto,Führerschein,üben,Prüfung,Bremse|1
Clown|Nase,lustig,Zirkus,Schminke,Schuhe|1
Dirigent|Orchester,Stab,Musik,Takt,Noten|2
Hebamme|Geburt,Baby,Schwangere,Kreißsaal,helfen|3
Archäologin|graben,Pinsel,alt,Funde,Scherben|2
Friseurin|Haare,schneiden,Schere,Salon,föhnen|1
Kellner|Restaurant,bedienen,Tablett,Trinkgeld,Bestellung|1
Dolmetscherin|Sprache,übersetzen,Konferenz,sprechen,Kopfhörer|3
Lokführer|Zug,Schienen,Bahnhof,fahren,Signal|1
Förster|Wald,Jäger,Bäume,Reh,grün|2
Optikerin|Brille,Augen,Gläser,sehen,Gestell|2`) },
  { id: 'freizeit', name: 'Freizeit', items: L(`
Trampolin|springen,hoch,federn,Netz,Garten|1
Karaoke|singen,Mikrofon,Text,Bar,schief|1
Puzzle|Teile,Bild,zusammensetzen,Rand,Geduld|1
Schnitzeljagd|Hinweise,suchen,Schatz,Kinder,Zettel|2
Kissenschlacht|Federn,Bett,werfen,hauen,Schlafanzug|1
Drachensteigen|Wind,Schnur,Herbst,Himmel,fliegen|2
Lagerfeuer|Holz,Flammen,Stockbrot,draußen,Glut|1
Flohmarkt|Trödel,feilschen,gebraucht,Stand,verkaufen|1
Kegeln|Kugel,Bahn,umwerfen,neun,rollen|2
Angeln|Fisch,Köder,Haken,Rute,warten|1
Seifenblasen|pusten,platzen,Ring,schweben,Flüssigkeit|1
Schlittschuhlaufen|Eis,Kufen,gleiten,Winter,Halle|2
Wandern|Berge,Rucksack,Schuhe,Weg,laufen|1
Stricken|Wolle,Nadeln,Schal,Masche,Oma|2
Zaubertrick|Karte,verschwinden,Illusion,staunen,Ärmel|2
Versteckspiel|zählen,suchen,finden,Kinder,Schrank|1
Schachbrett|Figuren,König,Felder,schwarz,Bauer|2
Jonglieren|Bälle,werfen,fangen,Zirkus,drei|2
Höhlenbau|Decken,Stühle,drunter,Kinder,Sofa|3
Klettergarten|Seil,Bäume,Gurt,Helm,Höhe|2
Picknick|Decke,Korb,Wiese,draußen,essen|1
Fotoalbum|Bilder,kleben,Erinnerung,blättern,früher|2
Tauziehen|Seil,Mannschaft,zerren,Kraft,Linie|2
Schattentheater|Hände,Lampe,Wand,Figuren,dunkel|3`) },
  { id: 'natur', name: 'Natur und Technik', items: L(`
Regenbogen|bunt,Sonne,Himmel,Farben,Wetter|1
Vulkan|Lava,Berg,Ausbruch,Asche,Feuer|1
Gewitter|Blitz,Donner,Wolken,Sturm,krachen|1
Schneeflocke|Winter,weiß,kalt,Kristall,fallen|1
Ebbe|Flut,Meer,Wasser,Watt,Mond|3
Kompass|Norden,Nadel,Richtung,Magnet,wandern|2
Fernglas|sehen,weit,zoomen,Vögel,Linsen|1
Drucker|Papier,Tinte,Seiten,Computer,ausgeben|1
Kopfhörer|Ohren,Musik,Kabel,Klang,Bügel|1
Windrad|Strom,Rotor,Energie,drehen,Flügel|2
Ampel|rot,grün,Kreuzung,Verkehr,warten|1
Fahrradkette|Ritzel,ölen,Pedal,abgesprungen,treten|2
Wasserfall|Fluss,stürzen,Felsen,rauschen,Gischt|1
Fossil|Stein,Abdruck,uralt,Dinosaurier,ausgraben|3
Kaktus|Wüste,Stacheln,Pflanze,grün,Wasser|1
Gletscher|Eis,Berge,schmelzen,Alpen,Spalte|2
Sternschnuppe|Wunsch,Himmel,Nacht,fallen,Meteor|2
Thermometer|Temperatur,Grad,Fieber,messen,Quecksilber|2
Magnet|anziehen,Eisen,Pol,Kühlschrank,haften|2
Rakete|Weltraum,Start,Countdown,fliegen,Silvester|1
Roboter|Maschine,Metall,programmieren,künstlich,piepen|1
Akku|laden,Handy,leer,Batterie,Kabel|2
Sanduhr|Zeit,rieseln,umdrehen,Körner,Glas|2
Tau|morgens,Tropfen,Gras,nass,Wiese|3`) },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: L(`
Adventskalender|Türchen,Dezember,Schokolade,öffnen,vierundzwanzig|1
Lebkuchenhaus|Hexe,Zuckerguss,backen,Dach,Gewürz|1
Rentier|Schlitten,Geweih,ziehen,Nase,Norden|1
Wunschzettel|schreiben,Geschenke,Kinder,Liste,Fenster|1
Tannenbaum|Nadeln,schmücken,Kugeln,Wald,Lichter|1
Plätzchen|backen,Ausstecher,Blech,Teig,Dose|1
Schneemann|Möhre,Kugeln,Winter,bauen,Hut|1
Krippe|Stall,Jesus,Esel,Stroh,Figuren|2
Wunderkerze|Funken,anzünden,Draht,glitzern,brennen|2
Nussknacker|Holz,Schalen,Soldat,aufbrechen,Ballett|2`) },
  { id: 'sommer', name: 'Sommer', saison: 'sommer', items: L(`
Sonnencreme|Haut,Schutz,schmieren,Brand,Tube|1
Luftmatratze|aufpumpen,schwimmen,liegen,Camping,Ventil|1
Sandburg|Strand,Eimer,Schaufel,bauen,Flut|1
Eiswagen|Klingel,Kugel,Straße,Waffel,kalt|1
Grillparty|Kohle,Würstchen,Rost,Garten,Zange|1
Mückenstich|jucken,Blut,kratzen,summen,rot|1
Wasserbombe|Ballon,werfen,platzen,nass,füllen|1
Hängematte|schaukeln,Bäume,liegen,dösen,Netz|2
Hitzefrei|Schule,Unterricht,heiß,nach Hause,Grad|3
Schnorchel|tauchen,Rohr,Maske,atmen,Meer|2`) },
  { id: 'halloween', name: 'Halloween', saison: 'halloween', items: L(`
Kürbislaterne|schnitzen,Gesicht,Kerze,orange,leuchten|1
Gespenst|Bettlaken,spuken,weiß,Schloss,Buh|1
Hexenbesen|fliegen,Stroh,reiten,Zauber,kehren|1
Spinnennetz|Fäden,Ecke,Fliege,weben,klebrig|1
Mumie|Bandagen,Ägypten,Pyramide,wickeln,Sarg|2
Verkleidung|Kostüm,Maske,anziehen,Fasching,Rolle|2
Vogelscheuche|Feld,Stroh,Krähen,erschrecken,Hut|2
Süßigkeitentüte|sammeln,Kinder,klingeln,Bonbons,Beute|2
Gruselkabinett|Jahrmarkt,erschrecken,dunkel,Figuren,Angst|3
Skelett|Knochen,Schädel,klappern,Körper,Arzt|1`) },
];
