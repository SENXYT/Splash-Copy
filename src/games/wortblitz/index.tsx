import { useEffect } from 'preact/hooks';
import type { G, GameModule, Karte } from '../../core/types';
import { runden, schwierigkeit, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Btn, Fit, Frage, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf } from '../../ui/kit';
import { pakete, type Vorgabe } from './inhalt';
import './stil.css';

interface Aufgabe { text: string; n: number; d: number; paket: string }
interface Letztes { id: string; ok: boolean; punkte: number; klau: boolean }
interface S {
  phase: 'bereit' | 'laeuft' | 'klaubereit' | 'klau' | 'fertig';
  reihe: string[]; i: number; a: Aufgabe; letztes: Letztes | null;
}
const aufgabe = (k: Karte<Vorgabe>): Aufgabe => ({ text: `${k.v.n} ${k.v.t}`, n: k.v.n, d: k.v.d, paket: k.paket });
/** Die Einstellung gilt für drei Wörter, mehr Wörter geben mehr Zeit */
const sekunden = (g: G<S, Vorgabe>) => Math.round(g.settings.timer * Math.max(3, g.state.a.n) / 3);
const dran = (s: S) => s.reihe[s.i];
const dieb = (s: S) => s.reihe[(s.i + 1) % s.reihe.length];

/** Wertet den Zug und rückt zur nächsten Person weiter */
function abschluss(g: G<S, Vorgabe>, id: string, ok: boolean, klau: boolean) {
  const s = g.state, punkte = !ok ? 0 : klau ? 1 : s.a.d === 3 ? 2 : 1;
  const letzte = s.i >= s.reihe.length - 1, letztes = { id, ok, punkte, klau };
  g.set(letzte ? { phase: 'fertig', letztes } : { phase: 'bereit', letztes, i: s.i + 1, a: aufgabe(g.draw(1)[0]) });
  g.punkt(id, punkte); g.sfx(ok ? 'richtig' : 'falsch');
}

function Blitz({ l, name }: { l: Letztes; name: string }) {
  const wort = l.ok ? (l.klau ? 'Geklaut' : 'Geschafft') : 'Zu spät';
  return <div class={'g-wortblitz-schlag' + (l.ok ? ' gut' : '')} data-t="ergebnis">
    <svg viewBox="0 0 100 220" aria-hidden="true"><path fill="#ffd21f" stroke="#17110f" stroke-width="4" d="M66 2 14 120h32L22 218 90 90H54L88 2z" /></svg>
    <div class="g-wortblitz-wort h" aria-label={wort}>{[...wort].map((c, i) => <span key={i} aria-hidden="true" style={{ animationDelay: `${.18 + i * .035}s`, '--r': `${(i % 2 ? 1 : -1) * (4 + i % 3 * 3)}deg` } as any}>{c === ' ' ? '\u00a0' : c}</span>)}</div>
    <p class="gro">{name}: {l.punkte ? `+${l.punkte}` : 'kein Punkt'}</p>
  </div>;
}
function Bereit({ g }: { g: G<S, Vorgabe> }) {
  const s = g.state, klau = s.phase === 'klaubereit', id = klau ? dieb(s) : dran(s);
  useEffect(() => { if (klau) { g.sfx('zeitUm'); g.buzz(200); } }, []);
  return <Screen ton="farbe" mitte klasse="g-wortblitz" titel={`Durchgang ${g.runde} · ${s.i + 1} von ${s.reihe.length}`} fuss={klau
    ? <><Btn t="start" onClick={() => g.set({ phase: 'klau' })}>Klauen</Btn><Btn art="neben" t="verzichten" onClick={() => abschluss(g, dran(s), false, false)}>Verzichten</Btn></>
    : <Btn t="start" onClick={() => g.set({ phase: 'laeuft' })}>Los</Btn>}>
    {!klau && s.letztes && <Blitz key={s.i} l={s.letztes} name={g.name(s.letztes.id)} />}
    <div class="g-wortblitz-wer"><span class="nur">{klau ? `${g.name(dran(s))} hat es nicht geschafft. Jetzt klaut` : 'Jetzt ist dran'}</span><Fit max={150}>{g.name(id)}</Fit></div>
    <p class="gro">{klau ? 'Gleiche Vorgabe, neue Uhr, ein Punkt.' : `Die Vorgabe erscheint mit der Uhr. Sag sie laut, die Gruppe zählt mit.`}</p>
  </Screen>;
}
function Laeuft({ g }: { g: G<S, Vorgabe> }) {
  const s = g.state, klau = s.phase === 'klau', id = klau ? dieb(s) : dran(s);
  const aus = () => {
    if (g.state.phase !== s.phase) return; g.sfx('zeitUm'); g.buzz([120, 60, 120]);
    if (klau) abschluss(g, dran(g.state), false, false);
    else if (g.settings.klauen) g.set({ phase: 'klaubereit' }); else abschluss(g, id, false, false);
  };
  const u = useUhr(g, `${s.phase}-${s.i}`, sekunden(g), { auto: true, onEnde: aus });
  return <Screen ton="farbe" mitte klasse="g-wortblitz" titel={`${g.name(id)} · ${s.a.paket}`} fuss={<Btn t="geschafft" klasse="g-wortblitz-riese" onClick={() => { if (g.state.phase === s.phase && g.state.i === s.i) abschluss(g, id, true, klau); }}>Geschafft</Btn>}>
    <div data-t="vorgabe"><Frage>{s.a.text}</Frage></div>
    {s.a.d === 3 && !klau && <span class="etikett">Knifflig: 2 Punkte</span>}
    <UhrAnzeige u={u} />
  </Screen>;
}
function Fertig({ g }: { g: G<S, Vorgabe> }) {
  const s = g.state;
  return <Screen ton="farbe" klasse="g-wortblitz" titel={`Durchgang ${g.runde} geschafft`} fuss={<WeiterKnopf g={g} text="Nächster Durchgang" />}>
    {s.letztes && <Blitz l={s.letztes} name={g.name(s.letztes.id)} />}<Rundenpunkte g={g} /></Screen>;
}

