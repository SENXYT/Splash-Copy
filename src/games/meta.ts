import type { Stimmung } from '../core/types';
/** Farbe c, Schriftfarbe i (Tusche/Papier), Rasterfarbe r, Akzent a und Zweitfarbe b der Illustration, Schriftbreite w, Kachelform */
export interface Meta { id: string; titel: string; text: string; min: number; max: number; minuten: number; stimmung: Stimmung[]; suche: string; c: string; i: string; r: string; a?: string; b?: string; w: number; form: 'gross' | 'halb' | 'breit' }
const K = '#17110f', P = '#f4e9d2', ROT = '#ff4b2b', GELB = '#ffd21f', GRUEN = '#1f6b4f', BLAU = '#2b59c3', ROSA = '#f29bb2', ORANGE = '#ff8a1f', MINT = '#9fd6c2', BRAUN = '#7a3b1e', OLIVE = '#b9c23a';
const m = (id: string, titel: string, text: string, minuten: number, stimmung: Stimmung[], suche: string, c: string, i: string, r: string, w: number, form: Meta['form'], a = ROT, b = GELB): Meta => ({ id, titel, text, min: 3, max: 20, minuten, stimmung, suche, c, i, r, w, form, a, b });
export const META: Meta[] = [
  m('imposter', 'Imposter', 'Alle kennen das Wort. Fast alle.', 10, ['Bluff'], 'wort undercover hochstapler geheim', ROT, K, GELB, 50, 'gross'),
  m('bombe', 'Bombe', 'Nenn was. Gib weiter. Schnell.', 5, ['Tempo'], 'ticken kategorie', GELB, K, ROT, 70, 'halb', ROT, ORANGE),
  m('werwolf', 'Werwolf', 'Das Dorf schläft. Einer nicht.', 25, ['Bluff'], 'nacht dorf seherin hexe jäger amor rollen', GRUEN, P, '#0d3a2b', 50, 'halb'),
  m('spion', 'Spion', 'Einer weiß nicht, wo wir sind.', 10, ['Bluff'], 'ort fragen agent', P, K, '#d9c9a4', 150, 'breit'),
  m('wer-eher', 'Wer würde eher', 'Auf drei zeigen alle.', 10, ['Ehrlich'], 'abstimmen zeigen', BLAU, P, '#17306e', 50, 'halb'),
  m('scharade', 'Scharade', 'Handy an die Stirn, los.', 10, ['Tempo'], 'wer bin ich stirn kippen pantomime raten', ORANGE, K, GELB, 60, 'halb', ROT, GRUEN),
  m('luegner', 'Lügner', 'Falsche Frage, ernstes Gesicht.', 10, ['Bluff'], 'andere frage bluffen', ROSA, K, ROT, 60, 'breit'),
  m('wahrheit', 'Wahrheit oder Pflicht', 'Rede oder mach was.', 15, ['Ehrlich', 'Kreativ'], 'aufgabe mutprobe', K, P, '#4a3128', 75, 'breit'),
  m('verboten', 'Verbotene Wörter', 'Sag es, ohne es zu sagen.', 15, ['Tempo'], 'erklären begriff team umschreiben', MINT, K, GRUEN, 50, 'halb'),
  m('zeichnen', 'Kritzelei', 'Zeichnen, raten, verzweifeln.', 15, ['Kreativ'], 'malen zeichnen raten bild', ORANGE, K, GELB, 50, 'halb', ROT, P),
  m('fakt', 'Fakt oder Fake', 'Klingt falsch. Ist es das?', 10, ['Quiz'], 'wahr falsch wissen', MINT, K, GRUEN, 70, 'breit'),
  m('buzzer', 'Buzzer-Imposter', 'Erkannt? Dann hau drauf.', 10, ['Bluff', 'Tempo'], 'imposter schnell', GELB, K, ORANGE, 50, 'gross', ROT, ORANGE),
  m('lieber', 'Würdest du eher', 'Zwei Übel, eine Wahl.', 10, ['Ehrlich'], 'entscheiden oder lieber', GRUEN, P, '#0d3a2b', 50, 'halb'),
  m('song', 'Song-Duell', 'Zwei Songs, eine Abstimmung.', 15, ['Kreativ'], 'musik lied', BLAU, P, '#17306e', 50, 'halb'),
  m('schaetzen', 'Schätzen', 'Wer liegt am nächsten?', 10, ['Quiz'], 'zahl raten tippen', ROT, K, '#c22f1d', 90, 'breit', '#7a1c10', GELB),
  m('zehn', '10/10, aber', 'Perfekt. Bis auf eine Sache.', 10, ['Ehrlich'], 'zehn von zehn bewerten macken', ROSA, K, '#d9688a', 60, 'halb'),
  m('wette', 'Team-Wette', 'Schafft sie das? Wetten!', 15, ['Tempo'], 'aufgabe herausforderung einsatz', GELB, K, OLIVE, 60, 'halb'),
  m('schaetzimposter', 'Schätz-Imposter', 'Einer schätzt völlig blind.', 10, ['Bluff', 'Quiz'], 'zahl frage geheim', P, K, '#d9c9a4', 60, 'breit'),
  m('entlarvt', 'Wer wird entlarvt', 'Wer hat das geschrieben?', 15, ['Ehrlich', 'Kreativ'], 'anonym antworten zuordnen', OLIVE, K, '#8a9120', 50, 'gross', ROT, BLAU),
  m('fragen', '100 Fragen', 'Von albern bis ganz tief.', 20, ['Ehrlich'], 'hundert gespräch kennenlernen', ORANGE, K, ROT, 50, 'halb', ROT, GELB),
  m('raetsel', 'Düstere Rätsel', 'Nur Ja oder Nein.', 20, ['Quiz'], 'fall krimi detektiv lösen', K, P, '#4a3128', 50, 'halb'),
  m('wortblitz', 'Wortblitz', 'Drei Wörter, wenig Zeit.', 5, ['Tempo'], 'buchstabe schnell', BLAU, P, '#17306e', 120, 'breit'),
  m('kennen', 'Wie gut kennen wir uns', 'Sag, was sie sagen.', 15, ['Ehrlich'], 'vorhersagen freunde', ROSA, K, '#d9688a', 50, 'halb'),
  m('lupe', 'Was ist das', 'Viel zu nah dran.', 10, ['Quiz'], 'bild zoom vergrößert', GRUEN, P, '#0d3a2b', 50, 'halb'),
  m('draft', 'Budget-Draft', '20 Dollar, ein Dreamteam.', 15, ['Kreativ'], 'team kaufen geld 20 $', MINT, K, GRUEN, 70, 'breit'),
  m('meme', 'Meme-Texte', 'Dein Bild, ihr Spruch.', 15, ['Kreativ'], 'foto beschriften witz', ROT, K, GELB, 50, 'halb', ORANGE, GELB),
  m('zufall', 'Zufallswahl', 'Finger drauf, einer dran.', 1, ['Tempo'], 'glücksrad pfeil finger auslosen', GELB, K, ROT, 50, 'halb'),
];
export const metaVon = (id: string) => META.find(x => x.id === id)!;
