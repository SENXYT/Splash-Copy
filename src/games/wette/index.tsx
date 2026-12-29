import { useEffect } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, schwierigkeit, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Art, Btn, cx, Fit, Frage, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf } from '../../ui/kit';
import { pakete, type Aufgabe } from './inhalt';
import './stil.css';

type Tipp = 'ja' | 'nein';
interface Wette { tipp: Tipp | null; n: number }
interface S {
  phase: 'teams' | 'wetten' | 'aufgabe' | 'aufloesung' | 'runde';
  /** Mit weniger als 4 Leuten ist jede Person ein eigenes Team */
  teams: string[][]; solo: boolean; dran: number; person: string; aufgabe: Aufgabe | null; kat: string;
  /** Schlüssel = Teamnummer */
  wetten: Record<number, Wette>; ok: boolean; diff: number[];
  /** Wie oft jede Person schon dran war */
  war: Record<string, number>;
}
export const TEAMS = ['Rot', 'Blau', 'Rosa', 'Mint'];
const teamName = (g: G<S, Aufgabe>, i: number) => g.state.solo ? g.name(g.state.teams[i][0]) : 'Team ' + TEAMS[i];
const verteilen = (g: G<S, Aufgabe>, n: number) => { const t: string[][] = Array.from({ length: n }, () => []); g.shuffle(g.players).forEach((p, i) => t[i % n].push(p.id)); return t; };

