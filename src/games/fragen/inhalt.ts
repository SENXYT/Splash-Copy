import type { Paket } from '../../core/types';
/** f = Frage, a = Anschlussfrage, d = Tiefe (1 albern, 2 persönlich, 3 tief) */
export interface Frage { f: string; a: string; d: 1 | 2 | 3 }
/** "d|Frage|Anschlussfrage", ein Eintrag pro Zeile */
const L = (s: string): Frage[] => s.trim().split('\n').map(z => { const [d, f, a] = z.split('|').map(x => x.trim()); return { f, a, d: Number(d) as 1 | 2 | 3 }; });
export const pakete: Paket<Frage>[] = [
  { id: 'quatsch', name: 'Quatsch', items: L(`
1|Welches Tier wäre als Chef am unerträglichsten?|Was würde es in der ersten Besprechung sagen?
1|Wenn dein Kühlschrank reden könnte: Worüber würde er sich beschweren?|Und hätte er damit recht?
1|Welches Geräusch kannst du erschreckend gut nachmachen?|Magst du es uns einmal zeigen?
1|Du darfst ein Wort für immer verbieten. Welches?|Was hat dir das Wort angetan?
1|Welche Sportart sollte es geben, in der du sofort Weltspitze wärst?|Wie sieht das Training dafür aus?
1|Mit welchem Gegenstand aus diesem Raum würdest du eine Zombiewelle überstehen?|Wie genau setzt du ihn ein?
1|Wie hieße deine Autobiografie, wenn sie ein Kochbuch wäre?|Welches Rezept steht auf der ersten Seite?
1|Welches Gemüse wird völlig überschätzt?|Wer hat ihm das Ansehen verschafft?
1|Du bist einen Tag lang so groß wie eine Büroklammer. Wohin gehst du?|Wovor hast du dabei am meisten Angst?
1|Welchen völlig unnützen Zauber hättest du gern?|Bei welcher Gelegenheit zauberst du zuerst?
1|Was wäre das schlechteste Motto für einen Freizeitpark?|Welche Attraktion passt dazu?
1|Welche Alltagssache sollte eine eigene Titelmelodie haben?|Wie klingt sie ungefähr?
1|Mit wem aus einem Märchen würdest du nie in eine WG ziehen?|Was wäre der erste Streit?
1|Welchen Beruf würde deine Lieblingstasse ausüben?|Ist sie gut darin?
1|Was ist die seltsamste Sache, die du schon einmal ernsthaft gegoogelt hast?|Und was hast du dabei gelernt?`) },
  { id: 'damals', name: 'Kindheit', items: L(`
1|Was war als Kind deine überzeugendste Ausrede?|Hat sie wirklich einmal geklappt?
1|Welches Spiel hast du erfunden, dessen Regeln niemand verstanden hat?|Wer hat dabei immer gewonnen?
1|Was hast du als Kind völlig falsch verstanden?|Wann ist dir der Irrtum aufgefallen?
1|Welches Kleidungsstück wolltest du als Kind nie wieder ausziehen?|Was ist aus ihm geworden?
2|Wovor hattest du als Kind Angst, ohne es jemandem zu sagen?|Wie bist du die Angst losgeworden?
2|Welcher Geruch bringt dich sofort in deine Kindheit zurück?|Welche Szene siehst du dann vor dir?
2|Wer hat dir als Kind etwas beigebracht, das du heute noch kannst?|Denkst du dabei an diese Person?
2|Was wolltest du werden, und was ist davon geblieben?|Wo steckt es heute in deinem Alltag?
2|Welcher Ort aus deiner Kindheit fehlt dir?|Würdest du heute noch einmal hingehen?
2|Wann hast du dich zum ersten Mal richtig erwachsen gefühlt?|Hat das Gefühl gehalten?
2|Welche Familienregel fandest du damals unfair und heute sinnvoll?|Würdest du sie weitergeben?
3|Was hätte dein zehnjähriges Ich an dir heute enttäuscht?|Und worauf wäre es stolz?
3|Welchen Satz aus deiner Kindheit trägst du bis heute mit dir herum?|Hilft er dir oder bremst er dich?
3|Was hättest du damals gebraucht und nicht bekommen?|Kannst du es dir heute selbst geben?
3|Welcher Moment hat verändert, wie du Erwachsene gesehen hast?|Wie siehst du das inzwischen?`) },
  { id: 'alltag', name: 'Alltag', items: L(`
1|Welche Hausarbeit würdest du gegen jede Summe eintauschen?|Wer soll sie stattdessen machen?
1|Was ist dein seltsamstes Ritual vor dem Einschlafen?|Was passiert, wenn du es weglässt?
1|Bei welchem Lied ertappst du dich beim Mitsingen, obwohl du es nicht magst?|Singst du uns eine Zeile vor?
1|Was liegt seit Ewigkeiten auf deinem Stuhl, Tisch oder Boden?|Wann wird es seinen Platz finden?
2|Woran merken andere, dass du gerade gestresst bist?|Was hilft dir dann wirklich?
2|Welche kleine Sache macht deinen Tag sofort besser?|Wann hattest du sie zuletzt?
2|Wofür gibst du gern zu viel Geld aus?|Was bekommst du dafür, das sich nicht kaufen lässt?
2|Was schiebst du gerade vor dir her?|Was wäre der kleinste erste Schritt?
2|Wie sieht für dich ein gelungener Sonntag aus?|Wie oft bekommst du so einen?
2|Welche Angewohnheit anderer findest du überraschend sympathisch?|Bei wem ist sie dir zuletzt aufgefallen?
2|Wann am Tag bist du am meisten du selbst?|Was tust du dann?
3|Womit verbringst du viel Zeit, obwohl es dir nicht wichtig ist?|Was würdest du lieber damit anfangen?
3|Wann hast du das letzte Mal wirklich nichts gemusst?|Wie hat sich das angefühlt?
3|Was in deinem Alltag würdest du sehr vermissen, wenn es morgen weg wäre?|Sagst du dem genug Danke?
3|Wofür hättest du gern mehr Geduld, und zwar mit dir selbst?|Was würde sich dadurch ändern?`) },
  { id: 'freunde', name: 'Freundschaft', items: L(`
1|Wer hier würde im Dschungel zuerst eine Schlange streicheln?|Was spricht für deine Wahl?
1|Welchen Spitznamen hättest du dir selbst nie ausgesucht?|Wie ist er entstanden?
1|Wofür würden deine Freunde dich sofort anrufen, obwohl du es nicht kannst?|Gehst du trotzdem ran?
1|Welche Geschichte über dich wird viel zu oft erzählt?|Was stimmt daran nicht?
2|Wann hast du gemerkt, dass aus jemandem hier mehr als ein Bekannter wurde?|Was war das für ein Moment?
2|Was macht jemand richtig, der dich aufmuntern will?|Und was sollte man lieber lassen?
2|Welches Kompliment hast du nie vergessen?|Glaubst du es inzwischen?
2|Was bewunderst du an der Person links von dir?|Hast du ihr das schon einmal gesagt?
2|Mit wem würdest du gern wieder Kontakt aufnehmen?|Was würdest du als Erstes schreiben?
2|Woran erkennst du, dass du jemandem vertrauen kannst?|Wie lange dauert das bei dir?
3|Wobei fällt es dir schwer, um Hilfe zu bitten?|Wen würdest du am ehesten fragen?
3|Wann hat dich jemand aufgefangen, ohne dass du darum gebeten hast?|Weiß die Person, wie viel das war?
3|Was möchtest du, dass deine Freunde über dich wissen, aber selten hören?|Warum sagst du es so selten?
3|Welche Freundschaft hat dich am meisten verändert?|In welche Richtung?
3|Bei wem hast du etwas gutzumachen?|Was hält dich noch davon ab?
3|Was bedeutet es für dich, für jemanden da zu sein?|Wann ist dir das zuletzt gelungen?`) },
  { id: 'traeume', name: 'Träume und Pläne', items: L(`
1|Du eröffnest einen Laden, der garantiert pleitegeht. Was verkaufst du?|Wie heißt er?
1|Welche Insel würdest du gern besitzen, und was wäre dort verboten?|Wer darf dich besuchen?
1|Wofür würdest du gern einmal einen Preis bekommen?|Wie beginnt deine Dankesrede?
1|Welches Fahrzeug würdest du für immer gegen dein jetziges tauschen?|Wohin fährst du zuerst?
2|Was würdest du gern können, ohne es je geübt zu haben?|Warum übst du es nicht einfach?
2|Welcher Ort steht ganz oben auf deiner Liste?|Was willst du dort unbedingt erleben?
2|Wenn du ein Jahr frei hättest: Womit fängst du an?|Und was käme im letzten Monat?
2|Welches Projekt liegt angefangen in deiner Schublade?|Was müsste passieren, damit du es beendest?
2|Wie stellst du dir dein Zuhause in zehn Jahren vor?|Was darf dort auf keinen Fall fehlen?
3|Welchen Traum hast du leise aufgegeben?|Ist er wirklich ganz weg?
3|Was würdest du versuchen, wenn Scheitern niemand bemerken würde?|Was fürchtest du an den Zuschauern?
3|Woran willst du in zehn Jahren erkennen, dass es gute Jahre waren?|Was davon gibt es heute schon?
3|Welche Entscheidung steht gerade bei dir an?|Wohin zieht dich dein Bauch?
3|Was soll von dir bleiben, wenn du alt bist?|Wer soll sich daran erinnern?
3|Welche Version von dir wärst du gern öfter?|Was lockt diese Version hervor?`) },
  { id: 'waswaere', name: 'Was wäre wenn', items: L(`
1|Du wirst für eine Woche Königin oder König. Welches Gesetz kommt zuerst?|Wer bricht es als Erster?
1|Wenn du nur noch in Liedzeilen antworten dürftest: Wie lange hältst du durch?|Was wäre deine erste Zeile?
1|Du kannst mit einer Tierart sprechen. Mit welcher?|Was fragst du sie zuerst?
1|Du findest einen Knopf, der alle Wecker der Welt abschaltet. Drückst du?|Wem würdest du es verschweigen?
2|Du könntest einen Tag noch einmal erleben. Welchen?|Würdest du etwas anders machen?
2|Du darfst mit jemandem für einen Tag das Leben tauschen. Mit wem?|Was willst du dabei herausfinden?
2|Morgen könntest du eine neue Eigenschaft haben. Welche wählst du?|Welche alte gibst du dafür ab?
2|Du gewinnst genug Geld, um nie wieder arbeiten zu müssen. Was tust du am Montag?|Und am Montag in einem Jahr?
2|Wenn du in einer anderen Zeit leben müsstest: welche?|Was würde dir von heute fehlen?
2|Du könntest eine Sache an deiner Stadt sofort ändern. Welche?|Wem würde das am meisten helfen?
3|Du kannst deinem früheren Ich genau einen Satz schicken. Welchen?|Hätte es auf dich gehört?
3|Du erfährst eine Wahrheit über deine Zukunft. Willst du sie hören?|Was macht dich so sicher?
3|Wenn niemand dich beurteilen könnte: Was würdest du ändern?|Wessen Urteil wiegt für dich am schwersten?
3|Du darfst eine Erinnerung für immer in voller Schärfe behalten. Welche?|Wer kommt darin vor?
3|Wenn du eine Sorge für immer ablegen könntest: welche?|Wer wärst du ohne sie?`) },
  { id: 'kopf', name: 'Nachdenklich', items: L(`
2|Worüber hast du deine Meinung in letzter Zeit geändert?|Wer oder was hat dich überzeugt?
2|Was wird deiner Meinung nach viel zu selten gelobt?|Wem würdest du das Lob geben?
2|Was macht für dich einen guten Menschen aus?|Kennst du so jemanden?
3|Wann warst du zuletzt wirklich stolz auf dich?|Hast du es jemandem erzählt?
3|Was hast du durch einen Fehler gelernt, das dir kein Erfolg beigebracht hätte?|Würdest du den Fehler wieder machen?
3|Wofür bist du dankbar, obwohl es damals wehgetan hat?|Ab wann konntest du das so sehen?
3|Was verstehen Menschen an dir oft falsch?|Was wäre die richtige Lesart?
3|Wann fühlst du dich am wenigsten allein?|Was braucht es dafür?
3|Welche Frage würdest du gern jemandem stellen, traust dich aber nicht?|Was könnte schlimmstenfalls passieren?
3|Was hat dich in diesem Jahr stärker gemacht?|Woran merkst du das?
3|Was würdest du gern verzeihen können?|Was müsste dafür geschehen?
3|Wann hast du Mut gebraucht, und niemand hat es gesehen?|Was hat dich angetrieben?`) },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: L(`
1|Welches Weihnachtslied sollte eine lange Pause bekommen?|Womit ersetzen wir es?
1|Was war das seltsamste Geschenk, das du je ausgepackt hast?|Wie überzeugend war deine Freude?
2|Welcher Weihnachtsbrauch gehört für dich unbedingt dazu?|Wer hat ihn eingeführt?
2|Welches Geschenk hast du gemacht, auf das du heute noch stolz bist?|Wie kamst du darauf?
3|Wen vermisst du an den Feiertagen am meisten?|Was erinnert dich an diese Person?
3|Was wünschst du dir, das in keine Schachtel passt?|Wer könnte dir dabei helfen?`) },
  { id: 'silvester', name: 'Silvester', saison: 'silvester', items: L(`
1|Welcher Vorsatz hat bei dir die kürzeste Lebensdauer gehabt?|Wie viele Stunden waren es?
1|Wenn dieses Jahr ein Film wäre: Wie hieße er?|Wer spielt dich?
2|Was war dein schönster Abend in diesem Jahr?|Wer war dabei?
2|Worauf freust du dich im neuen Jahr?|Was kannst du dafür jetzt schon tun?
3|Was lässt du in diesem Jahr zurück?|Fällt dir der Abschied leicht?
3|Was möchtest du in einem Jahr über dich sagen können?|Was wäre der erste Schritt dorthin?`) },
  { id: 'sommer', name: 'Sommer', saison: 'sommer', items: L(`
1|Welche Eissorte beschreibt dich am besten?|Und welche Waffel passt dazu?
1|Was ist dein größtes Talent beim Zelten?|Wer muss den Rest übernehmen?
2|Wie klingt für dich ein perfekter Sommerabend?|Wann hattest du zuletzt einen?
2|Welche Ferienerinnerung erzählst du immer wieder?|Was lässt du dabei weg?
3|Was hast du einmal in einem Sommer verstanden, das geblieben ist?|Was war der Auslöser?
3|Wo warst du so zufrieden, dass du nicht weg wolltest?|Was hatte dieser Ort, was dir sonst fehlt?`) },
];
