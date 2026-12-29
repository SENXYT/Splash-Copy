import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, schwierigkeit, timer, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Btn, Fit, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf } from '../../ui/kit';
import { pakete, type Begriff } from './inhalt';
import { kippSchritt, kippStart, neigung, type Aktion } from './kippen';
import './stil.css';

interface Eintrag { w: string; ok: boolean }
interface S {
  phase: 'teams' | 'bereit' | 'countdown' | 'spielt' | 'pruefen' | 'ergebnis';
  teams: string[][]; reihe: string[]; i: number; liste: Eintrag[]; wort: string; paket: string;
}
const TEAMS = ['Team Rot', 'Team Gelb'];
const MODI = ['Die anderen erklären. Das Wort selbst ist tabu.', 'Die anderen spielen es vor. Kein Ton!', 'Du bist gemeint. Stell Fragen, die anderen sagen nur Ja oder Nein.'];
/** Kategorien, die man nicht "sein" kann. Für "Wer bin ich" bleiben sie draußen, solange noch andere an sind. */
const SACHEN = ['taetig', 'orte', 'karneval', 'sommer', 'weihnachten'];
const dran = (s: S) => s.reihe[s.i];
const teamVon = (s: S) => s.teams.findIndex(t => t.includes(dran(s)));
const richtige = (l: Eintrag[]) => l.filter(e => e.ok).length;

/** Beide Teams gleich oft: Im kleineren ist jemand zweimal dran, jede Runde eine andere Person */
export const abwechselnd = (teams: string[][], runde: number) => { const n = Math.max(...teams.map(t => t.length)); return Array.from({ length: n }, (_, i) => teams.map(t => t[(i + (t.length < n ? runde - 1 : 0)) % t.length])).flat(); };
/** Nächstes Wort ziehen, in diesem Zug nichts doppelt */
function neuesWort(g: G<S, Begriff>, liste: Eintrag[]) {
  const [k] = g.draw(1, (t, p) => !liste.some(e => e.w === t.w) && (g.settings.modus !== 2 || !SACHEN.includes(p)), true);
  return { wort: k?.v.w ?? '', paket: k?.paket ?? '' };
}
/** Im aktuellen Aufbau gerade aus dem Countdown gekommen? Sonst wird das Wort erst auf Knopfdruck gezeigt. */
let frisch = '';

/* ---------- Sensor ---------- */
type MitErlaubnis = { requestPermission?: () => Promise<string> };
const sensorKlassen = () => [(window as any).DeviceMotionEvent, (window as any).DeviceOrientationEvent].filter(Boolean) as MitErlaubnis[];
let erlaubt: 'offen' | 'ja' | 'nein' = 'offen';
function Erlaubnis() {
  const [stand, setStand] = useState(erlaubt);
  if (!sensorKlassen().some(k => typeof k.requestPermission === 'function')) return null;
  if (stand === 'ja') return <p class="g-scharade-sensor">Kippen ist an.</p>;
  if (stand === 'nein') return <p class="g-scharade-sensor">Ohne Sensor geht es genauso: Tippt links oder rechts.</p>;
  const fragen = () => {
    // Beide Anfragen sofort aus dem Tippen heraus starten, sonst lehnt iOS ab
    const alle = sensorKlassen().filter(k => k.requestPermission).map(k => k.requestPermission!());
    Promise.all(alle).then(r => r.every(x => x === 'granted'), () => false).then(ok => setStand(erlaubt = ok ? 'ja' : 'nein'));
  };
  return <button type="button" class="btn still g-scharade-erlauben" data-t="sensor" onClick={fragen}>Kippen erlauben</button>;
}
function useKippen(an: boolean, onAktion: (a: Aktion) => void) {
  const f = useRef(onAktion); f.current = onAktion;
  useEffect(() => {
    if (!an) return; let k = kippStart();
    const h = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null || document.hidden || document.querySelector('[data-t=menue]')) return;
      const [neu, a] = kippSchritt(k, neigung(e.beta, e.gamma)); k = neu; if (a) f.current(a);
    };
    addEventListener('deviceorientation', h); return () => removeEventListener('deviceorientation', h);
  }, [an]);
}

