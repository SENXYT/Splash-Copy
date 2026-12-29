import { useEffect, useState } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, timer, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Btn, Eingabe, Fit, Frage, Namen, Reihum, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf, cx } from '../../ui/kit';
import { pakete, type Fragepaar } from './inhalt';
import './stil.css';

interface S {
  phase: 'karten' | 'ansage' | 'antworten' | 'frage' | 'wahl' | 'aufloesung';
  mehr: string; anders: string; luegner: string; beginnt: string; paket: string; antworten: Record<string, string>; verdacht?: string;
}
type P = { g: G<S, Fragepaar> };

/** Die getippten Antworten mit Namen */
function Antworten({ g }: P) {
  return <div class={cx('g-luegner-liste', g.players.length > 8 && 'viele')}>{g.players.map(p => <div key={p.id} data-t="antwort" data-id={p.id}><span>{p.name}</span><b>{g.state.antworten[p.id]}</b></div>)}</div>;
}
function Ansage({ g }: P) {
  return <Screen ton="farbe" mitte titel={`Runde ${g.runde}`} fuss={<Btn t="frage-zeigen" onClick={() => { g.set({ phase: 'frage' }); g.sfx('aufdecken'); }}>Echte Frage zeigen</Btn>}>
    <div><span class="nur">Zuerst antwortet</span><Fit max={160}>{g.name(g.state.beginnt)}</Fit></div>
    <p class="frage f2">Reihum nennt jeder laut seine Antwort.</p>
    <p class="gro">Keine Begründung, noch nicht. Merkt euch, was die anderen sagen.</p>
  </Screen>;
}
function Liste({ g }: P) {
  return <Screen titel="Das habt ihr geantwortet" fuss={<Btn t="frage-zeigen" onClick={() => { g.set({ phase: 'frage' }); g.sfx('aufdecken'); }}>Echte Frage zeigen</Btn>}>
    <Antworten g={g} />
  </Screen>;
}
function Echt({ g }: P) {
  const s = g.state, mit = g.settings.timer > 0, u = useUhr(g, 'reden', g.settings.timer || 60, { auto: mit, onEnde: () => g.sfx('zeitUm') });
  return <Screen ton="farbe" titel="Die Frage der Mehrheit" fuss={<Btn t="abstimmen" onClick={() => g.set({ phase: 'wahl' })}>Abstimmen</Btn>}>
    <div class="g-luegner-echt" data-t="echte-frage"><Frage>{s.mehr}</Frage></div>
    <p class="gro">Eine Person hatte eine andere Frage. Wessen Antwort passt nicht? Nachhaken erlaubt, Ausreden auch.</p>
    {mit && <UhrAnzeige u={u} klein />}
    {g.settings.art === 1 && <Antworten g={g} />}
  </Screen>;
}
function Wahl({ g }: P) {
  const s = g.state, [w, setW] = useState<string>();
  const urteil = () => {
    g.set({ verdacht: w, phase: 'aufloesung' });
    if (w === s.luegner) g.punkt(g.players.filter(p => p.id !== s.luegner).map(p => p.id), 2); else g.punkt(s.luegner, 3);
  };
  return <Screen titel="Auf drei zeigen alle" fuss={<Btn t="aufdecken" disabled={!w} onClick={urteil}>Aufdecken</Btn>}>
    <Fit max={110}>Wer lügt?</Fit>
    <Namen players={g.players} gewaehlt={w ? [w] : []} onPick={setW} />
  </Screen>;
}
/** Kopf im Profil, dem die Nase quer über das Plakat wächst. Auf der Nase steht, wer gelogen hat. */
function Nase({ name }: { name: string }) {
  return <div class="g-luegner-nase">
    <svg viewBox="0 0 100 170" aria-hidden="true">
      <path d="M0 8c40-12 76 8 78 46l-6 20 10 22-12 6 2 18c0 16-14 22-34 18v32H0z" fill="var(--p)" stroke="var(--k)" stroke-width="5" />
      <path d="M0 6c36-14 72 2 80 34-22-10-36-4-50 6-4 14 2 26-8 40-10 0-14 8-12 20l-10 4z" fill="var(--k)" />
      <circle cx="56" cy="56" r="7" fill="var(--k)" /><path d="M42 40q14-10 28-2M50 124q14 2 24-8" fill="none" stroke="var(--k)" stroke-width="5" stroke-linecap="round" />
    </svg>
    <div class="g-luegner-zinken"><i /><Fit max={96} min={22}>{name}</Fit></div>
  </div>;
}
function Aufloesung({ g }: P) {
  const s = g.state, ok = s.verdacht === s.luegner;
  useEffect(() => {
    g.sfx('trommel'); const t = [450, 850].map(ms => setTimeout(() => g.sfx('tick'), ms));
    t.push(setTimeout(() => { g.sfx('tusch'); g.buzz([60, 40, 100]); }, 1400)); return () => t.forEach(clearTimeout);
  }, []);
  return <Screen ton="farbe" titel="Gelogen hat" fuss={<WeiterKnopf g={g} />}>
    <Nase name={g.name(s.luegner)} />
    <p class="gro">{ok ? 'Erwischt. Alle anderen bekommen 2 Punkte.' : `${g.name(s.verdacht ?? '')} war ehrlich. ${g.name(s.luegner)} bekommt 3 Punkte.`}</p>
    <div class="g-luegner-geheim"><span>Die andere Frage war</span><b>{s.anders}</b></div>
    <Rundenpunkte g={g} />
  </Screen>;
}

