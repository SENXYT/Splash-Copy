import type { Paket } from '../../core/types';
const L = (s: string): string[] => s.trim().split('\n').map(z => z.trim());
export const pakete: Paket<string>[] = [
  { id: 'quatsch', name: 'Quatsch', items: L(`
Wie würdest du ein neues Land nennen, wenn es dir gehört?
Erfinde eine Eissorte, die niemand kaufen will.
Was ruft ein Huhn, wenn es wirklich wütend ist?
Nenne den schlechtesten Namen für ein Segelboot.
Was steht auf der Fahne deiner eigenen Burg?
Welches Wort beschreibt das Geräusch eines beleidigten Toasters?
Erfinde eine Sportart mit höchstens fünf Wörtern.
Wie heißt dein Zirkus, und was ist die Hauptnummer?
Was wäre der schlechteste Superheldenname?
Was flüstert dein Kissen nachts?
Nenne eine Pizza, die verboten gehört.
Wie heißt ein Drache, der Angst vor Feuer hat?
Welche Schlagzeile erscheint über einen völlig normalen Dienstag?
Was steht auf der Speisekarte eines Restaurants für Gespenster?
Erfinde den Namen für ein Parfüm, das nach Keller riecht.`) },
  { id: 'alltag', name: 'Alltag', items: L(`
Welche Kleinigkeit bringt dich zuverlässig auf die Palme?
Was war das Letzte, das du in der Wohnung gesucht hast?
Welchen Satz sagst du viel zu oft?
Was liegt gerade auf deinem Nachttisch?
Womit verschwendest du am liebsten Zeit?
Welche Ausrede benutzt du, wenn du nicht rausgehen willst?
Was kannst du kochen, ohne nachzudenken?
Was hast du zuletzt zum dritten Mal aufgeschoben?
Welches Geräusch kannst du nicht ertragen?
Was kaufst du immer, obwohl du noch genug davon hast?
Womit beginnt dein perfekter Morgen?
Was machst du als Erstes in einem leeren Haus?
Welches Gerät würdest du am liebsten aus dem Fenster werfen?
Was vergisst du jedes Mal beim Verlassen der Wohnung?
Welche Aufgabe erledigst du mit übertriebener Sorgfalt?
Was steht bei dir immer auf dem Einkaufszettel?
Welche Nachricht möchtest du nie wieder bekommen?`) },
  { id: 'geheim', name: 'Kleine Geständnisse', items: L(`
Welches Lied singst du heimlich laut mit?
Was hast du als Kind kaputt gemacht und nie gestanden?
Wovor gruselst du dich, obwohl es harmlos ist?
Welches Talent verschweigst du lieber?
Wann hast du zuletzt so getan, als hättest du etwas verstanden?
Welches Essen isst du heimlich direkt aus der Packung?
Was hast du schon einmal gegoogelt und sofort den Verlauf gelöscht?
Welcher Film hat dich zum Weinen gebracht, obwohl er albern ist?
Welches Wort hast du jahrelang falsch ausgesprochen?
Worüber hast du schon einmal gelacht, als es völlig unpassend war?
Welche Regel brichst du regelmäßig?
Was machst du nur, wenn garantiert niemand zuschaut?
Welches Geschenk hast du weiterverschenkt?
Wobei tust du nur so, als könntest du es?`) },
  { id: 'was', name: 'Was wäre wenn', items: L(`
Du bist einen Tag lang unsichtbar. Was tust du zuerst?
Du gewinnst eine Million. Was ist der erste völlig unnötige Kauf?
Du darfst ein Tier als Haustier haben, egal welches. Welches?
Du bekommst eine eigene Fernsehsendung. Worum geht es?
Du landest im Jahr 1500. Womit verdienst du dein Geld?
Die Welt geht morgen unter. Was isst du heute?
Du kannst eine Sache in der Welt sofort abschaffen. Welche?
Du wirst Bürgermeisterin oder Bürgermeister. Was wird als Erstes gebaut?
Du darfst einen Feiertag erfinden. Wie heißt er?
Du bekommst drei Minuten im Radio. Was sagst du?
Du wachst als Haustier auf. Als welches, und was tust du?
Du hast eine Zeitmaschine für genau eine Stunde. Wohin geht es?
Du eröffnest ein Museum. Was wird ausgestellt?
Du sollst für eine Rakete ein Souvenir einpacken. Welches?
Du darfst eine Stunde lang ein Kaufhaus für dich haben. Was tust du?`) },
  { id: 'geschmack', name: 'Geschmacksfragen', items: L(`
Welches Essen ist völlig überbewertet?
Welche Jahreszeit ist die beste, und warum in einem Wort?
Nenne eine Kombination auf dem Brot, die nur du magst.
Was ist das schönste Geräusch der Welt?
Welche Farbe sollte es nie an Autos geben?
Was ist der beste Ort zum Nachdenken?
Welches Spiel gewinnst du fast immer?
Welches Gericht würdest du dir zum Geburtstag wünschen?
Welcher Gegenstand ist schöner, als er sein müsste?
Welche Sache aus deiner Kindheit sollte zurückkommen?
Was ist das gemütlichste Kleidungsstück, das es gibt?
Welches Tier ist heimlich der Chef im Wald?
Welcher Wochentag ist der schlimmste, und wie heißt er wirklich?
Welcher Geruch macht sofort gute Laune?
Was ist die beste Beilage, die je erfunden wurde?
Welcher Ort riecht am besten?`) },
  { id: 'gruppe', name: 'Über uns', items: L(`
Wofür würdest du der Runde einen Preis verleihen?
Was bringt diese Gruppe immer zum Lachen?
Welchen Namen bekäme unsere Band?
Was wäre das Motto unserer gemeinsamen WG?
Was würdest du auf einen Ausflug mit allen hier unbedingt mitnehmen?
Wie würdest du diese Runde in drei Wörtern beschreiben?
Welcher Ausflug sollte als Nächstes anstehen?
Was wäre unser Schlachtruf vor dem Spieleabend?
Womit würde man diese Gruppe sofort an einen Tisch locken?
Welches Tier wäre unser Maskottchen?
Was fehlt heute Abend noch?
Wie hieße der Film über diese Runde?
Welche Regel würdest du für alle Spieleabende einführen?
Was würde unsere Gruppe auf einer einsamen Insel zuerst bauen?`) },
  { id: 'kindheit', name: 'Damals', items: L(`
Was war dein Lieblingsversteck als Kind?
Welches Kuscheltier hatte den längsten Namen, und wie hieß es?
Was war dein erster Berufswunsch?
Welches Essen hast du als Kind unter den Tisch wandern lassen?
Womit konntest du stundenlang spielen?
Was war die schlimmste Frisur deiner Kindheit?
Welcher Satz deiner Eltern klingt dir noch im Ohr?
Was hast du gesammelt?
Wovor hattest du im Dunkeln Angst?
Was war das beste Spiel auf dem Schulhof?
Was wolltest du mit deinem ersten Taschengeld kaufen?
Welche Fantasiefigur hat bei dir gewohnt?
Was war deine beste Ausrede für vergessene Hausaufgaben?
Welche Sendung durfte auf keinen Fall verpasst werden?
Womit hast du heimlich unter der Bettdecke weitergemacht?`) },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: L(`
Was wäre das schlechteste Geschenk unter dem Baum?
Was singt der Weihnachtsmann heimlich unter der Dusche?
Welches Gebäck gehört abgeschafft?
Wie heißt das neunte Rentier?
Was steht ganz oben auf deinem Wunschzettel?
Womit würdest du einen Baum schmücken, wenn alle Kugeln weg wären?
Was passiert bei euch an Heiligabend garantiert?`) },
  { id: 'silvester', name: 'Silvester', saison: 'silvester', items: L(`
Welchen Vorsatz wirst du am schnellsten brechen?
Wie heißt das kommende Jahr, wenn du es taufen darfst?
Was sollte um Mitternacht vom Himmel regnen?
Was war das beste Ereignis des Jahres in drei Wörtern?
Welches Orakel liest du aus geschmolzenem Wachs?
Was lässt du im alten Jahr zurück?
Womit stößt du an?`) },
];