/* ---------- Schirme ---------- */
function Teams({ g }: { g: G<S, Begriff> }) {
  return <Screen ton="farbe" klasse="g-scharade" titel="Die Teams" fuss={<Btn t="teams-ok" onClick={() => g.set({ phase: 'bereit' })}>Passt so</Btn>}>
    <div class="g-scharade-teams">{g.state.teams.map((t, i) => <div key={i} class={'t' + i}><Fit max={70}>{TEAMS[i]}</Fit><ul>{t.map(id => <li key={id}>{g.name(id)}</li>)}</ul></div>)}</div>
    <p class="gro">Die Teams sind abwechselnd dran. Jedes Wort bringt allen im Team einen Punkt.</p>
  </Screen>;
}
function Bereit({ g }: { g: G<S, Begriff> }) {
  const s = g.state, team = teamVon(s);
  return <Screen ton="farbe" mitte klasse="g-scharade" titel={`Runde ${g.runde} · ${s.i + 1} von ${s.reihe.length}`} fuss={<Btn t="start" onClick={() => g.set({ phase: 'countdown' })}>An die Stirn</Btn>}>
    <div class="g-scharade-wer"><span class="nur">{team >= 0 ? `${TEAMS[team]}: Es hält` : 'Das Gerät bekommt'}</span><Fit max={150}>{g.name(dran(s))}</Fit></div>
    <p class="gro">{MODI[g.settings.modus]}</p>
    <p>Quer an die Stirn, Bildschirm zu den anderen. Nach unten kippen: richtig. Nach oben: weiter. Oder antippen: links weiter, rechts richtig.</p>
    <Erlaubnis />
  </Screen>;
}
function Countdown({ g }: { g: G<S, Begriff> }) {
  const s = g.state;
  const u = useUhr(g, 'cd-' + s.i, 3, { auto: true, tick: false, onEnde: () => { if (g.state.phase !== 'countdown') return; frisch = `${g.runde}:${s.i}`; g.sfx('richtig'); g.set({ phase: 'spielt', liste: [], ...neuesWort(g, []) }); } });
  const z = Math.max(1, Math.ceil(u.left));
  useEffect(() => { g.sfx('tickHart'); g.buzz(30); }, [z]);
  return <Screen ton="farbe" mitte klasse="g-scharade" titel={g.name(dran(s))}>
    <span class="g-scharade-zahl ziff" key={z} data-t="countdown">{z}</span><p class="gro">An die Stirn!</p></Screen>;
}
/** Wort so groß, wie Breite und Höhe es erlauben. Einzelne Wörter werden nie zerrissen. */
function Riesenwort({ text }: { text: string }) {
  const box = useRef<HTMLDivElement>(null), wort = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const b = box.current, w = wort.current; if (!b || !w) return;
    const passen = () => {
      let lo = 14, hi = 400;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; w.style.fontSize = m + 'px'; if (w.scrollWidth <= b.clientWidth && w.offsetWidth <= b.clientWidth && w.offsetHeight <= b.clientHeight) lo = m; else hi = m; }
      w.style.fontSize = lo + 'px';
    };
    passen(); const o = new ResizeObserver(passen); o.observe(b); void document.fonts?.ready.then(passen); return () => o.disconnect();
  }, [text]);
  return <div class="g-scharade-box" ref={box}><span class="h" ref={wort} data-t="wort">{text}</span></div>;
}
function Spielt({ g }: { g: G<S, Begriff> }) {
  const s = g.state, key = `${g.runde}:${s.i}`, [verdeckt, setVerdeckt] = useState(() => frisch !== key);
  const ende = () => {
    if (g.state.phase !== 'spielt') return; g.sfx('zeitUm'); g.buzz([150, 80, 150]);
    g.set(x => ({ phase: 'pruefen', liste: x.wort ? [...x.liste, { w: x.wort, ok: false }] : x.liste, wort: '' }));
  };
  const u = useUhr(g, 't-' + s.i, g.settings.timer, { auto: true, onEnde: ende });
  useEffect(() => { if (verdeckt) u.stop(); return () => { frisch = ''; }; }, []);
  const antwort = (a: Aktion) => {
    if (g.state.phase !== 'spielt') return;
    const liste = [...g.state.liste, { w: g.state.wort, ok: a === 'richtig' }], n = neuesWort(g, liste);
    g.sfx(a === 'richtig' ? 'richtig' : 'falsch'); g.buzz(a === 'richtig' ? 60 : [30, 40, 30]);
    g.set({ liste, ...n, ...(n.wort ? {} : { phase: 'pruefen' as const }) });
  };
  useKippen(!verdeckt, antwort);
  if (verdeckt) return <Screen ton="farbe" mitte klasse="g-scharade" titel={g.name(dran(s))} fuss={<Btn t="stirn" onClick={() => { frisch = key; setVerdeckt(false); u.start(); }}>Weiter geht’s</Btn>}>
    <Fit max={120}>Angehalten</Fit><p class="gro">Erst das Gerät zurück an die Stirn, dann tippt jemand auf den Knopf.</p></Screen>;
  const zuletzt = s.liste[s.liste.length - 1];
  return <div class="screen g-scharade-feld">
    <button type="button" class="g-scharade-links" data-t="skip" onClick={() => antwort('weiter')}><span class="h">Weiter</span></button>
    <button type="button" class="g-scharade-rechts" data-t="richtig" onClick={() => antwort('richtig')}><span class="h">Richtig</span></button>
    <div class="g-scharade-mitte">
      <div class="g-scharade-oben"><UhrAnzeige u={u} klein /><span class="etikett">{s.paket}</span></div>
      <Riesenwort text={s.wort} />
      <p class="g-scharade-hinweis">Querformat geht besser</p>
    </div>
    {zuletzt && <span key={s.liste.length} class={'g-scharade-blitz h' + (zuletzt.ok ? ' ok' : '')} aria-hidden="true">{zuletzt.ok ? 'Richtig' : 'Weiter'}</span>}
  </div>;
}
function Pruefen({ g }: { g: G<S, Begriff> }) {
  const s = g.state, n = richtige(s.liste), team = teamVon(s);
  const um = (i: number) => g.set(x => ({ liste: x.liste.map((e, j) => j === i ? { ...e, ok: !e.ok } : e) }));
  return <Screen ton="papier" klasse="g-scharade" titel={`${g.name(dran(s))} · Stimmt das so?`} fuss={<Btn t="punkte-ok" onClick={() => {
    if (g.state.phase !== 'pruefen') return;
    g.set({ phase: 'ergebnis' }); g.punkt(team >= 0 ? s.teams[team] : dran(s), richtige(g.state.liste));
  }}>{n === 1 ? '1 Punkt zählen' : `${n} Punkte zählen`}</Btn>}>
    <p class="gro">Tippt auf ein Wort, um es umzudrehen.</p>
    <ul class="g-scharade-liste">{s.liste.map((e, i) => <li key={i}><button type="button" data-t="eintrag" aria-pressed={e.ok} onClick={() => { g.sfx('klick'); um(i); }}><span>{e.w}</span><b>{e.ok ? 'Richtig' : 'Nein'}</b></button></li>)}</ul>
  </Screen>;
}
/** Auflösung: Die erratenen Karten fallen als Stapel übereinander */
function Stapel({ woerter, klack }: { woerter: string[]; klack: () => void }) {
  const l = woerter.slice(-9);
  useEffect(() => { const t = l.map((_, i) => setTimeout(klack, 180 + i * 140)); return () => t.forEach(clearTimeout); }, []);
  return <div class="g-scharade-stapel" data-frei>{l.map((w, i) => <span key={i} class="h" style={{ animationDelay: `${i * .14}s`, '--r': `${[-7, 5, -3, 8, -5, 2, 6, -8, 1][i]}deg`, '--y': `${(l.length - 1 - i) * (l.length > 5 ? 1.3 : 2.6)}rem` } as any}>{w}</span>)}
    {!l.length && <span class="h leer" style={{ '--r': '-4deg', '--y': '0rem' } as any}>Nichts</span>}</div>;
}
function Ergebnis({ g }: { g: G<S, Begriff> }) {
  const s = g.state, n = richtige(s.liste), team = teamVon(s), letzte = s.i >= s.reihe.length - 1;
  return <Screen ton="farbe" klasse="g-scharade" titel={team >= 0 ? TEAMS[team] : g.name(dran(s))} fuss={letzte ? <WeiterKnopf g={g} /> : <Btn t="naechster" onClick={() => g.set({ phase: 'bereit', i: s.i + 1, liste: [] })}>Nächste Person</Btn>}>
    <Stapel woerter={s.liste.filter(e => e.ok).map(e => e.w)} klack={() => g.sfx('tick')} />
    <div class="g-scharade-summe" data-t="ergebnis"><b class="ziff">{n}</b><span class="gro">{n === 1 ? 'Wort erraten' : 'Wörter erraten'}<br />{team >= 0 ? `Alle in ${TEAMS[team]} bekommen ${n}.` : `+${n} für ${g.name(dran(s))}`}</span></div>
    <Rundenpunkte g={g} />
  </Screen>;
}