/** Person auslosen (wer am seltensten dran war) und Aufgabe ziehen */
function zug(g: G<S, Aufgabe>, teams: string[][], dran: number, war: Record<string, number>): Partial<S> {
  const t = teams[dran], wenig = Math.min(...t.map(i => war[i] ?? 0)), person = g.pick(t.filter(i => (war[i] ?? 0) === wenig));
  const [k] = g.draw(1);
  return { phase: 'wetten', dran, person, aufgabe: k.v, kat: k.paket, wetten: {}, diff: [], war: { ...war, [person]: (war[person] ?? 0) + 1 } };
}
function TeamWahl({ g }: { g: G<S, Aufgabe> }) {
  const s = g.state, ok = s.teams.every(t => t.length >= 2);
  const von = (id: string) => s.teams.findIndex(t => t.includes(id));
  const um = (id: string) => { g.sfx('klick'); const neu = (von(id) + 1) % s.teams.length; g.set({ teams: s.teams.map((t, i) => i === neu ? [...t, id] : t.filter(x => x !== id)) }); };
  return <Screen titel="Wer gehört wohin?" klasse="g-wette" fuss={<><Btn t="teams-ok" disabled={!ok} onClick={() => g.set(zug(g, g.state.teams, 0, {}))}>{ok ? 'Teams stehen' : 'Jedes Team braucht zwei'}</Btn><Btn art="neben" t="mischen" onClick={() => g.set({ teams: verteilen(g, s.teams.length) })}>Neu mischen</Btn></>}>
    <p class="gro">Tippt auf einen Namen, um das Team zu wechseln.</p>
    <div class={cx('g-wette-leute', g.players.length > 8 && 'viele')}>{g.players.map(p => <button type="button" key={p.id} data-t="spieler-team" data-team={von(p.id)} class={'g-wette-t' + von(p.id)} onClick={() => um(p.id)}><span class="h">{p.name}</span><small>{TEAMS[von(p.id)]}</small></button>)}</div>
  </Screen>;
}
function Stand({ g }: { g: G<S, Aufgabe> }) {
  return <div class="g-wette-stand">{g.state.teams.map((t, i) => <div key={i} class={'g-wette-t' + i}><span>{teamName(g, i).replace('Team ', '')}</span><b class="ziff">{g.scores[t[0]] ?? 0}</b></div>)}</div>;
}
function Chip() {
  return <svg class="g-wette-chip" viewBox="0 0 60 26" aria-hidden="true"><path fill="var(--q)" stroke="var(--k)" stroke-width="2" d="M2 9v8c0 4.5 12.5 8 28 8s28-3.500 28-8V9z" /><path fill="var(--p)" d="M9 14.500l8 2v7l-8-2zm17 3h8v7h-8zm25-3-8 2v7l8-2z" /><ellipse cx="30" cy="9" rx="28" ry="8" fill="var(--q)" stroke="var(--k)" stroke-width="2" /><ellipse cx="30" cy="9" rx="17" ry="4.500" fill="none" stroke="var(--p)" stroke-width="2" stroke-dasharray="5 4" /></svg>;
}
function Wetten({ g }: { g: G<S, Aufgabe> }) {
  const s = g.state, a = s.aufgabe!;
  const bieter = s.teams.map((_, i) => i).filter(i => !s.solo || i !== s.dran);
  const setze = (i: number, w: Wette) => { g.sfx('klick'); g.set(x => ({ wetten: { ...x.wetten, [i]: w } })); };
  return <Screen titel={`Runde ${g.runde} · ${teamName(g, s.dran)} ist dran`} klasse="g-wette" fuss={<Btn t="wetten-ok" onClick={() => g.set({ phase: 'aufgabe' })}>Wetten stehen</Btn>}>
    <div class="g-wette-zettel">
      <span class="etikett">{s.kat} · {a.s} Sekunden</span>
      <span data-t="person"><Fit max={100}>{g.name(s.person)}</Fit></span>
      <Frage klasse="g-wette-aufgabe">{a.a}</Frage>
    </div>
    <p class="gro">Schafft die Person das? Setzt bis zu 3 Chips.</p>
    {bieter.map(i => {
      const w = s.wetten[i] ?? { tipp: null, n: 0 };
      return <div key={i} class="g-wette-reihe" data-t="bieter" data-team={i}>
        <div class={'g-wette-name g-wette-t' + i}><b class="h">{teamName(g, i)}</b>{i === s.dran && <small>Eigenes Team. Wer dagegen wettet, verliert den Bonuspunkt.</small>}</div>
        <div class="g-wette-tipp">{(['ja', 'nein'] as Tipp[]).map(t => <button type="button" key={t} data-t={`tipp-${i}-${t}`} aria-pressed={w.tipp === t} onClick={() => setze(i, w.tipp === t ? { tipp: null, n: 0 } : { tipp: t, n: w.n || 1 })}>{t === 'ja' ? 'Schafft es' : 'Schafft es nicht'}</button>)}</div>
        <div class="g-wette-chips">{[1, 2, 3].map(n => <button type="button" key={n} data-t={`chip-${i}-${n}`} aria-label={`${n} Chips`} aria-pressed={w.n === n} disabled={!w.tipp} onClick={() => setze(i, { tipp: w.tipp, n })}><span style={{ '--q': w.n >= n ? '#ffd21f' : '#6b5a50' } as any}><Chip /></span><b class="ziff">{n}</b></button>)}</div>
      </div>;
    })}
  </Screen>;
}
/** Chips abrechnen: richtig gewettet + Einsatz, falsch - Einsatz (nie unter 0), Bonuspunkt fürs spielende Team */
function werten(g: G<S, Aufgabe>, ok: boolean) {
  const s = g.state;
  const diff = s.teams.map((t, i) => {
    const w = s.wetten[i];
    let d = w?.tipp ? ((w.tipp === 'ja') === ok ? w.n : -w.n) : 0;
    if (i === s.dran && ok && w?.tipp !== 'nein') d += 1;
    const echt = Math.max(-(g.scores[t[0]] ?? 0), d);
    for (const id of t) g.punkt(id, Math.max(-(g.scores[id] ?? 0), d));
    return echt;
  });
  g.set({ ok, diff, phase: 'aufloesung' });
}
function Machen({ g }: { g: G<S, Aufgabe> }) {
  const s = g.state, a = s.aufgabe!, u = useUhr(g, `a-${s.dran}`, a.s, { onEnde: () => { g.sfx('zeitUm'); g.buzz([80, 40, 80]); } });
  const los = u.run || u.aus || u.left < u.total;
  return <Screen ton="farbe" titel={teamName(g, s.dran)} klasse="g-wette" fuss={los ? <><Btn t="geschafft" onClick={() => werten(g, true)}>Geschafft</Btn><Btn art="neben" t="nicht" onClick={() => werten(g, false)}>Nicht geschafft</Btn></> : <Btn t="zeit-los" onClick={() => u.start()}>Zeit starten</Btn>}>
    <Fit max={120}>{g.name(s.person)}</Fit>
    <Frage>{a.a}</Frage>
    <UhrAnzeige u={u} />
    <p class="gro">{u.aus ? 'Zeit um. Hat es gereicht? Die Gruppe entscheidet.' : los ? 'Fertig? Die Gruppe entscheidet.' : 'Holt euch, was ihr braucht. Dann Zeit starten.'}</p>
  </Screen>;
}
function Aufloesung({ g }: { g: G<S, Aufgabe> }) {
  const s = g.state, letzter = s.dran >= s.teams.length - 1;
  useEffect(() => { g.sfx(s.ok ? 'richtig' : 'falsch'); const t = setTimeout(() => { g.sfx('boom'); g.buzz(80); }, 900); return () => clearTimeout(t); }, []);
  return <Screen ton="farbe" titel={s.ok ? 'Geschafft' : 'Nicht geschafft'} klasse="g-wette" fuss={letzter
    ? <Btn t="runde-ende" onClick={() => g.set({ phase: 'runde' })}>Zum Punktestand</Btn>
    : <Btn t="naechstes-team" onClick={() => g.set(zug(g, s.teams, s.dran + 1, s.war))}>{teamName(g, s.dran + 1)} ist dran</Btn>}>
    <Fit max={130}>{s.ok ? 'Geschafft!' : 'Daneben!'}</Fit>
    <p class="gro">{g.name(s.person)} hat es {s.ok ? 'hinbekommen' : 'nicht hinbekommen'}.</p>
    <div class="g-wette-tisch">{s.teams.map((_, i) => {
      const w = s.wetten[i], richtig = w?.tipp ? (w.tipp === 'ja') === s.ok : null, d = s.diff[i];
      return <div key={i} class={cx('g-wette-platz', richtig === false && 'weg')} data-t="platz">
        <div class="g-wette-stapel">{Array.from({ length: w?.n ?? 0 }, (_, j) => <span key={j} style={{ '--q': ['#ff4b2b', '#2b59c3', '#f29bb2', '#1f6b4f'][i], animationDelay: `${.15 + i * .15 + j * .16}s` } as any}><Chip /></span>)}</div>
        <b class="ziff">{d > 0 ? '+' : d < 0 ? '−' : ''}{Math.abs(d)}</b>
        <span class={'g-wette-t' + i}>{teamName(g, i).replace('Team ', '')}</span>
      </div>;
    })}</div>
  </Screen>;
}
function RundenEnde({ g }: { g: G<S, Aufgabe> }) {
  return <Screen titel={`Runde ${g.runde} ist durch`} klasse="g-wette" fuss={<WeiterKnopf g={g} />}>
    {!g.state.solo && <Stand g={g} />}<Rundenpunkte g={g} /><Art id="wette" klasse="g-wette-bild" /></Screen>;
}
const spiel: GameModule<S, Aufgabe> = {
  settings: [
    { key: 'teams', label: 'Teams', hilfe: 'Mit 3 Leuten spielt jeder für sich.', typ: 'wahl', std: 2, optionen: [{ wert: 2, label: '2 Teams' }, { wert: 3, label: '3 Teams' }, { wert: 4, label: '4 Teams' }] },
    runden(3), ziel(0, 50, 5), schwierigkeit(),
  ],
  regeln: ['Aus dem Team am Zug wird eine Person für eine Aufgabe ausgelost.', 'Vorher wetten die Teams mit 1 bis 3 Chips, ob sie es schafft oder nicht.', 'Richtig gewettet bringt den Einsatz, falsch gewettet kostet ihn. Unter null geht es nicht.', 'Schafft die Person die Aufgabe, gibt es 1 Punkt fürs Team, außer es hat dagegen gewettet.', 'Gespielt wird um Punkte, nicht um Geld.'],
  pakete,
  eigene: {
    felder: [{ key: 'a', label: 'Aufgabe' }, { key: 's', label: 'Zeit in Sekunden', typ: 'zahl' }],
    bauen: f => { const s = Math.round(Number(f.s)); return f.a?.trim() && s >= 3 && s <= 600 ? { a: f.a.trim(), s, d: 2 } : null; },
    zeigen: t => t.a,
  },
  start(g) {
    const alt = g.state as S | null, solo = alt?.solo ?? g.players.length < 4;
    const teams = alt?.teams ?? (solo ? g.shuffle(g.players).map(p => [p.id]) : verteilen(g, Math.min(g.settings.teams, Math.floor(g.players.length / 2))));
    const leer: S = { phase: 'teams', teams, solo, dran: 0, person: '', aufgabe: null, kat: '', wetten: {}, ok: false, diff: [], war: alt?.war ?? {} };
    return alt || solo ? { ...leer, ...zug(g, teams, 0, leer.war) } : leer;
  },
  View({ g }) {
    const p = g.state.phase;
    if (p === 'teams') return <TeamWahl g={g} />;
    if (p === 'wetten') return <Wetten g={g} />;
    if (p === 'aufgabe') return <Machen key={g.state.dran} g={g} />;
    if (p === 'aufloesung') return <Aufloesung g={g} />;
    return <RundenEnde g={g} />;
  },
};
export default spiel;
