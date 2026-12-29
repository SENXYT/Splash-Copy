import { useEffect, useState } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, ziel } from '../../core/settings';
import { Art, Btn, cx, Fit, Frage as Satz, Reihum, Rundenpunkte, Screen, Schnipsel, WeiterKnopf } from '../../ui/kit';
import { pakete, type Frage } from './inhalt';
import './stil.css';

interface S { phase: 'selbst' | 'tippen' | 'aufloesung'; f: string; o: string[]; paket: string; wer: string; teams: string[][] | null; antwort: number; tipps: Record<string, number> }
const TEAMS = ['Team Blitz', 'Team Donner'], MARKE = ['A', 'B', 'C', 'D'];

function gruppen(g: G<S, Frage>) {
  const s = g.state;
  if (!s.teams) return g.players.filter(p => p.id !== s.wer).map(p => ({ k: p.id, name: p.name, ids: [p.id] }));
  return s.teams.map((t, i) => ({ k: 't' + i, name: TEAMS[i], ids: t.filter(x => x !== s.wer) })).filter(t => t.ids.length);
}
/** Richtig +2. Keiner richtig: nichts für die Person. Alle richtig: +1 für die Person. */
function abrechnen(g: G<S, Frage>, tipps: Record<string, number>) {
  g.set({ tipps, phase: 'aufloesung' });
  const l = gruppen(g), treffer = l.filter(x => tipps[x.k] === g.state.antwort);
  for (const x of treffer) g.punkt(x.ids, 2);
  if (treffer.length === l.length) g.punkt(g.state.wer, 1);
}

function Auswahl({ g, titel, oben, okText, onOk }: { g: G<S, Frage>; titel: string; oben?: string; okText: string; onOk: (i: number) => void }) {
  const [v, setV] = useState(-1);
  return <Screen ton="farbe" titel={titel} fuss={<Btn t="antwort-ok" disabled={v < 0} onClick={() => onOk(v)}>{v < 0 ? 'Antwort antippen' : okText}</Btn>}>
    {oben && <span class="etikett">{oben}</span>}
    <Satz klasse="g-kennen-frage">{g.state.f}</Satz>
    <div class="g-kennen-figur"><Art id="kennen" /></div>
    <div class="g-kennen-liste">{g.state.o.map((t, i) => <button type="button" key={i} data-t="antwort" aria-pressed={v === i} onClick={() => { g.sfx('klick'); setV(i); }}><b class="h">{MARKE[i]}</b><span>{t}</span></button>)}</div>
  </Screen>;
}
function Teamtipp({ g }: { g: G<S, Frage> }) {
  const l = gruppen(g), i = Math.min(g.ui('ti', 0), l.length - 1), x = l[i];
  return <Auswahl key={x.k} g={g} titel={x.name} oben={`${x.ids.length > 1 ? x.ids.map(g.name).join(', ') : g.name(x.ids[0])}: Was sagt ${g.name(g.state.wer)}?`} okText="Festlegen" onOk={n => {
    const tipps = { ...g.state.tipps, [x.k]: n };
    if (i < l.length - 1) { g.set({ tipps }); g.setUi('ti', i + 1); } else abrechnen(g, tipps);
  }} />;
}

/** Die falschen Antworten werden durchgestrichen, die richtige springt nach vorn */
function Aufloesung({ g }: { g: G<S, Frage> }) {
  const s = g.state, [n, setN] = useState(0), falsch = s.o.map((_, i) => i).filter(i => i !== s.antwort), da = n > falsch.length;
  useEffect(() => {
    const t = setTimeout(() => {
      if (n < falsch.length) g.sfx('tick'); else if (n === falsch.length) { g.sfx('tusch'); g.buzz([60, 40, 120]); }
      setN(n + 1);
    }, n < falsch.length ? 550 : 700);
    if (da) clearTimeout(t);
    return () => clearTimeout(t);
  }, [n]);
  const l = gruppen(g), treffer = l.filter(x => s.tipps[x.k] === s.antwort), daneben = l.filter(x => s.tipps[x.k] !== s.antwort), wer = g.name(s.wer);
  return <Screen titel="Aufgedeckt" klasse="g-kennen-aus" fuss={<WeiterKnopf g={g} />}>
    <div><p class="g-kennen-war">{s.f}</p><Fit max={90}>{wer}</Fit><span class="nur">hat geantwortet:</span></div>
    <div class={cx('g-kennen-tafel', da && 'da')} data-t="tafel" data-da={da ? 1 : 0}>
      {s.o.map((t, i) => <div key={i} class={cx('g-kennen-zeile', i === s.antwort ? 'richtig' : falsch.indexOf(i) < n && 'weg')}><b class="h">{MARKE[i]}</b><span>{t}</span></div>)}
      {da && <Schnipsel n={treffer.length ? 26 : 8} />}
    </div>
    {da && <>
      {!treffer.length ? <p class="g-kennen-spruch h" data-t="keiner">Niemand kennt dich, {wer}.</p> : treffer.length === l.length ? <p class="g-kennen-spruch h" data-t="alle">Ein offenes Buch. Einen Punkt extra für {wer}.</p> : null}
      <div class={cx('g-kennen-blasen', l.length > 6 && 'viele')}>{[...treffer, ...daneben].map((x, i) => { const ja = i < treffer.length; return <div key={x.k} class={ja ? 'ja' : 'nein'} style={{ animationDelay: Math.min(i, 8) * .07 + 's' }}><span>{x.name}</span><b class="h">{MARKE[s.tipps[x.k]]}</b></div>; })}</div>
      <Rundenpunkte g={g} /></>}
  </Screen>;
}

