import type { Paket } from '../../core/types';
/** Zwei ähnliche Fragen; welche die Mehrheit bekommt, wird jede Runde ausgelost */
export interface Fragepaar { a: string; b: string }
/** "Frage~Frage", ein Paar pro Zeile */
const L = (s: string): Fragepaar[] => s.trim().split('\n').map(z => { const [a, b] = z.split('~'); return { a, b }; });
export const pakete: Paket<Fragepaar>[] = [
  { id: 'alltag', name: 'Alltag', items: L(`
Wie viele Stunden schläfst du in einer normalen Nacht?~Wie viele Stunden schaust du an einem normalen Tag auf dein Handy?
Wie viele Minuten brauchst du morgens im Bad?~Wie viele Minuten brauchst du, um abends einzuschlafen?
Um wie viel Uhr stehst du am Wochenende auf?~Um wie viel Uhr gehst du unter der Woche ins Bett?
Wie oft drückst du morgens auf Schlummern?~Wie oft am Tag schaust du in den Kühlschrank?
Wie viele ungelesene Nachrichten hast du gerade ungefähr?~Wie viele Fotos hast du gestern gemacht?
Was machst du als Erstes, wenn du nach Hause kommst?~Was machst du als Letztes, bevor du schläfst?
Welche Aufgabe im Haushalt schiebst du am längsten auf?~Welche Aufgabe im Haushalt geht dir am leichtesten von der Hand?
Was liegt bei dir immer irgendwo herum?~Was suchst du am häufigsten?
Wie viele Paar Schuhe besitzt du?~Wie viele Jacken hängen bei dir an der Garderobe?
Wie viele Kissen hast du in deinem Bett?~Wie viele Handtücher benutzt du in einer Woche?
Wie viele Schlüssel hängen an deinem Bund?~Wie viele Fernbedienungen liegen bei dir herum?
Wie viele Minuten dauert deine Dusche?~Wie viele Minuten brauchst du für dein Frühstück?
Was nimmst du immer mit, wenn du aus dem Haus gehst?~Was vergisst du am häufigsten, wenn du aus dem Haus gehst?
Welches Geräusch macht dich morgens sofort wach?~Welches Geräusch regt dich am schnellsten auf?
Wie voll ist dein Handyakku meistens, wenn du ihn lädst? In Prozent.~Wie sicher bist du, dass du gerade den Herd ausgemacht hast? In Prozent.
Wie viele Tabs hast du in deinem Browser offen?~Wie viele Apps sind auf deiner ersten Handyseite?`) },
  { id: 'essen', name: 'Essen', items: L(`
Wie viele Kugeln Eis schaffst du locker?~Wie viele Pfannkuchen schaffst du locker?
Was würdest du jeden Tag essen können?~Was hast du als Kind jeden Tag essen wollen?
Welches Essen kannst du richtig gut kochen?~Welches Essen würdest du gern richtig gut kochen können?
Was gehört für dich niemals auf eine Pizza?~Was darf auf deiner Pizza auf keinen Fall fehlen?
Was isst du, wenn es schnell gehen muss?~Was isst du, wenn du Besuch beeindrucken willst?
Welches Gemüse magst du gar nicht?~Welches Gemüse isst du am liebsten roh?
Wie viele Tassen Kaffee oder Tee trinkst du am Tag?~Wie viele Gläser Wasser trinkst du am Tag?
Was kaufst du im Supermarkt immer, auch ohne Plan?~Was ist in deinem Kühlschrank fast immer abgelaufen?
Welche Süßigkeit teilst du nur ungern?~Welche Süßigkeit bietest du Gästen an?
Wie scharf magst du dein Essen? Von 0 bis 10.~Wie gut kannst du kochen? Von 0 bis 10.
Was bestellst du fast immer beim Italiener?~Was bestellst du fast immer beim Imbiss?
Welche Zutat rettet für dich jedes Gericht?~Welche Zutat versaut dir jedes Gericht?
Wie viele Brötchen isst du zum Sonntagsfrühstück?~Wie viele Stücke Kuchen nimmst du auf einer Feier?
Was schmeckt aufgewärmt besser als frisch?~Was schmeckt kalt aus dem Kühlschrank am besten?
Welches Obst isst du am liebsten?~Welche Eissorte nimmst du am liebsten?
Was ist dein Lieblingsessen aus der Kindheit?~Was war das schlimmste Essen deiner Kindheit?`) },
  { id: 'reisen', name: 'Unterwegs', items: L(`
In wie vielen Ländern warst du schon?~Wie oft bist du schon geflogen?
Wohin würdest du morgen sofort verreisen?~Wo würdest du im Alter am liebsten wohnen?
Wie viele Tage sollte ein perfekter Urlaub dauern?~Nach wie vielen Tagen bekommst du Heimweh?
Was packst du für den Urlaub immer viel zu viel ein?~Was vergisst du beim Kofferpacken am ehesten?
Wie viele Minuten brauchst du zur Arbeit oder Schule?~Wie viele Minuten Verspätung sind bei dir noch pünktlich?
Welche Stadt musst du unbedingt noch sehen?~Welche Stadt hat dir bisher am besten gefallen?
Wie viele Stunden hältst du eine Autofahrt aus?~Wie viele Stunden hältst du ohne Handy aus?
Welchen Platz nimmst du im Zug am liebsten?~Wo sitzt du im Kino am liebsten?
Was machst du auf langen Fahrten am liebsten?~Was machst du im Wartezimmer am liebsten?
Wie viele Kilometer würdest du freiwillig wandern?~Wie viele Kilometer würdest du für gutes Eis fahren?
Berge, Meer oder Stadt: Wo erholst du dich?~Berge, Meer oder Stadt: Wo willst du etwas erleben?
Welches Verkehrsmittel magst du am liebsten?~Welches Verkehrsmittel macht dich nervös?
Wie viele Minuten vor Abfahrt bist du am Bahnsteig?~Wie viele Minuten kommst du zu einer Verabredung zu früh?
Was bringst du aus dem Urlaub mit?~Was kaufst du unterwegs, obwohl es überteuert ist?
Wo hast du am unbequemsten geschlafen?~Wo schläfst du am besten?
Wie viele Nächte hast du schon im Zelt verbracht?~Wie viele Nächte hast du schon durchgemacht?`) },
  { id: 'freizeit', name: 'Freizeit', items: L(`
Wie viele Bücher hast du im letzten Jahr gelesen?~Wie viele Filme hast du im letzten Monat gesehen?
Wie viele Folgen schaust du am Stück?~Wie viele Lieder hörst du auf Dauerschleife, bevor es nervt?
Welches Hobby würdest du gern anfangen?~Welches Hobby hast du schnell wieder aufgegeben?
Was machst du an einem verregneten Sonntag?~Was machst du an einem freien Sommertag?
Welchen Sport schaust du gern an?~Welchen Sport machst du gern selbst?
Welches Spiel willst du immer gewinnen?~Bei welchem Spiel verlierst du fast immer?
Wie oft im Monat gehst du aus?~Wie oft im Monat treibst du Sport?
Welches Instrument würdest du gern spielen?~Welches Instrument geht dir auf die Nerven?
Welches Lied singst du laut mit?~Welches Lied kannst du nicht mehr hören?
Welcher Film macht dich jedes Mal glücklich?~Welchen Film haben alle gesehen, nur du nicht?
Wie viele Stunden kannst du am Stück zocken oder puzzeln?~Wie viele Stunden kannst du am Stück lernen oder arbeiten?
Wie gut kannst du tanzen? Von 0 bis 10.~Wie gern stehst du im Mittelpunkt? Von 0 bis 10.
Welche Fernsehsendung würdest du gern mal besuchen?~Bei welcher Fernsehsendung würdest du gern mitmachen?
Wie viele Leute lädst du zu deinem Geburtstag ein?~Wie viele Leute würdest du nachts um drei anrufen?
Was schaust du heimlich gern?~Was schaust du nur, weil andere es wollen?
Welches Tier beobachtest du am liebsten?~Welches Tier hättest du gern als Haustier?`) },
  { id: 'wasware', name: 'Was wäre wenn', items: L(`
Du gewinnst eine Million. Was kaufst du zuerst?~Du findest hundert Euro auf der Straße. Was machst du damit?
Welche Superkraft hättest du gern?~Welche Superkraft wäre dir im Alltag am lästigsten?
In welcher Zeit würdest du gern einen Tag leben?~Welche Zeit deines Lebens würdest du noch einmal erleben?
Welches Tier wärst du gern für einen Tag?~Welchem Tier ähnelst du morgens am meisten?
Du hast ein Jahr frei. Was tust du?~Du hast eine Stunde geschenkt. Was tust du?
Was würdest du auf eine einsame Insel mitnehmen?~Was würdest du aus einem brennenden Haus retten? Personen und Tiere zählen nicht.
Wen aus einer Geschichte oder einem Märchen würdest du gern treffen?~Als welche Märchenfigur würdest du dich verkleiden?
Du darfst eine Regel abschaffen. Welche?~Du darfst eine neue Regel für alle einführen. Welche?
Du eröffnest einen Laden. Was verkaufst du?~Du schreibst ein Buch. Worum geht es?
Welchen Beruf hättest du gern für eine Woche?~Welchen Beruf könntest du niemals machen?
Wie viele Sprachen würdest du gern sprechen?~Wie viele Zimmer soll dein Traumhaus haben?
Du bist einen Tag lang unsichtbar. Was machst du?~Ein Tag ohne Strom. Was machst du?
Wie alt würdest du gern werden?~In welchem Alter ist man deiner Meinung nach erwachsen?
Wie viele Minuten überlebst du in einem Gruselfilm?~Wie viele Tage überlebst du allein im Wald?
Was soll auf deinem Denkmal stehen?~Wie würde deine Autobiografie heißen?
Welches Gerät sollte dringend erfunden werden?~Welches Gerät sollte wieder verschwinden?`) },
  { id: 'ich', name: 'Über dich', items: L(`
Was kannst du überraschend gut?~Was kannst du überraschend schlecht?
Wovor hattest du als Kind Angst?~Wovor ekelst du dich heute?
Was wolltest du als Kind werden?~Was haben deine Eltern sich für dich vorgestellt?
Welches Fach hast du in der Schule gemocht?~Welches Fach hat dir am meisten Sorgen gemacht?
Wie geduldig bist du? Von 0 bis 10.~Wie ordentlich bist du? Von 0 bis 10.
Wann warst du zuletzt richtig stolz auf dich?~Wann hast du dich zuletzt richtig erschreckt?
Welche Angewohnheit würdest du gern loswerden?~Welche Angewohnheit anderer treibt dich in den Wahnsinn?
Mit welchem Wort beschreiben dich Freunde?~Mit welchem Wort würdest du deinen letzten Tag beschreiben?
Was bringt dich sofort zum Lachen?~Was bringt dich sofort auf die Palme?
Wie viele Geburtstage kannst du auswendig?~Wie viele Telefonnummern kannst du auswendig?
Wie alt fühlst du dich heute?~In welchem Alter war dein Leben am entspanntesten?
Was war dein liebstes Spielzeug?~Was hast du als Kind gesammelt?
Worin lässt du dich ungern helfen?~Wobei brauchst du immer Hilfe?
Wie oft am Tag sagst du Entschuldigung?~Wie oft am Tag lachst du laut?
Was würdest du gern besser verstehen?~Was erklärst du anderen ständig?
Wie mutig bist du auf einer Achterbahn? Von 0 bis 10.~Wie gut behältst du ein Geheimnis? Von 0 bis 10.`) },
  { id: 'arbeit', name: 'Schule und Arbeit', items: L(`
Wie viele E-Mails liest du an einem normalen Tag?~Wie viele Nachrichten verschickst du an einem normalen Tag?
Wie viele Minuten Pause brauchst du pro Stunde?~Wie viele Minuten hörst du konzentriert zu, bevor du abschweifst?
Was lenkt dich beim Arbeiten am meisten ab?~Was hilft dir am besten, dich zu konzentrieren?
Welche Note hattest du meistens in Mathe?~Welche Note würdest du deinem Orientierungssinn geben?
Um wie viel Uhr bist du am produktivsten?~Um wie viel Uhr hast du das tiefste Tief?
Was würdest du an deiner Schule oder Arbeit sofort ändern?~Was würdest du an deiner Schule oder Arbeit niemals ändern?
Wie viele Stifte liegen auf deinem Tisch?~Wie viele Tassen stehen gerade ungespült herum?`) },
  { id: 'weihnachten', name: 'Winterzauber', saison: 'weihnachten', items: L(`
Wie viele Plätzchen isst du an einem Adventssonntag?~Wie viele Geschenke besorgst du zu Weihnachten?
Welches Weihnachtslied magst du am liebsten?~Welches Weihnachtslied kannst du nicht mehr hören?
Wie viele Tage vor Heiligabend kaufst du das letzte Geschenk?~An wie vielen Abenden im Dezember bist du auf dem Weihnachtsmarkt?
Was wünschst du dir wirklich?~Was verschenkst du, wenn dir nichts einfällt?
Was darf beim Festessen nicht fehlen?~Was isst du an Weihnachten nur aus Höflichkeit?
Wie weihnachtlich bist du drauf? Von 0 bis 10.~Wie gut kannst du Geschenke einpacken? Von 0 bis 10.`) },
  { id: 'silvester', name: 'Silvesternacht', saison: 'silvester', items: L(`
Welchen Vorsatz nimmst du dir diesmal vor?~Welchen Vorsatz hast du am schnellsten gebrochen?
Bis wie viel Uhr bleibst du an Silvester wach?~Um wie viel Uhr stehst du an Neujahr auf?
Was war dein Höhepunkt in diesem Jahr?~Worauf freust du dich im nächsten Jahr?
Wie viele Leute umarmst du um Mitternacht?~Wie viele Vorsätze hältst du bis März durch?
Was isst du am liebsten an Silvester?~Was isst du am liebsten an Neujahr?
Wie gut war dein Jahr? Von 0 bis 10.~Wie sehr magst du Feuerwerk? Von 0 bis 10.`) },
  { id: 'sommer', name: 'Sommerferien', saison: 'sommer', items: L(`
Wie viele Kugeln Eis isst du an einem heißen Tag?~Wie oft springst du an einem heißen Tag ins Wasser?
Bei wie viel Grad fühlst du dich am wohlsten?~Ab wie viel Grad jammerst du?
Was nimmst du immer mit an den See?~Was bringst du zum Grillen mit?
Wie oft cremst du dich an einem Strandtag ein?~Wie oft im Monat grillst du im Sommer?
Wo verbringst du den Sommer am liebsten?~Wohin flüchtest du, wenn es zu heiß ist?
Wie viele Mückenstiche sammelst du an einem Sommerabend?~Wie viele Stunden liegst du freiwillig in der Sonne?`) },
];
