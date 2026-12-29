import { useEffect, useState } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, ziel } from '../../core/settings';
import { Art, Btn, cx, Eingabe, Fit, Frage, Namen, Reihum, Rundenpunkte, Screen, Schnipsel, WeiterKnopf } from '../../ui/kit';
import { pakete } from './inhalt';
import './stil.css';

interface S { phase: 'schreiben' | 'zuordnen' | 'aufdecken'; frage: string; paket: string; schreiber: string[]; antworten: Record<string, string>; reihe: string[]; i: number; tipp: string; entlarvt: string[] }
const gleich = (a: string, b: string) => a.toLocaleLowerCase('de') === b.toLocaleLowerCase('de');

/** Antworten immer gleich groß: die Länge soll niemanden verraten */
function Zettel({ text }: { text: string }) {
  return <div class="g-entlarvt-zettel" data-t="antwort"><p>{text}</p></div>;
}
const Maske = () => <svg viewBox="0 0 320 120" preserveAspectRatio="none" aria-hidden="true">
  <path fill="var(--c)" d="M0 8C60 0 110 10 160 22 210 10 260 0 320 8v70c-8 30-46 42-84 38-34-3-48-32-76-32s-42 29-76 32C46 120 8 108 0 78z" />
  <path fill="var(--k)" d="M38 44c22-14 62-8 72 8-10 22-58 24-72-8zM282 44c-22-14-62-8-72 8 10 22 58 24 72-8z" />
</svg>;

/** Gruppe tippt auf eine Person. Richtig: alle außer ihr +1. Falsch: sie +2. */
function tippen(g: G<S, string>, id: string) {
  const s = g.state; let reihe = s.reihe;
  // Zwei gleiche Antworten: beide Namen gelten
  const j = reihe.indexOf(id);
  if (j > s.i && gleich(s.antworten[id], s.antworten[reihe[s.i]])) { reihe = [...reihe]; [reihe[s.i], reihe[j]] = [reihe[j], reihe[s.i]]; }
  const wer = reihe[s.i];
  g.set({ reihe, tipp: id, entlarvt: [...s.entlarvt, wer], phase: 'aufdecken' });
  if (id === wer) g.punkt(g.players.map(p => p.id).filter(i => i !== wer), 1); else g.punkt(wer, 2);
}

function Zuordnen({ g }: { g: G<S, string> }) {
  const s = g.state, offen = g.players.filter(p => s.schreiber.includes(p.id) && !s.entlarvt.includes(p.id)), rest = offen.length === 1;
  return <Screen ton="farbe" klasse="g-entlarvt-wahl" titel={`Antwort ${s.i + 1} von ${s.reihe.length}`}
    fuss={rest ? <Btn t="rest" onClick={() => g.set({ tipp: '', entlarvt: [...s.entlarvt, s.reihe[s.i]], phase: 'aufdecken' })}>Maske runter</Btn> : undefined}>
    <p class="gro">{s.frage}</p>
    <Zettel key={s.i} text={s.antworten[s.reihe[s.i]]} />
    {rest ? <><p class="gro">Nur eine Person ist noch übrig. Dafür gibt es keine Punkte.</p><div class="g-entlarvt-figur"><Art id="entlarvt" /></div></>
      : <><p class="gro">Wer war das? Einigt euch und tippt den Namen an.</p><Namen players={offen} onPick={id => tippen(g, id)} /></>}
  </Screen>;
}

/** Die Maske wird vom Namen gezogen */
function Aufdecken({ g }: { g: G<S, string> }) {
  const s = g.state, wer = s.reihe[s.i], letzte = s.i >= s.reihe.length - 1, [ab, setAb] = useState(false);
  useEffect(() => {
    g.sfx('trommel');
    const t = setTimeout(() => { setAb(true); g.sfx(s.tipp && s.tipp !== wer ? 'falsch' : 'tusch'); g.buzz([60, 40, 120]); }, 900);
    return () => clearTimeout(t);
  }, []);
  const richtig = s.tipp === wer;
  return <Screen titel={`Antwort ${s.i + 1} von ${s.reihe.length}`} fuss={letzte ? <WeiterKnopf g={g} /> : <Btn t="weiter" onClick={() => g.set({ i: s.i + 1, tipp: '', phase: 'zuordnen' })}>Nächste Antwort</Btn>}>
    <Zettel text={s.antworten[wer]} />
    <div class={cx('g-entlarvt-buehne', ab && 'ab')} data-t="maske" data-da={ab ? 1 : 0}>
      <div class="g-entlarvt-name"><Fit max={110}>{g.name(wer)}</Fit></div>
      <div class="g-entlarvt-maske"><Maske /></div>
      {ab && <Schnipsel n={richtig ? 30 : 10} />}
    </div>
    {ab && <>
      <p class="g-entlarvt-spruch h" data-t="spruch">{!s.tipp ? 'Die letzte Maske fällt.' : richtig ? 'Entlarvt! Alle anderen bekommen 1 Punkt.' : `Nicht ${g.name(s.tipp)}! ${g.name(wer)} bekommt 2 Punkte.`}</p>
      <Rundenpunkte g={g} /></>}
  </Screen>;
}

const spiel: GameModule<S, string> = {
  settings: [
    { key: 'schreiber', label: 'Höchstens so viele schreiben', hilfe: 'Sind mehr dabei, wird ausgelost. Die anderen raten nur.', typ: 'zahl', std: 8, min: 3, max: 10 },
    runden(3, 15), ziel(),
  ],
  regeln: ['Alle bekommen dieselbe Frage und tippen nacheinander geheim eine Antwort ein.', 'Danach kommen die Antworten gemischt und ohne Namen auf den Tisch.', 'Ihr ratet gemeinsam, wer was geschrieben hat, und tippt den Namen an.', 'Richtig geraten: Alle außer der schreibenden Person bekommen 1 Punkt. Falsch geraten: Sie bekommt 2.', 'Bei großen Runden schreiben nur ein paar, die anderen raten mit.'],
  pakete,
  eigene: { felder: [{ key: 'f', label: 'Frage' }], bauen: f => f.f?.trim() || null, zeigen: t => t },
  start(g) {
    const [k] = g.draw(1), los = new Set(g.shuffle(g.players).slice(0, g.settings.schreiber).map(p => p.id));
    return { phase: 'schreiben', frage: k.v, paket: k.paket, schreiber: g.players.filter(p => los.has(p.id)).map(p => p.id), antworten: {}, reihe: [], i: 0, tipp: '', entlarvt: [] };
  },
  View({ g }) {
    const s = g.state;
    if (s.phase === 'schreiben') return <Reihum<string> g={g} k="schreiben" art="entlarvt" titel="Schreiben" players={g.players.filter(p => s.schreiber.includes(p.id))}
      hinweis={s.schreiber.length < g.players.length ? 'Ausgelost zum Schreiben. Alle anderen schauen weg.' : undefined}
      fragen={(p, fertig) => <Screen ton="farbe" titel={`${p.name} schreibt`}>
        <span class="etikett">{s.paket}</span><Frage>{s.frage}</Frage>
        <Eingabe max={60} platz="Kurz und knapp" okText="Abgeben" onOk={fertig} />
        <p class="gro">Niemand erfährt, dass es von dir ist. Vorerst.</p>
      </Screen>}
      onFertig={w => g.set({ antworten: w, reihe: g.shuffle(s.schreiber), phase: 'zuordnen' })} />;
    if (s.phase === 'zuordnen') return <Zuordnen key={s.i} g={g} />;
    return <Aufdecken key={s.i} g={g} />;
  },
};
export default spiel;