const spiel: GameModule<S, Fragepaar> = {
  settings: [
    { key: 'art', label: 'Antworten', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Laut sagen' }, { wert: 1, label: 'Geheim tippen' }] },
    { ...timer(90, 0, 600, 30), label: 'Diskussion', null: 'aus' }, runden(5), ziel(),
  ],
  regeln: ['Jeder bekommt eine Frage. Alle dieselbe, nur eine Person eine ähnliche. Sie weiß es nicht.', 'Alle antworten, entweder reihum laut oder geheim getippt.', 'Dann erscheint die Frage der Mehrheit. Spätestens jetzt muss jemand schwitzen.', 'Stimmt ab. Erwischt ihr den Lügner, bekommt jeder andere 2 Punkte. Sonst bekommt er 3.'],
  pakete,
  eigene: {
    felder: [{ key: 'a', label: 'Frage' }, { key: 'b', label: 'Ähnliche Frage' }],
    bauen: f => f.a?.trim() && f.b?.trim() ? { a: f.a.trim(), b: f.b.trim() } : null,
    zeigen: t => `${t.a} / ${t.b}`,
  },
  start(g) {
    const [k] = g.draw(1), dreh = Math.random() < .5;
    return { phase: 'karten', mehr: dreh ? k.v.b : k.v.a, anders: dreh ? k.v.a : k.v.b, luegner: g.pick(g.players).id, beginnt: g.pick(g.players).id, paket: k.paket, antworten: {} };
  },
  View({ g }) {
    const s = g.state, frage = (id: string) => id === s.luegner ? s.anders : s.mehr;
    // Beide Sorten Karten sehen gleich aus: nichts darf den Lügner warnen
    if (s.phase === 'karten') return g.settings.art === 1
      ? <Reihum<string> g={g} k="tippen" art="luegner" titel="Antworten" onFertig={w => g.set({ antworten: w, phase: 'antworten' })} fragen={(p, fertig) =>
        <Screen ton="farbe" titel={p.name}><span class="etikett">Deine Frage</span><Frage klasse="g-luegner-q">{frage(p.id)}</Frage><Eingabe platz="Deine Antwort" max={40} onOk={fertig} /></Screen>} />
      : <Reihum g={g} k="karten" art="luegner" titel="Fragen" onFertig={() => g.set({ phase: 'ansage' })} zeigen={p => <><span class="etikett">Deine Frage</span><Frage>{frage(p.id)}</Frage></>} />;
    if (s.phase === 'ansage') return <Ansage g={g} />;
    if (s.phase === 'antworten') return <Liste g={g} />;
    if (s.phase === 'frage') return <Echt g={g} />;
    if (s.phase === 'wahl') return <Wahl g={g} />;
    return <Aufloesung g={g} />;
  },
};
export default spiel;