const spiel: GameModule<S, Frage> = {
  settings: [
    { key: 'modus', label: 'So wird getippt', hilfe: 'Automatisch: bis 6 Leute jeder für sich, ab 7 in zwei Teams.', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Automatisch' }, { wert: 1, label: 'Jeder einzeln' }, { wert: 2, label: 'Zwei Teams' }] },
    runden(6, 40), ziel(),
  ],
  regeln: ['Eine Person beantwortet geheim eine Frage über sich. Vier Antworten stehen zur Wahl.', 'Die anderen sagen voraus, was sie gewählt hat: jeder für sich oder in zwei Teams.', 'Richtig getippt gibt 2 Punkte.', 'Liegen alle richtig, bekommt die befragte Person 1 Punkt. Liegt niemand richtig, geht sie leer aus.'],
  pakete,
  eigene: {
    felder: [{ key: 'f', label: 'Frage' }, { key: 'a', label: 'Antwort A' }, { key: 'b', label: 'Antwort B' }, { key: 'c', label: 'Antwort C' }, { key: 'd', label: 'Antwort D' }],
    bauen: f => { const o = ['a', 'b', 'c', 'd'].map(k => f[k]?.trim() ?? ''); return f.f?.trim() && o.every(Boolean) && new Set(o).size === 4 ? { f: f.f.trim(), o } : null; },
    zeigen: t => t.f,
  },
  start(g) {
    const [k] = g.draw(1), n = g.players.length, m = g.settings.modus;
    let teams: string[][] | null = null;
    if (m === 2 || (m === 0 && n > 6)) {
      if (g.state?.teams) teams = g.state.teams;
      else { const l = g.shuffle(g.players).map(p => p.id); teams = [l.filter((_, i) => i % 2 === 0), l.filter((_, i) => i % 2 === 1)]; }
    }
    return { phase: 'selbst', f: k.v.f, o: g.shuffle(k.v.o), paket: k.paket, wer: g.players[(g.runde - 1) % n].id, teams, antwort: -1, tipps: {} };
  },
  View({ g }) {
    const s = g.state, wer = g.players.find(p => p.id === s.wer)!;
    if (s.phase === 'selbst') return <Reihum<number> key="selbst" g={g} k="selbst" art="kennen" players={[wer]} titel="Über dich" hinweis="Nur du darfst gleich hinsehen."
      fragen={(_, fertig) => <Auswahl g={g} titel={`${wer.name}, ehrlich sein`} okText="Das bin ich" onOk={fertig} />}
      onFertig={w => g.set({ antwort: w[s.wer], phase: 'tippen' })} />;
    if (s.phase === 'tippen') {
      if (s.teams) return <Teamtipp g={g} />;
      return <Reihum<number> key="tipp" g={g} k="tipp" art="kennen" players={g.players.filter(p => p.id !== s.wer)} titel="Tippen" hinweis={`Was hat ${wer.name} geantwortet?`}
        fragen={(p, fertig) => <Auswahl g={g} titel={`${p.name} tippt`} oben={`Was sagt ${wer.name}?`} okText="Festlegen" onOk={fertig} />}
        onFertig={w => abrechnen(g, w)} />;
    }
    return <Aufloesung g={g} />;
  },
};
export default spiel;
