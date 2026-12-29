import { useEffect, useState } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, schwierigkeit, timer, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Art, Btn, Frage, Geheim, Namen, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf } from '../../ui/kit';
import { pakete, type Fall } from './inhalt';
import './stil.css';

interface S {
  phase: 'leitung' | 'fall' | 'wahl' | 'aufloesung';
  fall: Fall; paket: string; leiter: string;
  fragen: number; genutzt: number;
  /** '' = aufgegeben */
  loeser: string;
}
type Gg = G<S, Fall>;
const punkteFuer = (genutzt: number) => Math.max(1, 3 - genutzt);

/** Die Lösung, nur solange gehalten wird */
function Loesung({ g, onGesehen }: { g: Gg; onGesehen?: () => void }) {
  const f = g.state.fall;
  return <Geheim name={g.name(g.state.leiter)} art="raetsel" onGesehen={onGesehen}>{() => <div class="g-raetsel-geheim">
    <span class="etikett">Lösung: {f.titel}</span><p class={f.loesung.length > 200 ? 'lang' : ''}>{f.loesung}</p></div>}</Geheim>;
}
function Leitung({ g }: { g: Gg }) {
  const [ok, setOk] = useState(false);
  return <Screen titel={`${g.name(g.state.leiter)} leitet den Fall`} klasse="s-geheim" fuss={<Btn t="los-fragen" disabled={!ok} onClick={() => g.set({ phase: 'fall' })}>Fall eröffnen</Btn>}>
    <p class="g-raetsel-hin">Nur die Fallleitung liest die Lösung. Alle anderen schauen weg.</p>
    <Loesung g={g} onGesehen={() => setOk(true)} />
  </Screen>;
}
function Akte({ g }: { g: Gg }) {
  const f = g.state.fall;
  return <div class="g-raetsel-mappe"><span class="g-raetsel-reiter">{g.state.paket}</span><div class="g-raetsel-papier"><h2 class="h">{f.titel}</h2><Frage>{f.fall}</Frage></div></div>;
}
function Ermitteln({ g }: { g: Gg }) {
  const s = g.state, f = s.fall, mit = g.settings.timer > 0;
  const u = useUhr(g, 'fall', g.settings.timer || 60, { auto: mit, onEnde: () => g.sfx('zeitUm') });
  const [wort, setWort] = useState<{ w: string; k: number } | null>(null), [spick, setSpick] = useState(false), [wirklich, setWirklich] = useState(false);
  useEffect(() => { if (!wort) return; const t = setTimeout(() => setWort(null), 800); return () => clearTimeout(t); }, [wort]);
  const um = mit && u.aus, max = f.hinweise?.length ?? 0;
  const antwort = (w: string) => { g.set(x => ({ fragen: x.fragen + 1 })); g.sfx(w === 'Ja' ? 'richtig' : w === 'Nein' ? 'falsch' : 'klick'); g.buzz(30); setWort({ w, k: s.fragen + 1 }); };
  if (spick) return <Screen titel="Nur für die Fallleitung" klasse="s-geheim" fuss={<Btn t="zurueck" onClick={() => setSpick(false)}>Zurück zum Fall</Btn>}><Loesung g={g} /></Screen>;
  return <Screen titel={`${g.name(s.leiter)} antwortet`} fuss={<>
    {!um && <div class="g-raetsel-antworten">
      <Btn t="ja" klasse="ja" onClick={() => antwort('Ja')}>Ja</Btn><Btn t="nein" klasse="nein" onClick={() => antwort('Nein')}>Nein</Btn><Btn t="unwichtig" art="neben" klasse="egal" onClick={() => antwort('Unwichtig')}>Unwichtig</Btn></div>}
    <Btn t="geloest" art="neben" klasse="g-raetsel-geloest" onClick={() => g.set({ phase: 'wahl' })}>Gelöst!</Btn>
  </>}>
    <Akte g={g} />
    <div class="g-raetsel-stand"><span><b class="ziff" data-t="fragen">{s.fragen}</b> {s.fragen === 1 ? 'Frage' : 'Fragen'}</span>{mit && <UhrAnzeige u={u} klein />}</div>
    {um && <p class="g-raetsel-um h">Zeit um! Letzte Vermutung?</p>}
    {s.genutzt > 0 && <ol class="g-raetsel-hinweise">{f.hinweise.slice(0, s.genutzt).map((h, i) => <li key={i}><b class="ziff">{i + 1}</b>{h}</li>)}</ol>}
    <div class="g-raetsel-mehr">
      {s.genutzt < max && !um && <button type="button" data-t="hinweis" onClick={() => { g.sfx('aufdecken'); g.set({ genutzt: s.genutzt + 1 }); }}>Hinweis {s.genutzt + 1} von {max} aufdecken</button>}
      <button type="button" data-t="spicken" onClick={() => setSpick(true)}>Lösung nachlesen (nur Leitung)</button>
      <button type="button" data-t="aufgeben" onClick={() => { if (wirklich || um) g.set({ loeser: '', phase: 'aufloesung' }); else setWirklich(true); }}>{um ? 'Auflösen' : wirklich ? 'Wirklich aufgeben? Nochmal tippen' : 'Aufgeben'}</button>
    </div>
    {wort && <div key={wort.k} class={'g-raetsel-wort ' + wort.w.toLowerCase()} data-frei aria-live="assertive"><span class="h">{wort.w}</span></div>}
  </Screen>;
}
function Wahl({ g }: { g: Gg }) {
  const p = punkteFuer(g.state.genutzt);
  return <Screen titel={`Gelöst nach ${g.state.fragen} ${g.state.fragen === 1 ? 'Frage' : 'Fragen'}`} fuss={<Btn t="zurueck" art="still" onClick={() => g.set({ phase: 'fall' })}>Doch noch nicht</Btn>}>
    <h2 class="h g-raetsel-frage">Wer hat es geknackt?</h2>
    <p class="gro">Das gibt {p} {p === 1 ? 'Punkt' : 'Punkte'}. Die Fallleitung bekommt 1.</p>
    <Namen players={g.players.filter(x => x.id !== g.state.leiter)} onPick={id => { g.punkt(id, p); g.punkt(g.state.leiter, 1); g.set({ loeser: id, phase: 'aufloesung' }); }} />
  </Screen>;
}
/** Auflösung: Die Lampe geht an, der Aktendeckel klappt auf. */
function Aufloesung({ g }: { g: Gg }) {
  const s = g.state, f = s.fall, ok = !!s.loeser;
  useEffect(() => {
    const a = setTimeout(() => { g.sfx('klick'); g.buzz(40); }, 300), b = setTimeout(() => g.sfx(ok ? 'tusch' : 'falsch'), 1100);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  return <Screen titel="Akte geschlossen" klasse="g-raetsel-aus" fuss={<WeiterKnopf g={g} text="Nächster Fall" />}>
    <svg class="g-raetsel-lampe" viewBox="0 0 300 120" aria-hidden="true">
      <path class="kegel" fill="#ffd21f" d="M112 62h76l80 58H32z" />
      <path stroke="#f4e9d2" stroke-width="4" d="M150 0v24" /><path fill="#ff4b2b" d="M104 64c2-52 90-52 92 0z" />
      <circle class="birne" cx="150" cy="66" r="11" fill="#f4e9d2" />
    </svg>
    <div class="g-raetsel-akte">
      <div class="g-raetsel-papier"><h2 class="h">{f.titel}</h2><p class="g-raetsel-kurz">{f.fall}</p><p class="gro" data-t="loesung">{f.loesung}</p></div>
      <div class="g-raetsel-deckel" aria-hidden="true" data-frei><Art id="raetsel" /><span class="h">Streng geheim</span></div>
    </div>
    <div class={'g-raetsel-ergebnis h' + (ok ? ' ok' : '')}>{ok ? `${g.name(s.loeser)} hat es!` : 'Ungelöst'}</div>
    <p class="g-raetsel-bilanz">{s.fragen} {s.fragen === 1 ? 'Frage' : 'Fragen'} gestellt, {s.genutzt ? `${s.genutzt} ${s.genutzt === 1 ? 'Hinweis' : 'Hinweise'} genutzt` : 'ohne Hinweis'}.</p>
    <Rundenpunkte g={g} />
  </Screen>;
}

const spiel: GameModule<S, Fall> = {
  settings: [
    { ...timer(0, 0, 1200, 60, 'timer', 'Zeitlimit'), null: 'aus' }, runden(4, 30), ziel(), schwierigkeit(),
  ],
  regeln: ['Reihum leitet jemand den Fall und liest als Einziger die Lösung.', 'Alle anderen stellen Fragen, die man mit Ja oder Nein beantworten kann. Es gibt auch „Unwichtig“.', 'Wenn ihr nicht weiterkommt, deckt Hinweise auf.', 'Wer den Fall löst, bekommt 3 Punkte, pro Hinweis einen weniger, mindestens 1. Die Fallleitung bekommt dann 1.'],
  pakete,
  eigene: {
    felder: [{ key: 'titel', label: 'Titel' }, { key: 'fall', label: 'Der Fall (das sehen alle)' }, { key: 'loesung', label: 'Die Lösung (geheim)' }],
    bauen: f => f.titel?.trim() && f.fall?.trim() && f.loesung?.trim() ? { titel: f.titel.trim(), fall: f.fall.trim(), loesung: f.loesung.trim(), hinweise: [], d: 2 } : null,
    zeigen: t => t.titel,
  },
  start(g) {
    const [k] = g.draw(1), l = g.players, alt = g.state ? l.findIndex(p => p.id === g.state.leiter) : -1;
    const leiter = alt < 0 ? g.pick(l).id : l[(alt + 1) % l.length].id;
    return { phase: 'leitung', fall: k.v, paket: k.paket, leiter, fragen: 0, genutzt: 0, loeser: '' };
  },
  View({ g }) {
    const p = g.state.phase;
    if (p === 'leitung') return <Leitung key={g.runde} g={g} />;
    if (p === 'fall') return <Ermitteln key={g.runde} g={g} />;
    if (p === 'wahl') return <Wahl g={g} />;
    return <Aufloesung g={g} />;
  },
};
export default spiel;