const spiel: GameModule<S, Begriff> = {
  settings: [
    { key: 'teams', label: 'Wer spielt', typ: 'wahl', std: 0, hilfe: 'Automatisch heißt: ab 8 Leuten zwei Teams.', optionen: [{ wert: 0, label: 'Automatisch' }, { wert: 1, label: 'Jeder für sich' }, { wert: 2, label: 'Zwei Teams' }] },
    { key: 'modus', label: 'Art', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Erklären' }, { wert: 1, label: 'Nur Pantomime' }, { wert: 2, label: 'Wer bin ich' }] },
    timer(60, 20, 180, 10), runden(1, 10), ziel(), schwierigkeit(),
  ],
  regeln: ['Eine Person hält das Gerät quer an die Stirn, die anderen sehen das Wort.', 'Sie erklären, spielen vor oder beantworten Ja-Nein-Fragen, je nach eingestellter Art.', 'Nach unten kippen heißt richtig, nach oben weiter. Tippen geht auch: rechts richtig, links weiter.', 'Nach der Zeit prüft ihr die Liste. Jedes richtige Wort gibt 1 Punkt.'],
  pakete,
  eigene: { felder: [{ key: 'w', label: 'Begriff' }], bauen: f => f.w?.trim() ? { w: f.w.trim(), d: 2 } : null, zeigen: t => t.w },
  start(g) {
    const alt = g.state as S | null, leer = { i: 0, liste: [], wort: '', paket: '' };
    if (alt) return { ...alt, ...leer, phase: 'bereit', reihe: alt.teams.length ? abwechselnd(alt.teams, g.runde) : alt.reihe };
    const ids = g.players.map(p => p.id), mitTeams = g.settings.teams === 2 || (g.settings.teams === 0 && ids.length >= 8);
    if (!mitTeams) return { ...leer, phase: 'bereit', teams: [], reihe: ids };
    const gemischt = g.shuffle(ids), teams = [gemischt.filter((_, i) => i % 2 === 0), gemischt.filter((_, i) => i % 2 === 1)];
    return { ...leer, phase: 'teams', teams, reihe: abwechselnd(teams, 1) };
  },
  View({ g }) {
    const s = g.state, k = s.phase + s.i;
    if (s.phase === 'teams') return <Teams g={g} />;
    if (s.phase === 'bereit') return <Bereit key={k} g={g} />;
    if (s.phase === 'countdown') return <Countdown key={k} g={g} />;
    if (s.phase === 'spielt') return <Spielt key={k} g={g} />;
    if (s.phase === 'pruefen') return <Pruefen key={k} g={g} />;
    return <Ergebnis key={k} g={g} />;
  },
};
export default spiel;
