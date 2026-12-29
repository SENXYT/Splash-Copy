import type { Paket } from '../../core/types';
/** Jede Zeile vervollständigt: "Die Person ist eine 10 von 10, aber ..." */
const L = (s: string): string[] => s.trim().split('\n').map(z => z.trim());
export const pakete: Paket<string>[] = [
  { id: 'alltag', name: 'Alltag', items: L(`
sie klatscht nach jeder Busfahrt.
sie stellt sich den Wecker im Dreiminutentakt, und zwar zwölfmal.
sie sagt zu jedem Aufzug höflich Danke.
sie drückt den Ampelknopf so lange, bis es grün wird.
sie faltet Kassenzettel zu kleinen Booten und hebt alle auf.
sie zählt beim Treppensteigen laut jede Stufe mit.
sie räumt die Spülmaschine anderer Leute ungefragt um.
sie trägt auch im Hochsommer zwei verschiedene Wintersocken.
sie verabschiedet sich am Telefon ungefähr neunmal.
sie prüft die abgeschlossene Haustür so oft, dass die Klinke quietscht.
sie benennt jeden Regenschirm und trauert um jeden verlorenen.
sie beschriftet im Kühlschrank auch ihre einzelnen Eier.
sie liest jedes Straßenschild laut vor.
sie begrüßt den Staubsaugerroboter jeden Morgen mit Handschlag.
sie hat für jede Wochentagsstimmung eine eigene Lieblingstasse und erklärt sie dir.
sie bindet sich die Schuhe nur im Türrahmen, während alle warten.
sie packt für einen Tagesausflug drei Koffer.
sie sagt zu jeder Uhrzeit „Mahlzeit“.
sie zieht vor dem Fernseher Hausschuhe mit Absatz an.
sie lässt jede Schublade exakt zwei Finger breit offen.`) },
  { id: 'essen', name: 'Am Tisch', items: L(`
sie isst Pizza nur mit Löffel.
sie sortiert Gummitiere vor dem Essen nach Farben.
sie beißt von der Schokoladentafel ab, ohne sie zu brechen.
sie gießt zuerst die Milch ein und dann sehr langsam die Flocken.
sie pustet auch auf Eis.
sie bewertet jedes Butterbrot mit Schulnoten.
sie isst Pommes einzeln und entschuldigt sich bei jeder.
sie schneidet Spaghetti in exakt gleich lange Stücke.
sie bestellt immer dasselbe und liest trotzdem 20 Minuten die Karte.
sie sagt beim ersten Bissen „interessant“ und schweigt dann.
sie rührt ihren Tee so laut, dass Nachbarn klingeln.
sie isst den Kuchenrand zuerst und verschenkt die Mitte.
sie tunkt Gurken in Kakao und findet das normal.
sie nimmt zum Picknick eine Tischdecke und einen Kerzenleuchter mit.
sie fotografiert jede Suppe aus vier Winkeln.
sie legt Ananas heimlich auf fremde Teller.
sie isst Cornflakes aus der Schöpfkelle.
sie benennt ihre Kartoffeln, bevor sie sie kocht.
sie kaut jede Erbse einzeln.
sie ruft „Überraschung“, wenn sie den Kochtopf öffnet.`) },
  { id: 'gesellschaft', name: 'Unter Leuten', items: L(`
sie erzählt Witze und fängt immer mit dem Ende an.
sie winkt jedem Zug hinterher, auch im Bahnhof mit 40 Zügen.
sie singt Geburtstagslieder grundsätzlich in Moll.
sie nennt alle Freunde „Chef“.
sie lacht drei Minuten nach allen anderen, dafür umso lauter.
sie flüstert im Kino die Handlung voraus und liegt jedes Mal falsch.
sie gibt zum Abschied einen kurzen Vortrag.
sie unterbricht jede Geschichte, um den Wochentag zu korrigieren.
sie antwortet auf „Wie geht es dir?“ mit einer Grafik.
sie sagt „Ich bin gleich da“ und liegt noch im Bett.
sie applaudiert, wenn jemand richtig parkt.
sie verteilt ungefragt Visitenkarten mit dem Titel „Freundin“.
sie spricht Hunde mit „Sie“ an.
sie nickt bei jedem Wort so heftig, dass man seekrank wird.
sie führt eine Liste, wer ihr wie oft „Gesundheit“ gewünscht hat.
sie spoilert das Ende von Büchern, die sie nie gelesen hat.
sie beendet jede Diskussion mit einer Fanfare aus dem Mund.
sie verlässt Partys heimlich durch den Garten und kommt fünfmal zurück.
sie stellt jeden Gast ihren Zimmerpflanzen einzeln vor.
sie ruft bei Brettspielen den Sieger aus, bevor jemand gewürfelt hat.`) },
  { id: 'netz', name: 'Handy & Technik', items: L(`
sie verschickt Sprachnachrichten, die länger als ein Spielfilm sind.
sie schreibt jedes einzelne Wort als eigene Nachricht.
sie hat 4000 ungelesene Nachrichten und findet das entspannend.
sie tippt nur mit dem Zeigefinger und kommentiert dabei jeden Buchstaben.
sie antwortet auf alles mit demselben Daumen, auch auf Liebesbriefe.
sie hält das Handy beim Telefonieren wie ein Butterbrot vor den Mund.
sie fragt in jeder Gruppe, wer diese Gruppe eigentlich gegründet hat.
sie hat den Klingelton auf „Gockelhahn“ und volle Lautstärke.
sie speichert Kontakte nur als Tiernamen.
sie macht 60 Fotos vom Sonnenuntergang und löscht nie eines.
sie druckt E-Mails aus, um sie abzuheften.
sie lädt ihr Handy immer erst bei genau 1 Prozent.
sie liest dir Nachrichten vor, bevor du sie selbst öffnen kannst.
sie entschuldigt sich beim Sprachassistenten, wenn sie unhöflich war.
sie unterschreibt jede Chatnachricht mit vollem Namen.
sie nimmt zum Videoanruf immer den Deckenblick.
sie schickt „Kurze Frage“ und meldet sich dann drei Tage nicht.
sie hat 300 Tabs offen und kennt jeden beim Vornamen.`) },
  { id: 'hobby', name: 'Seltsame Hobbys', items: L(`
sie sammelt Flusen aus dem Trockner und archiviert sie nach Datum.
sie führt Buch über jede gesehene Schnecke.
sie häkelt Pullover für ihre Türgriffe.
sie übt täglich Vogelrufe im Bus.
sie baut aus jedem Karton eine Burg, auch im Büro.
sie spricht sonntags nur in Reimen.
sie züchtet Kresse in alten Schuhen.
sie tanzt beim Zähneputzen Ballett und verlangt Publikum.
sie dirigiert heimlich den Regen.
sie sammelt Kieselsteine und stellt sie dir als Familie vor.
sie trainiert seit Jahren für die Meisterschaft im Sackhüpfen.
sie spielt bei jedem Spaziergang Detektivin und verhört Briefkästen.
sie schreibt Gedichte über Parkhäuser.
sie bringt ihrem Goldfisch Kunststücke bei und ist enttäuscht.
sie bügelt Zeitungen, bevor sie sie liest.
sie jongliert beim Einkaufen mit dem Obst.
sie malt jeden Abend ihr Abendbrot in Öl.
sie näht sich Umhänge für besondere Anlässe wie den Müll rauszubringen.`) },
  { id: 'urlaub', name: 'Unterwegs', items: L(`
sie steht schon auf, wenn der Zug noch zwei Stunden vom Ziel entfernt ist.
sie liest die Wanderkarte grundsätzlich verkehrt herum.
sie bringt von jeder Reise nur Zuckertütchen mit.
sie reserviert am Strand fünf Liegen mit je einer Socke.
sie fragt nach zehn Minuten Fahrt, ob man bald da ist.
sie macht an jedem Kreisverkehr eine Ehrenrunde.
sie spricht im Urlaub plötzlich mit ausgedachtem Akzent.
sie nimmt ihr eigenes Kissen mit ins Restaurant.
sie beschreibt jeden Berg als „Hügel mit Ambitionen“.
sie singt im Auto nur die Verkehrsmeldungen nach.
sie fährt mit dem Fahrrad und ruft beim Abbiegen die Richtung in Versform.
sie stellt im Hotel erst mal alle Möbel um.
sie begrüßt jede Kuh am Weg einzeln.
sie kontrolliert das Flugticket alle vier Minuten.`) },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: L(`
sie packt Geschenke in zehn Schichten Papier ein.
sie hört ab Juli Weihnachtslieder.
sie verrät jedem vorher, was er bekommt, und wundert sich.
sie dekoriert auch den Staubsauger mit Lametta.
sie isst vom Lebkuchenhaus zuerst das Dach und dann die Nachbarn.
sie bewertet Christbäume in der Nachbarschaft mit Punktetafeln.
sie trägt das Rentiergeweih auch beim Bewerbungsgespräch.
sie öffnet alle Türchen am ersten Dezember.`) },
  { id: 'silvester', name: 'Silvester', saison: 'silvester', items: L(`
sie zählt den Countdown eine Minute zu früh herunter.
sie verfasst 80 Vorsätze und laminiert sie.
sie schläft um halb zwölf ein und behauptet, sie war dabei.
sie ruft um Mitternacht jeden einzeln an.
sie gießt Wachs und liest aus jedem Klumpen eine Hochzeit.
sie trägt eine Jahreszahl als Brille bis in den März.
sie datiert bis August alles mit dem alten Jahr.
sie begrüßt am ersten Januar alle mit „Lange nicht gesehen“.`) },
  { id: 'sommer', name: 'Sommer', saison: 'sommer', items: L(`
sie springt mit angezogenen Socken ins Becken.
sie cremt ihren Sonnenschirm mit ein.
sie grillt ausschließlich Wassermelone und verteidigt das.
sie buddelt am Strand ein Loch und zieht dort ein.
sie zählt Mückenstiche und vergibt ihnen Namen.
sie isst Eis so langsam, dass es nur noch getrunken werden kann.
sie nimmt zum Freibad eine Schwimmweste für die Pfütze mit.`) },
];
