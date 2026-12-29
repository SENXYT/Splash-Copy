import type { Paket } from '../../core/types';
/** typ W = Wahrheit, P = Pflicht. d: 1 entspannt, 2 mittel, 3 braucht Mut. zeit in Sekunden = Aufgabe mit Uhr */
export interface Aufgabe { t: string; typ: 'W' | 'P'; d: 1 | 2 | 3; zeit?: number }
/** "d|Text" oder "d|Text|Sekunden", ein Eintrag pro Zeile */
const L = (typ: 'W' | 'P', s: string): Aufgabe[] => s.trim().split('\n').map(z => { const [d, t, zeit] = z.split('|').map(x => x.trim()); return { t, typ, d: Number(d) as 1 | 2 | 3, ...(zeit ? { zeit: Number(zeit) } : {}) }; });
export const pakete: Paket<Aufgabe>[] = [
  { id: 'albern', name: 'Albern', items: [...L('W', `
1|Welches Geräusch machst du, wenn du glaubst, dass dich keiner hört?
1|Mit welchem Gegenstand hast du schon einmal ernsthaft geredet?
1|Welches Tier wärst du an einem Montagmorgen und warum?
2|Was ist das Seltsamste, das du je gegessen hast, weil du neugierig warst?
1|Welches Wort hast du jahrelang falsch ausgesprochen?
2|Welche Angewohnheit von dir würde ein Außerirdischer am merkwürdigsten finden?
1|Welchen Namen hättest du dir als Kind selbst gegeben?
2|Was war deine peinlichste Frisur?
1|Welches Lied singst du immer mit falschem Text?
2|Worüber hast du zuletzt so gelacht, dass du nicht mehr reden konntest?
1|Welche völlig nutzlose Sache kannst du richtig gut?
2|Wovor gruselst du dich, obwohl es eigentlich harmlos ist?
1|Welches Kleidungsstück liebst du, obwohl alle davon abraten?
2|Wann hast du zuletzt so getan, als hättest du einen Witz verstanden?
1|Was machst du immer, bevor du einschläfst, und keiner weiß es?
2|Welche Ausrede hast du schon mehr als dreimal benutzt?
1|Was würdest du als Erstes tun, wenn du einen Tag lang eine Katze wärst?
2|Bei welchem Tanzschritt hört für dich alles auf?
1|Welche Kombination beim Essen magst du, die andere eklig finden?`), ...L('P', `
1|Sprich bis zu deinem nächsten Zug nur wie eine Nachrichtensprecherin oder ein Nachrichtensprecher.
1|Spiele einen Toaster, dem gerade etwas Wichtiges eingefallen ist.
2|Tanze zu einer Melodie, die du selbst laut summst.|20
1|Mach so viele verschiedene Tiergeräusche nacheinander, wie du schaffst.|20
2|Erkläre der Runde mit ernster Miene, warum Socken eigentlich Fische sind.|30
1|Gehe durch den Raum wie ein Pinguin, der es sehr eilig hat.
2|Sing „Alle meine Entchen“ als große Opernarie.
1|Zieh die schrecklichste Grimasse, die du kannst, und halte sie.|10
2|Verkaufe der Gruppe deinen linken Daumen wie in einer Werbesendung.|30
1|Sag deinen vollen Namen rückwärts, so gut es geht.
2|Spiele eine Wetterfee, die das Wetter in diesem Zimmer vorhersagt.|30
1|Lache zehn Sekunden lang wie ein Bösewicht.|10
2|Erfinde auf der Stelle einen Werbespruch für Staub und ruf ihn dreimal.
1|Beweg dich wie ein Roboter, dem die Batterie ausgeht.|20
3|Führe einen Ballettauftritt auf, inklusive Verbeugung.|20
2|Rede über Kartoffeln, als wärst du tief gerührt.|30
1|Belle dreimal und knurre danach sehr höflich.
3|Halte eine Dankesrede für den Preis „Bestes Niesen des Jahres“.|30
2|Sprich den nächsten Satz von jeder Person als Echo mit, bis du wieder dran bist.`)] },
  { id: 'mutig', name: 'Mutig', items: [...L('W', `
3|Wann hast du zuletzt geschwindelt und bist nicht erwischt worden?
3|Welche Meinung von dir traust du dich selten laut zu sagen?
2|Wovor hast du dich gedrückt und es bis heute nicht nachgeholt?
3|Was hast du schon einmal kaputtgemacht und niemandem gesagt?
2|Welche Fähigkeit hättest du gern, um die du jemanden beneidest?
3|Über welchen Fehler ärgerst du dich heute noch?
2|Wann hast du zuletzt nachgegeben, obwohl du recht hattest?
3|Was wäre dein größter Wunsch, wenn niemand lachen dürfte?
2|Welches Geschenk hat dir nicht gefallen, aber du hast dich begeistert bedankt?
3|Wann hattest du zuletzt richtig Herzklopfen?
2|Was schiebst du gerade vor dir her?
3|Welche Eigenschaft an dir würdest du sofort ändern, wenn du könntest?
2|Bei welchem Film oder Buch hast du geweint und es nicht zugegeben?
2|Was hast du schon einmal behauptet zu kennen, ohne je davon gehört zu haben?
3|Wofür hättest du dich längst entschuldigen sollen?
2|In welcher Sache bist du viel schlechter, als du tust?
3|Was macht dir an der Zukunft ein bisschen Sorge?
2|Welche Regel zu Hause hast du heimlich gebrochen?
2|Auf welche Kleinigkeit reagierst du viel zu empfindlich?`), ...L('P', `
3|Sing zehn Sekunden lang ein Lied deiner Wahl, so laut und überzeugt du kannst.|10
2|Halte eine Minute lang Blickkontakt mit jemandem, ohne zu lachen.|60
3|Halte aus dem Stegreif eine Rede, warum du die Welt regieren solltest.|45
2|Stell dich hin und halte ein Bein in der Luft, bis die Zeit um ist.|30
3|Zeig deinen besten Tanzschritt und bring ihn einer Person bei.|45
2|Lass die Gruppe dir ein Wort geben und reime darauf drei Zeilen.|45
3|Erzähle einen Witz. Lacht niemand, erzähl noch einen.
2|Mach der ganzen Runde nacheinander ein ehrliches Kompliment.
3|Spiele pantomimisch einen Moment, der dir wirklich passiert ist, bis jemand ihn errät.|60
2|Geh in die tiefe Hocke und zähle dabei rückwärts von zwanzig.|30
3|Führe ein Selbstgespräch zwischen deinem fleißigen und deinem faulen Ich.|45
2|Sprich eine Zeile aus der Bedienungsanleitung deines Lebens, die du ernst meinst.
3|Lass die Gruppe entscheiden, welches Tier du zehn Sekunden lang spielst.|10
2|Balanciere auf einem Fuß und sag dabei das Alphabet so weit du kommst.|30
3|Kommentiere wie beim Sport laut alles, was die anderen gerade tun.|30
2|Halte die Arme seitlich ausgestreckt und lächle dabei, als wäre es ganz leicht.|45
3|Stell dich in die Mitte und lass dich eine halbe Minute lang anschauen, ohne eine Miene zu verziehen.|30
2|Nenne fünf Dinge, die du an dir selbst magst.|30
3|Imitiere eine Person aus der Runde freundlich, bis alle sie erkennen. Nur mit ihrem Einverständnis.|45`)] },
  { id: 'erinnerung', name: 'Erinnerungen', items: [...L('W', `
1|Was ist deine früheste Erinnerung?
1|Welches Spielzeug hast du als Kind nie aus der Hand gelegt?
1|Was wolltest du als Kind unbedingt werden?
2|Wofür hast du als Kind den größten Ärger bekommen?
1|Welches Essen erinnert dich sofort an früher?
2|Wann hast du dich zum ersten Mal richtig erwachsen gefühlt?
1|Welcher Urlaub ist dir am stärksten im Kopf geblieben und warum?
2|Was war dein peinlichster Moment in der Schule?
1|Welches war das erste Lied, das du auswendig konntest?
2|Wen hast du als Kind heimlich bewundert?
1|Welches Versteck war früher dein bestes?
2|Was hast du als Kind geglaubt, das völlig falsch war?
1|Welches Kostüm hast du am liebsten getragen?
2|Wann warst du zuletzt richtig stolz auf dich?
1|Welches Haustier oder Wunschtier hatte bei dir einen Namen?
2|Was ist dein schönster Zufall, den du je erlebt hast?
1|Welcher Geruch bringt dich in Gedanken sofort woandershin?
2|Welchen Rat von früher verstehst du erst heute?
2|Bei welcher Gelegenheit hast du dich total verlaufen?`), ...L('P', `
1|Spiele pantomimisch dein liebstes Kinderspiel, bis jemand es errät.|45
1|Sing das erste Kinderlied, das dir einfällt, mit allen Bewegungen.
2|Führe vor, wie du als kleines Kind nach dem Aufstehen geguckt hast.
1|Male mit dem Finger dein Elternhaus oder Zimmer in die Luft und beschreibe es.|45
2|Erzähle eine Geschichte von früher und bau eine Lüge ein. Die anderen suchen sie.|60
1|Zeig, wie du aussahst, wenn du als Kind kein Gemüse wolltest.
2|Spiele eine Lehrkraft von früher, ohne ihren Namen zu nennen.|30
1|Mach das Geräusch nach, das dich an dein Zuhause erinnert.
2|Beschreibe deinen ersten Schulranzen wie ein Auktionsstück.|30
1|Hüpfe wie beim Kästchenspringen einmal hin und zurück.
2|Halte die Rede, die dein siebenjähriges Ich an dich halten würde.|45
1|Zeig deine alte Lieblingspose für Fotos.
2|Nenne in der Zeit sieben Dinge, die es in deiner Kindheit ständig gab.|20
1|Stell einen Gegenstand aus deinem früheren Zimmer dar, ohne zu sprechen.|30
2|Sage einen Abzählreim auf und verteile damit ein Kompliment.
3|Sing das Lied, das du früher rauf und runter gehört hast.|20
1|Winke wie auf einer Zugfahrt in die Ferien, sehr ausführlich.
2|Erzähle in einer halben Minute deinen besten Tag, als wäre es ein Märchen.|30
1|Krieche wie früher unter einen Tisch oder setz dich auf den Boden, bis du wieder dran bist.`)] },
  { id: 'gruppe', name: 'Gruppe', items: [...L('W', `
1|Wer hier würde im Dschungel am längsten überleben?
1|Mit wem aus der Runde würdest du gern eine Woche tauschen?
2|Wer in der Runde hat dich schon einmal richtig überrascht?
1|Wem hier würdest du deine Pflanzen anvertrauen?
2|Was hast du bei jemandem aus der Runde zuerst falsch eingeschätzt?
1|Wer hier erzählt die besten Geschichten?
2|Von wem in der Runde würdest du dir gern etwas beibringen lassen?
1|Wer von euch wäre in einer Quizshow die beste Verstärkung?
2|Welchen gemeinsamen Moment mit jemandem hier vergisst du nie?
1|Wem aus der Runde würdest du eine eigene Fernsehsendung geben?
2|Wer hier kann am schlechtesten verlieren?
1|Wer von euch würde als Erstes eine Reise ins All buchen?
3|Was wünschst du dir von dieser Gruppe öfter?
1|Wer in der Runde hat das ansteckendste Lachen?
2|Wem hier hast du noch nie richtig Danke gesagt und wofür?
1|Mit wem würdest du gern eine Band gründen und wer spielt was?
2|Wer von euch bräuchte auf einer einsamen Insel die meiste Hilfe?
1|Wer hier weiß immer, wo es etwas zu essen gibt?
2|Welche Rolle spielst du deiner Meinung nach in dieser Gruppe?`), ...L('P', `
1|Gib jeder Person in der Runde einen Superheldennamen.|60
2|Spiele eine Person aus der Runde freundlich nach, bis die anderen raten, wer es ist.|45
1|Erfinde für die Gruppe einen Schlachtruf und ruft ihn gemeinsam.
2|Halte eine Lobrede auf die Person links von dir.|30
1|Sortiere alle nach Körperhaltung: Wer sitzt gerade am königlichsten?
2|Lass die Person rechts von dir eine Pose vorgeben und halte sie.|30
1|Erfinde für jeden in der Runde eine passende Titelmelodie und summe drei davon.
2|Interviewe jemanden aus der Runde, als wäre die Person gerade Weltmeister geworden.|45
1|Bringe die ganze Runde dazu, eine La-Ola-Welle zu machen.
2|Sag, was die Person gegenüber wohl gerade denkt, in ihrer Stimme.
1|Verteile drei Auszeichnungen an Leute in der Runde und begründe sie.|45
2|Spiegle die Bewegungen der Person links von dir wie ein echtes Spiegelbild.|30
1|Stell die Gruppe als Familienfoto auf und gib Anweisungen wie ein Fotograf.|45
2|Lass dir von der Runde ein Wort geben und erzähle dazu eine Geschichte über eure Freundschaft.|45
1|Zähle so viele Namen der Anwesenden rückwärts buchstabiert auf, wie du schaffst.|30
2|Moderiere die Runde an, als begänne jetzt eine große Show.|30
1|Sage jedem in der Runde mit nur einem Blick etwas Nettes.|30
3|Lass die Gruppe dir eine Frisur beschreiben und forme sie dir selbst mit den Händen.|30
2|Dirigiere die ganze Runde als Chor bei einem einzigen langen Ton.`)] },
  { id: 'kopf', name: 'Köpfchen', items: [...L('W', `
1|Welche Frage würdest du gern sicher beantwortet bekommen?
2|Worüber hast du deine Meinung in letzter Zeit geändert?
1|Was würdest du erfinden, wenn es garantiert funktionieren würde?
2|Was verstehst du bis heute nicht, obwohl alle so tun, als sei es einfach?
1|Welche Sache würdest du für einen Tag auf der ganzen Welt ändern?
2|Was hältst du für völlig überschätzt?
1|Welche Sprache würdest du gern plötzlich können?
2|Was ist der beste Rat, den du je bekommen hast?
1|Wenn du ein Museum eröffnen dürftest, was wäre darin ausgestellt?
2|Was würdest du tun, wenn du eine Woche lang keinerlei Pflichten hättest?
1|Was hast du zuletzt Neues gelernt?
2|Welche Entscheidung in deinem Leben hat mehr verändert, als du erwartet hast?
1|Welches Gesetz für den Alltag würdest du sofort einführen?
2|Woran merkst du, dass du jemandem vertraust?
1|Was würdest du gern noch bauen, basteln oder reparieren können?
2|Was bedeutet für dich ein richtig guter Tag?
3|Was möchtest du, dass Leute später einmal über dich erzählen?
2|Womit verschwendest du die meiste Zeit?
1|Welches Rätsel der Natur findest du am spannendsten?`), ...L('P', `
1|Nenne zehn Dinge, die rund sind.|30
2|Zähle von eins bis dreißig, aber klatsche statt jeder Zahl mit einer Drei.|60
1|Nenne sechs Tiere, die mit dem gleichen Buchstaben anfangen wie dein Vorname.|45
2|Sag das Alphabet rückwärts, mindestens bis zum M.|45
1|Finde in der Zeit fünf Dinge im Raum, die grün sind.|20
2|Rechne dein Alter mal sieben, laut und ohne Hilfe.|30
1|Sprich dreimal schnell: „Fischers Fritze fischt frische Fische.“
2|Sprich eine halbe Minute über Löffel, ohne „äh“ zu sagen.|30
1|Nenne fünf Berufe, bei denen man nachts arbeitet.|20
2|Bilde einen Satz, in dem jedes Wort mit S beginnt, mindestens sechs Wörter lang.|45
1|Buchstabiere „Schifffahrtsgesellschaft“ ohne Fehler.
2|Nenne sieben Länder, ohne eines aus Europa.|30
1|Erfinde ein neues Wort und erkläre, was es bedeutet.
2|Zähle acht Dinge auf, die man in einen Koffer tut, rückwärts nach dem Alphabet sortiert.|60
1|Tippe dir mit links an die Nase und mit rechts ans linke Ohr, und wechsle zehnmal.|20
2|Erkläre das Internet so, dass es ein Ritter verstehen würde.|45
3|Nenne alle Monate in alphabetischer Reihenfolge.|60
2|Dichte zwei Zeilen über diesen Abend, die sich reimen.|45
1|Nenne fünf Dinge, die man nicht anfassen kann.|20`)] },
  { id: 'traum', name: 'Träume', items: [...L('W', `
1|Wie sieht dein Traumzimmer aus?
1|Welches Land möchtest du unbedingt einmal sehen?
1|Was würdest du mit einem großen Lottogewinn zuerst tun?
2|Welchen Traum hast du aufgegeben und denkst noch manchmal daran?
1|Welchen Beruf würdest du für eine Woche ausprobieren?
2|Wo siehst du dich in zehn Jahren, wenn alles gut läuft?
1|Wenn du ein Tier halten dürftest, egal welches, welches wäre es?
2|Was möchtest du in diesem Jahr unbedingt noch schaffen?
1|Wie würde dein eigenes Restaurant heißen?
2|Welches Abenteuer traust du dir noch zu?
1|Welcher Titel stünde auf dem Buch über dein Leben?
2|Wofür würdest du gern bekannt sein?
1|In welche erfundene Welt würdest du für einen Tag reisen?
2|Was würdest du anfangen, wenn du sicher nicht scheitern könntest?
1|Wie sieht dein perfekter freier Sonntag aus?
2|Welche Sache willst du mit achtzig auf keinen Fall verpasst haben?
1|Welches Fest würdest du selbst erfinden?
2|Was würdest du an deinem Alltag sofort eintauschen, wenn du könntest?
1|Welche Aussicht hättest du gern vor deinem Fenster?`), ...L('P', `
1|Führe durch dein Traumhaus, als wäre es schon gebaut.|45
2|Halte die Eröffnungsrede für deinen Laden, den es noch nicht gibt.|45
1|Spiele pantomimisch deinen Traumberuf, bis jemand ihn errät.|45
2|Beschreibe deinen Traumurlaub, ohne die Wörter „Meer“, „Berg“ und „Sonne“.|45
1|Zeig, wie du jubelst, wenn du im Lotto gewinnst.|10
2|Gib ein Interview als weltberühmte Person, die du in zwanzig Jahren bist.|45
1|Entwirf in der Luft eine Flagge für dein eigenes Land und erkläre sie.|45
2|Präsentiere eine Erfindung, die die Welt braucht, mit Vorführung.|45
1|Stell dir vor, du landest auf dem Mond. Spiele die ersten Schritte.|20
2|Verkünde als Staatsoberhaupt dein erstes neues Gesetz.
1|Nimm deinen Traumpreis entgegen und weine ein bisschen vor Rührung.|30
2|Mach eine Werbung für deinen zukünftigen eigenen Film.|30
1|Schwimm durch den Raum wie im Traumurlaub.|20
2|Erzähle den Klappentext zu deiner Lebensgeschichte.|30
1|Spiele eine Sängerin oder einen Sänger beim letzten Ton des großen Konzerts.
2|Sag der Gruppe drei Dinge, die du dir vornimmst, als feierlichen Schwur.|30
1|Zeig, wie du in deiner Traumwohnung morgens die Fenster öffnest.
3|Sing einen selbst erfundenen Refrain über deinen größten Wunsch.|30
2|Spiele eine Reiseführung durch die Stadt, die du erfinden würdest.|45`)] },
  { id: 'weihnachten', name: 'Weihnachten', saison: 'weihnachten', items: [...L('W', `
1|Welches Weihnachtsgeschenk hat dich am meisten gefreut?
2|Hast du schon einmal heimlich ein Geschenk geöffnet?
1|Welches Weihnachtsessen könnte für dich jedes Jahr ausfallen?
1|Wie lange hast du an den Weihnachtsmann oder das Christkind geglaubt?`), ...L('P', `
1|Sing eine Strophe eines Weihnachtslieds wie in einer Rockband.|20
2|Spiele einen Weihnachtsbaum, der mit seinem Schmuck unzufrieden ist.|20
1|Sag ein Gedicht über Lebkuchen auf, das du gerade erfindest.|45
1|Lache wie der Weihnachtsmann und verteile an drei Leute unsichtbare Geschenke.`)] },
  { id: 'silvester', name: 'Silvester', saison: 'silvester', items: [...L('W', `
1|Was war dein bester Moment in diesem Jahr?
2|Welchen Vorsatz hast du letztes Jahr am schnellsten aufgegeben?
1|Was soll im neuen Jahr unbedingt anders werden?
2|Wofür bist du am Ende dieses Jahres dankbar?`), ...L('P', `
1|Zähle feierlich von zehn herunter und bejuble das neue Jahr allein.
1|Spiele eine Rakete vom Anzünden bis zum letzten Funken.|10
2|Halte eine Neujahrsansprache an diese Runde.|30
1|Sage jedem in der Runde in einem Satz etwas Gutes fürs neue Jahr voraus.|60`)] },
];
