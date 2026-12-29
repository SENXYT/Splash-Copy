import { useEffect, useState } from 'preact/hooks';
import type { G, GameModule, Player } from '../../core/types';
import { runden, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Art, Btn, cx, Fit, Frage, Namen, Reihum, Rundenpunkte, Screen, WeiterKnopf } from '../../ui/kit';
import { pakete, type Aussage } from './inhalt';
import './stil.css';

/** zahlen: Stimmen oder Finger pro Person, leer beim direkten Antippen */
interface S { phase: 'frage' | 'countdown' | 'zeigen' | 'geheim' | 'aufloesung'; text: string; paket: string; sieger: string[]; zahlen: Record<string, number> }
type Gg = G<S, Aussage>;
const ROLLE = 'Wer würde eher';
const fragezeichen = (t: string) => t.replace(/[\s?.!]+$/, '') + '?';

/** Plakat mit der Aussage */
function Satz({ g }: { g: Gg }) {
  return <div class="g-wer-eher-satz"><span class="h">{ROLLE}</span><Frage>{fragezeichen(g.state.text)}</Frage></div>;
}
/** Wertet die Runde aus: die Meistgewählten bekommen Ruhm, im geheimen Modus auch alle, die auf sie getippt haben. */
function werten(g: Gg, sieger: string[], zahlen: Record<string, number>, wahl?: Record<string, string>) {
  g.punkt(sieger, 1);
  if (wahl) g.punkt(Object.keys(wahl).filter(v => sieger.includes(wahl[v])), 1);
  g.set({ sieger, zahlen, phase: 'aufloesung' });
}
const meiste = (players: Player[], z: Record<string, number>) => { const m = Math.max(0, ...players.map(p => z[p.id] ?? 0)); return m ? players.filter(p => z[p.id] === m).map(p => p.id) : []; };