const spiel: GameModule<S, Vorgabe> = {
  settings: [
    { key: 'timer', label: 'Zeit für 3 Wörter', hilfe: 'Bei mehr Wörtern gibt es entsprechend mehr Zeit.', typ: 'zahl', std: 10, min: 5, max: 30, schritt: 1, einheit: 's' },
    { key: 'klauen', label: 'Klauen', hilfe: 'Wer als Nächstes dran wäre, darf für 1 Punkt übernehmen.', typ: 'schalter', std: 1 },
    { ...runden(2, 10), label: 'Durchgänge' }, ziel(), schwierigkeit(),
  ],
  regeln: ['Reihum bekommt jeder eine Vorgabe wie „3 Tiere mit S“.', 'Nenn die Wörter laut, bevor die Uhr abläuft. Die Gruppe entscheidet, ob sie gelten.', 'Geschafft gibt 1 Punkt, bei kniffligen Vorgaben 2.', 'Wer es nicht schafft, wird vielleicht beklaut: Die nächste Person darf für 1 Punkt.'],
  pakete,
  eigene: { felder: [{ key: 't', label: 'Vorgabe ohne Zahl', platzhalter: 'Tiere mit S' }, { key: 'n', label: 'Wie viele', typ: 'zahl', optional: true }], bauen: f => f.t?.trim() ? { t: f.t.trim(), n: Math.max(1, Math.min(10, Math.round(Number(f.n) || 3))), d: 2 } : null, zeigen: t => `${t.n} ${t.t}` },
  start(g) {
    const ids = g.players.map(p => p.id), v = (g.runde - 1) % ids.length;
    return { phase: 'bereit', reihe: [...ids.slice(v), ...ids.slice(0, v)], i: 0, a: aufgabe(g.draw(1)[0]), letztes: null };
  },
  View({ g }) {
    const p = g.state.phase;
    if (p === 'bereit' || p === 'klaubereit') return <Bereit key={p + g.state.i} g={g} />;
    if (p === 'laeuft' || p === 'klau') return <Laeuft key={p + g.state.i} g={g} />;
    return <Fertig g={g} />;
  },
};
export default spiel;
