import type { Paket } from '../../core/types';
/** Ein Anstoß: Satzanfang oder Thema, zu dem alle das Bild beschriften. */
export interface Anstoss { t: string; d?: 1 | 2 | 3 }
const L = (s: string): Anstoss[] => s.trim().split('\n').map(t => ({ t: t.trim() }));
export const pakete: Paket<Anstoss>[] = [
  { id: 'alltag', name: 'Alltag', items: L(`
Wenn du sagst, du bist in fünf Minuten da
Montagmorgen, erster Blick in den Spiegel
Wenn der Wecker klingelt und du gerade erst eingeschlafen bist
Du wolltest nur kurz aufräumen
Wenn das Paket laut App zugestellt ist, aber nirgends liegt
Der Moment, in dem du die Tür zuziehst und der Schlüssel drinnen liegt
Wenn das WLAN genau jetzt ausfällt
Ich beim Versuch, ein Regal ohne Anleitung aufzubauen
Wenn du schon im Bett liegst und das Licht noch brennt
Sonntagabend, halb zehn
Wenn jemand fragt, ob du kurz Zeit hast
Die Nachbarn um sechs Uhr morgens
Wenn der Bus direkt vor deiner Nase losfährt
Mein Plan für den Tag, Stand mittags
Wenn du mit nassen Socken weiterleben musst
Der Akku steht auf drei Prozent
Wenn du etwas suchst, das du in der Hand hältst
Erwachsen sein, die ehrliche Version
Wenn das Formular schon wieder von vorn anfängt
Freitag, eine Minute vor Feierabend
`) },
  { id: 'schule', name: 'Schule und Arbeit', items: L(`
Wenn die Lehrerin sagt: Holt mal ein Blatt raus
Gruppenarbeit, und ich bin die Gruppe
Ich, nachdem ich eine E-Mail ohne Anhang verschickt habe
Wenn die Besprechung auch eine Nachricht hätte sein können
Der erste Tag nach den Ferien
Wenn du drangenommen wirst und gerade aus dem Fenster geschaut hast
Mein Gesicht, wenn die Klausur nur aus Rückseiten besteht
Wenn der Chef fragt, wie es läuft
Abgabe in zehn Minuten, Stand: Überschrift
Wenn der Drucker wieder seine eigenen Pläne hat
Die Präsentation startet und der Bildschirm bleibt schwarz
Wenn alle schon fertig sind und du auf Seite eins bist
Home-Office, Tag vierzehn
Wenn die Pause genau dann endet, wenn dein Essen warm ist
Ich erkläre, warum die Hausaufgaben nicht da sind
Mein Lebenslauf, leicht aufgehübscht
`) },
  { id: 'freunde', name: 'Freunde und Familie', items: L(`
Wenn die ganze Gruppe zusagt und keiner kommt
Ich, der Einzige, der den Treffpunkt gefunden hat
Wenn Mama deinen vollen Namen ruft
Familienfoto, Versuch Nummer siebzehn
Wenn dein Freund sagt: Ich hab eine Idee
Die Person, die beim Umzug nur die Lampe trägt
Wenn jemand dein Lieblingsgericht schlecht findet
Beim Spieleabend, wenn jemand die Regeln neu auslegt
Wenn Oma fragt, ob du auch wirklich satt bist
Der Gruppenchat nach einer Stunde Abwesenheit
Ich, wenn jemand meinen Witz lauter wiederholt und alle lachen
Wenn der Besuch sagt, er will gleich los, und bleibt
Geschwister, wenn nur noch ein Stück übrig ist
Wenn jemand beim Film ständig fragt, wer das ist
Der Freund, der jede Rechnung auf den Cent teilt
Wenn du heimlich überrascht werden sollst und alles schon weißt
`) },
  { id: 'essen', name: 'Essen', items: L(`
Wenn die Pizza endlich kommt
Diät, Tag eins, 10 Uhr
Ich vor dem Kühlschrank um Mitternacht
Wenn das Rezept sagt: Gelingt immer
Die letzte Pommes, die unter den Tisch fällt
Wenn jemand fragt, ob er mal probieren darf
Kochen ohne Einkaufen, Kapitel eins
Wenn du hungrig einkaufen gehst
Das Essen auf dem Foto und das Essen auf meinem Teller
Wenn der Toast auf der falschen Seite landet
Der Rauchmelder, mein strengster Restaurantkritiker
Wenn die Eisdiele deine Sorte nicht mehr hat
Ich, nachdem ich nur noch eine kleine Portion nehmen wollte
Wenn du die Suppe zum dritten Mal nachsalzt
Sich im Restaurant entscheiden müssen
`) },
  { id: 'ausreden', name: 'Ausreden', items: L(`
Die offizielle Erklärung
Ich war das nicht, weil
Meine beste Ausrede für das Zuspätkommen
Wenn du erwischt wirst und trotzdem alles abstreitest
Die Zeugenaussage des einzigen Anwesenden
Wenn die Lüge gerade noch gut lief
Versprochen, das passiert nie wieder
So sah es vorher auch schon aus
Ich habe die Nachricht leider nicht gesehen
Warum ich heute unmöglich Sport machen kann
Der Grund, warum der Müll noch hier steht
Wenn jemand fragt, wo das letzte Stück Kuchen ist
Das war Absicht, sagt
Ich wollte gerade damit anfangen
Kurz erklärt, warum alles nass ist
`) },
  { id: 'gross', name: 'Große Momente', items: L(`
Wenn der Plan zum ersten Mal funktioniert
Neues Hobby, erste Stunde
Ich nach einmal Joggen
Wenn du etwas im Sale findest, das du nie brauchst
Der Gipfel meiner Karriere
Wenn du einparkst und alle zuschauen
Die Sekunde, bevor alles schiefgeht
Wenn du endlich mal früh dran bist und niemand ist da
So fühlt sich eine aufgeräumte Wohnung an
Wenn du beim Vorbeigehen im Schaufenster gut aussiehst
Heute fange ich ein neues Leben an
Wenn jemand dich lobt und du nicht weißt, wohin mit dir
Der Urlaub auf dem Prospekt und in echt
Wenn du die Treppe nimmst und es sofort bereust
Ein Held wird nicht geboren, sondern
Zeugnis meiner Selbstbeherrschung
Wenn die Technik dich versteht, aber nur dich
Ich, nachdem ich ein Video über Handwerken gesehen habe
`) },
  { id: 'unterwegs', name: 'Unterwegs', items: L(`
Wenn das Navi sagt: Bitte wenden
Die Bahn entschuldigt sich
Kofferpacken, fünf Minuten vor Abfahrt
Wenn im Zelt etwas raschelt
Sitzen auf der Rückbank, Stunde sechs
Wenn du jemandem zurückwinkst, der nicht dich meinte
Ankunft im Hotel, Blick aufs Zimmer
Wenn der Rolltreppe plötzlich die Lust vergeht
Wandern, angeblich nur noch zehn Minuten
Der Fahrradreifen am Berg
Wenn du an der Haltestelle so tust, als kämst du gerade erst
Wenn der Sitznachbar ein Gespräch anfangen will
`) },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: L(`
Wenn das Geschenk eindeutig Socken sind
Die Lichterkette, die nur halb leuchtet
Wenn du dich über das Geschenk freuen musst
Heiligabend, die Geschäfte haben zu
Nach dem dritten Teller beim Festessen
Wenn jemand verlangt, dass du ein Gedicht aufsagst
Der Baum, der auf dem Parkplatz kleiner aussah
Plätzchen backen, Ergebnis
`) },
  { id: 'silvester', name: 'Silvester', saison: 'silvester', items: L(`
Mein guter Vorsatz am zweiten Januar
Wenn du um halb zwölf schon schlafen willst
Jahresrückblick in einem Bild
Wenn beim Countdown alle falsch zählen
Das neue Jahr, erste Lieferung
Wenn die Wunderkerze nicht angeht
`) },
  { id: 'sommer', name: 'Sommer', saison: 'sommer', items: L(`
35 Grad und kein Schatten
Wenn die Luftmatratze in der Nacht aufgibt
Sonnenbrand in Form der Sonnenbrille
Wenn die Wespe genau dein Getränk will
Das Eis schmilzt schneller, als du isst
Erster Sprung ins viel zu kalte Wasser
`) },
];
