import { useEffect, useState } from 'preact/hooks';
import type { G, GameModule, Player } from '../../core/types';
import { runden, schwierigkeit, ziel } from '../../core/settings';
import { Art, Btn, Fit, Frage as Satz, Reihum, Rundenpunkte, Screen, WeiterKnopf, Zahlenfeld } from '../../ui/kit';
import { pakete, type Frage } from './inhalt';
import './stil.css';

interface S {
  phase: 'teams' | 'frage' | 'tippen' | 'aufloesung';
  q: Frage; paket: string;
  /** je Tippeinheit die Mitglieder: einzeln eine Person, sonst ein Team */
  einheiten: string[][]; teams: boolean;
  tipps: number[]; sieger: number[]; exakt: boolean;
}
type Gg = G<S, Frage>;
const FARBEN = [['Rot', '#ff4b2b'], ['Gelb', '#ffd21f'], ['Blau', '#7aa2ff'], ['Grün', '#9fd6c2'], ['Rosa', '#f29bb2']];

/** Jahreszahlen ohne Tausenderpunkt, alles andere deutsch mit Komma */
const istJahr = (e: string) => e === 'Jahr' || e === 'v. Chr.';
const zahl = (n: number, e: string) => istJahr(e) ? String(n) : n.toLocaleString('de-DE', { maximumFractionDigits: 3 });
const mitEinheit = (n: number, e: string) => zahl(n, e) + (e === 'Jahr' || !e ? '' : e.startsWith('.') ? e : ' ' + e);

const titelVon = (g: Gg, i: number) => g.state.teams ? 'Team ' + FARBEN[i][0] : g.name(g.state.einheiten[i][0]);
const wer = (g: Gg, i: number) => g.state.einheiten[i].map(id => g.name(id)).join(', ');

