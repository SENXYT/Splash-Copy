import { useEffect, useState } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, timer, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Btn, cx, Frage, Reihum, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf } from '../../ui/kit';
import { pakete, type Paar } from './inhalt';
import './stil.css';

/** fuerA: Zahl der Stimmen für A. wahl: nur im geheimen Modus, 0 = A, 1 = B */
interface S { phase: 'frage' | 'zaehlen' | 'geheim' | 'aufloesung'; a: string; b: string; paket: string; fuerA: number; wahl: Record<string, number> }
type Gg = G<S, Paar>;
const satz = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Die zwei Plakathälften. Mit onPick sind es Knöpfe. */
function Haelften({ g, wahl, onPick }: { g: Gg; wahl?: number; onPick?: (i: number) => void }) {
  const s = g.state;
  return <div class={cx('g-lieber-plakat', onPick && 'tippbar', wahl != null && wahl >= 0 && 'gewaehlt')}>{[s.a, s.b].map((t, i) => {
    const inhalt = <><span class="buchstabe h" aria-hidden="true">{'AB'[i]}</span><Frage>{satz(t)}</Frage></>;
    return onPick ? <button type="button" key={i} class={'halb s' + i} data-t={'seite-' + 'ab'[i]} aria-pressed={wahl === i} onClick={() => { g.sfx('klick'); onPick(i); }}>{inhalt}</button> : <div key={i} class={'halb s' + i}>{inhalt}</div>;
  })}<span class="oder h">oder</span></div>;
}
function Vorstellen({ g }: { g: Gg }) {
  const geheim = g.settings.modus === 1, mit = g.settings.timer > 0, u = useUhr(g, 'reden', g.settings.timer || 30, { auto: mit, onEnde: () => g.sfx('zeitUm') });
  return <Screen titel={`Runde ${g.runde} · Würdest du eher`} klasse="g-lieber" fuss={<Btn t={geheim ? 'abstimmen' : 'zaehlen'} onClick={() => g.set({ phase: geheim ? 'geheim' : 'zaehlen' })}>{geheim ? 'Geheim abstimmen' : 'Stimmen zählen'}</Btn>}>
    <Haelften g={g} />
    {geheim ? <p class="g-lieber-hinweis">{mit ? 'Diskutiert. Dann tippt jeder für sich.' : 'Lest vor. Dann tippt jeder für sich.'}</p>
      : <p class="g-lieber-hinweis">Auf drei zeigen alle: <span class="hoch">nach oben für A, nach unten für B.</span><span class="quer">nach links für A, nach rechts für B.</span></p>}
    {mit && <UhrAnzeige u={u} klein />}
  </Screen>;
}
function Zaehlen({ g }: { g: Gg }) {
  const n = g.players.length, a = g.ui('a', Math.floor(n / 2));
  const setze = (x: number) => { g.sfx('klick'); g.setUi('a', Math.max(0, Math.min(n, x))); };
  return <Screen ton="farbe" mitte titel="Stimmen zählen" klasse="g-lieber" fuss={<Btn t="aufdecken" onClick={() => g.set({ fuerA: a, phase: 'aufloesung' })}>Aufdecken</Btn>}>
    <p class="gro">Wie viele haben für A gezeigt?</p>
    <p class="g-lieber-option"><b class="h">A</b> {satz(g.state.a)}</p>
    <div class="g-lieber-stufen"><button type="button" data-t="weniger" aria-label="Eine Stimme weniger für A" disabled={a <= 0} onClick={() => setze(a - 1)}>−</button><output class="ziff" data-t="fuer-a">{a}</output><button type="button" data-t="mehr" aria-label="Eine Stimme mehr für A" disabled={a >= n} onClick={() => setze(a + 1)}>+</button></div>
    <p class="g-lieber-option"><b class="h">B</b> {satz(g.state.b)}</p>
    <p class="gro">{n - a === 1 ? 'Bleibt' : 'Bleiben'} <b data-t="fuer-b">{n - a}</b> für B.</p>
  </Screen>;
}
function Stimme({ g, fertig }: { g: Gg; fertig: (v: number) => void }) {
  const [w, setW] = useState(-1);
  return <Screen titel="Würdest du eher" klasse="g-lieber" fuss={<Btn t="abgeben" disabled={w < 0} onClick={() => fertig(w)}>Stimme abgeben</Btn>}>
    <Haelften g={g} wahl={w} onPick={setW} />
  </Screen>;
}
/** Seite, die Punkte bekommt: 0, 1 oder -1 bei Gleichstand oder leerer Minderheit */
function gewinner(a: number, n: number, minderheit: boolean) {
  const b = n - a; if (a === b) return -1;
  const mehr = a > b ? 0 : 1; if (!minderheit) return mehr;
  return Math.min(a, b) ? 1 - mehr : -1;
}
function Aufloesung({ g }: { g: Gg }) {
  const s = g.state, n = g.players.length, geheim = g.settings.modus === 1, a = s.fuerA, pa = Math.round(a / n * 100), proz = [pa, 100 - pa];
  const vorn = a * 2 === n ? -1 : a * 2 > n ? 0 : 1;
  /* Anteil der A-Fläche: nie so klein, dass der Verlierer unlesbar wird */
  const anteil = vorn < 0 ? 50 : Math.round(vorn === 0 ? 56 + (pa - 50) * .24 : 44 - (50 - pa) * .24);
  useEffect(() => { g.sfx('trommel'); const t = setTimeout(() => { g.sfx('boom'); g.buzz(80); }, 1000); return () => clearTimeout(t); }, []);
  const punkte = geheim ? gewinner(a, n, g.settings.punktefuer === 1) : -1;
  return <Screen klasse="g-lieber" titel={vorn < 0 ? 'Halbe halbe' : `${vorn ? 'B' : 'A'} liegt vorn`} fuss={<WeiterKnopf g={g} />}>
    <div class={cx('g-lieber-aus', 'v' + vorn)} style={{ '--s': anteil + '%' } as any} data-t="ergebnis" data-a={a}>
      <i class="flaeche" />
      {[s.a, s.b].map((t, i) => <div key={i} class={cx('teil', vorn === i && 'vorn')}><b class="ziff">{proz[i]}%</b><span><em class="h">{'AB'[i]}</em> {satz(t)}</span></div>)}
    </div>
    {geheim ? <>
      <div class="g-lieber-namen" data-t="namen">{[0, 1].map(i => <div key={i} class={'s' + i}><b class="h">Für {'AB'[i]}</b>{g.players.filter(p => s.wahl[p.id] === i).map(p => <span key={p.id}>{p.name}</span>)}</div>)}</div>
      <p class="gro">{punkte < 0 ? 'Diesmal gibt es keine Punkte.' : `Ein Punkt für alle bei ${'AB'[punkte]}.`}</p>
      <Rundenpunkte g={g} />
    </> : <p class="gro">{a} zu {n - a}. {a === 0 || a === n ? 'Seltene Einigkeit.' : vorn < 0 ? 'Genau geteilt. Jede Seite hat einen Satz zur Verteidigung.' : 'Wer in der Unterzahl ist, darf sich verteidigen.'}</p>}
  </Screen>;
}
const spiel: GameModule<S, Paar> = {
  settings: [
    { key: 'modus', label: 'Abstimmung', hilfe: 'Offen zeigen alle gleichzeitig. Geheim tippt jeder am Gerät.', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Offen zeigen' }, { wert: 1, label: 'Geheim tippen' }] },
    { key: 'punktefuer', label: 'Punkte für', hilfe: 'Nur beim geheimen Tippen gibt es Punkte.', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Mehrheit' }, { wert: 1, label: 'Minderheit' }] },
    { ...timer(0, 0, 180, 15, 'timer', 'Diskussionszeit'), null: 'aus' }, runden(10, 40), ziel(0, 20, 1),
  ],
  regeln: ['Zwei Möglichkeiten stehen auf dem Plakat. Eine müsst ihr wählen.', 'Offen: Alle zeigen gleichzeitig auf A oder B, dann zählt ihr die Stimmen.', 'Geheim: Das Gerät geht reihum und jeder tippt A oder B.', 'Geheim gibt es 1 Punkt für die Mehrheit, auf Wunsch für die Minderheit. Bei Gleichstand gibt es keine Punkte.'],
  pakete,
  eigene: { felder: [{ key: 'a', label: 'Möglichkeit A' }, { key: 'b', label: 'Möglichkeit B' }], bauen: f => f.a?.trim() && f.b?.trim() ? { a: f.a.trim(), b: f.b.trim(), d: 2 } : null, zeigen: p => `${p.a} oder ${p.b}` },
  start(g) { const [k] = g.draw(1); return { phase: 'frage', a: k.v.a, b: k.v.b, paket: k.paket, fuerA: 0, wahl: {} }; },
  View({ g }) {
    const s = g.state;
    if (s.phase === 'frage') return <Vorstellen g={g} />;
    if (s.phase === 'zaehlen') return <Zaehlen g={g} />;
    if (s.phase === 'geheim') return <Reihum<number> g={g} k="wahl" art="lieber" titel="Stimmen" fragen={(_, fertig) => <Stimme g={g} fertig={fertig} />}
      onFertig={wahl => {
        const fuerA = Object.values(wahl).filter(v => v === 0).length, w = gewinner(fuerA, g.players.length, g.settings.punktefuer === 1);
        if (w >= 0) g.punkt(g.players.filter(p => wahl[p.id] === w).map(p => p.id), 1);
        g.set({ wahl, fuerA, phase: 'aufloesung' });
      }} />;
    return <Aufloesung g={g} />;
  },
};
export default spiel;