function Countdown({ g }: { g: Gg }) {
  const u = useUhr(g, 'los', 3, { auto: true, tick: false, onEnde: () => { g.sfx('tusch'); g.buzz(80); g.set({ phase: 'zeigen' }); } });
  const n = Math.max(1, Math.ceil(u.left));
  useEffect(() => { g.sfx('tickHart'); g.buzz(30); }, [n]);
  return <Screen ton="farbe" mitte titel="Finger bereit" klasse="g-wer-eher">
    <Satz g={g} />
    <div class="g-wer-eher-zahl ziff" data-t="countdown" key={n}>{n}</div>
  </Screen>;
}
function Zeigen({ g }: { g: Gg }) {
  const zaehlen = g.ui('zaehlen', false), z = g.ui<Record<string, number>>('finger', {});
  const [w, setW] = useState<string[]>([]);
  const summe = Object.values(z).reduce((a, b) => a + b, 0), sieger = zaehlen ? meiste(g.players, z) : w;
  const aendere = (id: string, d: number) => { g.sfx('klick'); g.setUi('finger', { ...z, [id]: Math.max(0, Math.min(g.players.length, (z[id] ?? 0) + d)) }); };
  return <Screen titel={zaehlen ? `${summe} Finger gezählt` : 'Jetzt zeigen!'} klasse="g-wer-eher" fuss={<>
    <Btn t="ergebnis" disabled={!sieger.length} onClick={() => werten(g, sieger, zaehlen ? z : {})}>Ergebnis zeigen</Btn>
    <Btn art="still" t={zaehlen ? 'antippen' : 'zaehlen'} onClick={() => g.setUi('zaehlen', !zaehlen)}>{zaehlen ? 'Nur Gewinner antippen' : 'Finger zählen'}</Btn></>}>
    <div class="g-wer-eher-kurz"><b>{ROLLE} {fragezeichen(g.state.text)}</b><span>{zaehlen ? 'Tippt pro Finger auf den Namen.' : 'Wer hat die meisten Finger? Bei Gleichstand alle antippen.'}</span></div>
    {zaehlen
      ? <div class={cx('g-wer-eher-zaehler', g.players.length > 8 && 'viele')}>{g.players.map(p => <div key={p.id} class={cx((z[p.id] ?? 0) > 0 && 'hat')}>
        <button type="button" class="plus" data-t="finger" data-id={p.id} aria-label={`Ein Finger für ${p.name}`} onClick={() => aendere(p.id, 1)}><span class="h">{p.name}</span><b class="ziff">{z[p.id] ?? 0}</b></button>
        <button type="button" class="minus ziff" data-t="weniger" data-id={p.id} aria-label={`Ein Finger weniger für ${p.name}`} disabled={!z[p.id]} onClick={() => aendere(p.id, -1)}>−</button></div>)}</div>
      : <Namen players={g.players} gewaehlt={w} onPick={id => setW(x => x.includes(id) ? x.filter(y => y !== id) : [...x, id])} />}
  </Screen>;
}
function Stimme({ g, fertig }: { g: Gg; fertig: (v: string) => void }) {
  const [w, setW] = useState('');
  return <Screen titel="Geheim abstimmen" klasse="g-wer-eher" fuss={<Btn t="abgeben" disabled={!w} onClick={() => fertig(w)}>Stimme abgeben</Btn>}>
    <div class="g-wer-eher-kurz"><b>{ROLLE} {fragezeichen(g.state.text)}</b></div>
    <Namen players={g.players} gewaehlt={w ? [w] : []} onPick={setW} />
  </Screen>;
}
/** Zeigende Hände schießen von allen Seiten auf die Namen */
const HAENDE: [string, number, number][] = [['l', 18, 0], ['r', 30, .08], ['o', 22, .16], ['u', 72, .24], ['l', 74, .32], ['r', 78, .4], ['o', 76, .48], ['u', 26, .56]];
const Hand = () => <svg viewBox="0 0 100 56"><path fill="var(--gelb)" d="M0 8h24v40H0z" /><path fill="var(--p)" stroke="var(--k)" stroke-width="3" stroke-linejoin="round" d="M24 11h24l12 6h31a7 7 0 0 1 0 14H63a6 6 0 0 1-1 9 6 6 0 0 1-6 8H40l-16-5z" /><path fill="none" stroke="var(--k)" stroke-width="3" d="M62 31H48M62 40H48" /></svg>;
function Aufloesung({ g }: { g: Gg }) {
  const s = g.state, sieger = s.sieger.map(i => g.name(i)), viele = sieger.length > 3;
  useEffect(() => { const t = setTimeout(() => { g.sfx('boom'); g.buzz(70); }, 550); return () => clearTimeout(t); }, []);
  const balken = g.players.filter(p => s.zahlen[p.id]).sort((a, b) => s.zahlen[b.id] - s.zahlen[a.id]), max = Math.max(1, ...balken.map(p => s.zahlen[p.id])), ohne = g.players.length - balken.length;
  return <Screen ton="farbe" klasse="g-wer-eher" titel={sieger.length > 1 ? 'Gleichstand' : 'Alle zeigen auf'} fuss={<WeiterKnopf g={g} />}>
    <div class="g-wer-eher-ziel" data-t="sieger">
      {HAENDE.map(([seite, pos, verz], i) => <i key={i} class={'hand ' + seite} style={{ '--pos': pos + '%', '--v': verz + 's' } as any}><span><Hand /></span></i>)}
      <div class="namensschild">{viele ? <Fit max={90}>{`${sieger.length} zugleich`}</Fit> : sieger.map(x => <Fit key={x} max={sieger.length > 1 ? 70 : 130}>{x}</Fit>)}</div>
    </div>
    <p class="gro">{ROLLE} {fragezeichen(s.text)} {viele ? sieger.join(', ') + '.' : ''}</p>
    {balken.length > 0 && <div class="g-wer-eher-balken" data-t="balken">{balken.map((p, i) => <div key={p.id} data-id={p.id} class={cx(s.sieger.includes(p.id) && 'top')}><span>{p.name}</span><b class="ziff">{s.zahlen[p.id]}</b><i style={{ '--l': s.zahlen[p.id] / max, animationDelay: .7 + i * .08 + 's' } as any} /></div>)}
      {ohne > 0 && <small>{ohne === 1 ? 'Eine Person ging' : `${ohne} Leute gingen`} leer aus.</small>}</div>}
    <Rundenpunkte g={g} />
  </Screen>;
}
const spiel: GameModule<S, Aussage> = {
  settings: [
    { key: 'modus', label: 'Abstimmung', hilfe: 'Offen zeigen alle gleichzeitig. Geheim stimmt jeder am Gerät ab.', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Offen zeigen' }, { wert: 1, label: 'Geheim tippen' }] },
    runden(10, 40), ziel(0, 20, 1),
  ],
  regeln: ['Eine Aussage erscheint. Überlegt, auf wen sie am besten passt.', 'Offen: Nach dem Countdown zeigen alle gleichzeitig auf eine Person.', 'Geheim: Das Gerät geht reihum und jeder tippt einen Namen.', 'Wer die meisten Stimmen hat, bekommt 1 Punkt Ruhm. Bei Gleichstand alle.', 'Geheim gibt es außerdem 1 Punkt für jeden, der mit der Mehrheit lag.'],
  pakete,
  eigene: { felder: [{ key: 't', label: 'Wer würde eher …', platzhalter: 'barfuß zum Bäcker laufen' }], bauen: f => { const t = f.t?.trim().replace(/^wer würde eher\s*/i, '').replace(/[\s?]+$/, ''); return t ? { t, d: 2 } : null; }, zeigen: a => `${ROLLE} ${a.t}?` },
  start(g) { const [k] = g.draw(1); return { phase: 'frage', text: k.v.t, paket: k.paket, sieger: [], zahlen: {} }; },
  View({ g }) {
    const s = g.state, geheim = g.settings.modus === 1;
    if (s.phase === 'frage') return <Screen ton="farbe" mitte titel={`Runde ${g.runde} · ${s.paket}`} klasse="g-wer-eher" fuss={geheim
      ? <Btn t="abstimmen" onClick={() => g.set({ phase: 'geheim' })}>Geheim abstimmen</Btn>
      : <Btn t="countdown-los" onClick={() => g.set({ phase: 'countdown' })}>Auf drei zeigen</Btn>}>
      <Satz g={g} />
      <p class="gro">{geheim ? 'Lest laut vor. Dann stimmt jeder für sich ab.' : 'Lest laut vor. Dann Countdown, dann zeigt jeder auf eine Person.'}</p>
      <div class="g-wer-eher-art"><Art id="wer-eher" /></div>
    </Screen>;
    if (s.phase === 'countdown') return <Countdown g={g} />;
    if (s.phase === 'zeigen') return <Zeigen g={g} />;
    if (s.phase === 'geheim') return <Reihum<string> g={g} k="wahl" art="wer-eher" titel="Stimmen" fragen={(_, fertig) => <Stimme g={g} fertig={fertig} />}
      onFertig={wahl => { const z: Record<string, number> = {}; for (const id of Object.values(wahl)) z[id] = (z[id] ?? 0) + 1; werten(g, meiste(g.players, z), z, wahl); }} />;
    return <Aufloesung g={g} />;
  },
};
export default spiel;