function Frageplakat({ g }: { g: Gg }) {
  const q = g.state.q;
  return <div class="g-schaetzen-frage"><span class="etikett">{g.state.paket}</span><Satz>{q.f}</Satz>
    {q.ein && !istJahr(q.ein) && !q.ein.startsWith('.') && !q.f.startsWith('Wie viele') && <p class="g-schaetzen-ein">Antwort in <b>{q.ein}</b></p>}</div>;
}
function Teams({ g }: { g: Gg }) {
  return <Screen ton="farbe" titel="Die Teams" fuss={<Btn t="teams-ok" onClick={() => g.set({ phase: 'frage' })}>Zur ersten Frage</Btn>}>
    <p class="gro">Ihr tippt gemeinsam. Setzt euch zusammen.</p>
    {g.state.einheiten.map((_, i) => <div class="g-schaetzen-team" key={i} style={{ '--t': FARBEN[i][1] }}><h2 class="h">{titelVon(g, i)}</h2><p>{wer(g, i)}</p></div>)}
  </Screen>;
}
function Offen({ g }: { g: Gg }) {
  return <Screen ton="farbe" mitte titel={`Runde ${g.runde}`} fuss={<Btn t="tippen" onClick={() => g.set({ phase: 'tippen' })}>Geheim tippen</Btn>}>
    <Frageplakat g={g} />
    <p class="gro">Lies laut vor. Dann tippt {g.state.teams ? 'jedes Team' : 'jeder'} heimlich eine Zahl.</p>
    <Art id="schaetzen" klasse="g-schaetzen-deko" />
  </Screen>;
}
/** Wie das Zahlenfeld, nur ohne Tausenderpunkt: eine Jahreszahl heißt 1989, nicht 1.989 */
function Jahresfeld({ onOk }: { onOk: (n: number) => void }) {
  const [v, setV] = useState('');
  return <div class="zahlenfeld"><output class="ziff" data-t="zahl">{v || '–'}</output>
    <div class="tasten">{['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '<'].map((c, i) => c ? <button type="button" key={i} data-t={'taste-' + c} aria-label={c === '<' ? 'Löschen' : c} onClick={() => setV(x => c === '<' ? x.slice(0, -1) : x.length >= 4 ? x : (x === '0' ? '' : x) + c)}>{c === '<' ? '←' : c}</button> : <span key={i} />)}</div>
    <Btn t="zahl-ok" disabled={!v} onClick={() => onOk(Number(v))}>Fertig</Btn></div>;
}

function werten(g: Gg, w: Record<string, number>) {
  const { q, einheiten, teams } = g.state;
  const tipps = einheiten.map((m, i) => w[teams ? 't' + i : m[0]]);
  const ab = tipps.map(t => Math.abs(t - q.a)), min = Math.min(...ab);
  const sieger = ab.flatMap((d, i) => d - min < 1e-9 ? [i] : []), exakt = min < 1e-9;
  g.punkt(sieger.flatMap(i => einheiten[i]), exakt ? 3 : 2);
  g.set({ tipps, sieger, exakt, phase: 'aufloesung' });
}
function Tippen({ g }: { g: Gg }) {
  const s = g.state;
  const l: Player[] = s.teams ? s.einheiten.map((_, i) => ({ id: 't' + i, name: titelVon(g, i) })) : g.players;
  return <Reihum<number> g={g} k="tipp" art="schaetzen" players={l} titel={`Runde ${g.runde}`} hinweis={s.teams ? 'Nur euer Team schaut. Einigt euch leise.' : 'Alle anderen schauen weg.'} onFertig={w => werten(g, w)}
    fragen={(p, fertig) => <Screen titel={p.name} klasse="g-schaetzen-eingabe">
      <p class="gro">{s.q.f}</p>
      {s.teams && <p class="g-schaetzen-wer">{wer(g, +p.id.slice(1))}</p>}
      {istJahr(s.q.ein) ? <Jahresfeld onOk={fertig} /> : <Zahlenfeld einheit={s.q.ein.startsWith('.') ? undefined : s.q.ein} onOk={fertig} />}
    </Screen>} />;
}

/** Zahlenstrahl: die Tipps fallen nacheinander auf ihren Platz, dann schlägt die richtige Zahl ein. */
function Strahl({ g, verz }: { g: Gg; verz: number }) {
  const { tipps, q, sieger, teams } = g.state, alle = [...tipps, q.a];
  let lo = Math.min(...alle), hi = Math.max(...alle); if (hi === lo) { lo -= 1; hi += 1; }
  const x = (v: number) => 5 + 90 * (v - lo) / (hi - lo);
  const reihe = tipps.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  // Marken, die sich überlappen würden, rücken eine Etage höher
  const ende: number[] = [];
  const marken = reihe.map(m => { let e = 0; while (ende[e] !== undefined && x(m.v) - ende[e] < 8) e++; ende[e] = x(m.v); return { ...m, e }; });
  const etagen = Math.max(ende.length, 1);
  return <div class="g-schaetzen-strahl" style={{ '--n': Math.min(etagen, 7) }} aria-hidden="true">
    {marken.map((m, k) => <i key={m.i} class={sieger.includes(m.i) ? 'sieg' : ''} style={{ left: x(m.v) + '%', '--e': m.e % 7, zIndex: 9 - m.e % 7, '--t': teams ? FARBEN[m.i][1] : undefined, animationDelay: k * verz + 's' } as any}><b class="ziff">{m.i + 1}</b></i>)}
    <span class="g-schaetzen-linie" />
    <span class="g-schaetzen-einschlag" style={{ left: x(q.a) + '%', animationDelay: tipps.length * verz + .5 + 's' }}><em /></span>
    <small class="von ziff">{zahl(lo, q.ein)}</small><small class="bis ziff">{zahl(hi, q.ein)}</small>
  </div>;
}
function Aufloesung({ g }: { g: Gg }) {
  const { q, tipps, sieger, exakt, teams } = g.state;
  const verz = Math.min(.3, 2 / tipps.length), t = tipps.length * verz + .5;
  useEffect(() => {
    g.sfx('trommel'); const a = setTimeout(() => { g.sfx('boom'); g.buzz([80, 40, 120]); }, t * 1000 + 250), b = setTimeout(() => g.sfx('tusch'), t * 1000 + 900);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  const liste = tipps.map((v, i) => ({ v, i, d: Math.abs(v - q.a) })).sort((a, b) => a.d - b.d);
  return <Screen klasse="g-schaetzen-aus" titel="Auflösung" fuss={<WeiterKnopf g={g} />}>
    <p class="g-schaetzen-zitat">{q.f}</p>
    <Strahl g={g} verz={verz} />
    {exakt && <p class="g-schaetzen-exakt h" style={{ animationDelay: t + .4 + 's' }}>Volltreffer!</p>}
    <div class="g-schaetzen-antwort" data-t="antwort" style={{ animationDelay: t + 's' }}><Fit max={120}>{mitEinheit(q.a, q.ein)}</Fit></div>
    <p class="gro">{q.e}</p>
    <ol class={'g-schaetzen-liste' + (liste.length > 8 ? ' viele' : '')}>{liste.map(x => <li key={x.i} class={sieger.includes(x.i) ? 'sieg' : ''}>
      <b class="ziff nr" style={teams ? { background: FARBEN[x.i][1] } : undefined}>{x.i + 1}</b><span>{titelVon(g, x.i)}</span><strong class="ziff">{zahl(x.v, q.ein)}</strong>
      <small>{x.d < 1e-9 ? 'exakt! +3' : (sieger.includes(x.i) ? '+2 · ' : '') + zahl(Math.round(x.d * 1000) / 1000, istJahr(q.ein) ? 'Jahr' : '') + ' daneben'}</small></li>)}</ol>
    <Rundenpunkte g={g} />
  </Screen>;
}

/** Zufällige Teams mit zwei bis vier Leuten */
function bilden(g: Gg): string[][] {
  const l = g.shuffle(g.players).map(p => p.id), k = Math.max(2, Math.min(5, Math.ceil(l.length / 4)));
  return Array.from({ length: k }, (_, i) => l.filter((_, x) => x % k === i));
}

const spiel: GameModule<S, Frage> = {
  settings: [
    { key: 'gruppen', label: 'Wer tippt', hilfe: 'Automatisch: bis 8 Leute einzeln, darüber Teams zu zweit bis viert', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Automatisch' }, { wert: 1, label: 'Einzeln' }, { wert: 2, label: 'Teams' }] },
    runden(8, 30), ziel(), schwierigkeit(),
  ],
  regeln: ['Eine Frage, deren Antwort eine Zahl ist.', 'Reihum tippt jeder oder jedes Team heimlich eine Zahl ein.', 'Wer am nächsten dran ist, bekommt 2 Punkte. Bei Gleichstand bekommen sie alle.', 'Ein exakter Treffer bringt 1 Punkt extra.'],
  pakete,
  eigene: {
    felder: [{ key: 'f', label: 'Frage' }, { key: 'a', label: 'Richtige Zahl', typ: 'zahl' }, { key: 'ein', label: 'Einheit', optional: true }, { key: 'e', label: 'Kurze Erklärung', optional: true }],
    bauen: f => {
      const q = f.f?.trim(), roh = f.a?.trim().replace(',', '.') ?? '', a = Number(roh);
      return q && roh && Number.isFinite(a) && a >= 0 ? { f: q, a, ein: f.ein?.trim() ?? '', e: f.e?.trim() || 'Eigene Frage.', d: 2 } : null;
    },
    zeigen: t => t.f,
  },
  start(g) {
    const [k] = g.draw(1), m = g.settings.gruppen, alt = g.state;
    const teams = g.players.length >= 4 && (m === 2 || (m === 0 && g.players.length > 8));
    const einheiten = alt?.einheiten ?? (teams ? bilden(g) : g.players.map(p => [p.id]));
    return { phase: teams && !alt ? 'teams' : 'frage', q: k.v, paket: k.paket, einheiten, teams, tipps: [], sieger: [], exakt: false };
  },
  View({ g }) {
    const p = g.state.phase;
    if (p === 'teams') return <Teams g={g} />;
    if (p === 'frage') return <Offen g={g} />;
    if (p === 'tippen') return <Tippen g={g} />;
    return <Aufloesung g={g} />;
  },
};
export default spiel;
