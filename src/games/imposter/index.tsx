import { useState } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, schwierigkeit, timer, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Art, Btn, Fit, Namen, Reihum, Rundenpunkte, Screen, Stempel, UhrAnzeige, WeiterKnopf } from '../../ui/kit';
import { pakete, type Wort } from './inhalt';
import './stil.css';

interface S { phase: 'karten' | 'reden' | 'wahl' | 'jagd' | 'aufloesung'; wort: string; tipp: string; paket: string; imp: string[]; beginnt: string; verdacht: string[]; geraten?: boolean }

function Reden({ g }: { g: G<S, Wort> }) {
  const s = g.state, mit = g.settings.timer > 0, u = useUhr(g, 'reden', g.settings.timer || 60, { auto: mit, onEnde: () => g.sfx('zeitUm') });
  return <Screen ton="farbe" mitte titel={`Runde ${g.runde}`} fuss={<Btn t="abstimmen" onClick={() => g.set({ phase: 'wahl' })}>Abstimmen</Btn>}>
    <div><span class="nur">Es beginnt</span><Fit max={170}>{g.name(s.beginnt)}</Fit></div>
    <p class="gro">Reihum sagt jeder ein Wort, das zum Geheimwort passt. {s.imp.length > 1 ? `${s.imp.length} von euch bluffen.` : 'Einer von euch blufft.'}</p>
    {mit && <UhrAnzeige u={u} />}
  </Screen>;
}
function Wahl({ g }: { g: G<S, Wort> }) {
  const n = g.state.imp.length, [w, setW] = useState<string[]>([]);
  return <Screen titel="Auf drei zeigen alle" fuss={<Btn t="aufdecken" disabled={w.length !== n} onClick={() => {
    const erwischt = g.state.imp.filter(i => w.includes(i)); g.set({ verdacht: w, phase: erwischt.length === n && g.settings.jagd ? 'jagd' : 'aufloesung' });
    if (!(erwischt.length === n && g.settings.jagd)) werten(g, false);
  }}>Aufdecken</Btn>}>
    <Fit max={120}>{n > 1 ? `Wählt ${n} Verdächtige` : 'Wer blufft?'}</Fit>
    <Namen players={g.players} gewaehlt={w} onPick={id => setW(x => x.includes(id) ? x.filter(y => y !== id) : [...x, id].slice(-n))} />
  </Screen>;
}
/** Gruppe: 2 Punkte pro Kopf, wenn alle Imposter erwischt sind. Imposter: 3, wenn unentdeckt, sonst 2 fürs erratene Wort. */
export function werten(g: G<S, Wort>, geraten: boolean) {
  const { imp, verdacht } = g.state, frei = imp.filter(i => !verdacht.includes(i));
  g.punkt(frei, 3); if (!frei.length) { g.punkt(g.players.filter(p => !imp.includes(p.id)).map(p => p.id), 2); if (geraten) g.punkt(imp, 2); }
}
function Jagd({ g }: { g: G<S, Wort> }) {
  const [auf, setAuf] = useState(false), f = (ok: boolean) => { g.set({ geraten: ok, phase: 'aufloesung' }); werten(g, ok); };
  return <Screen ton="farbe" mitte titel="Letzte Chance" fuss={auf ? <><Btn t="geraten" onClick={() => f(true)}>Stimmt</Btn><Btn art="neben" t="daneben" onClick={() => f(false)}>Falsch</Btn></> : <Btn t="wort-zeigen" onClick={() => { setAuf(true); g.sfx('aufdecken'); }}>Wort zeigen</Btn>}>
    <p class="gro">Erwischt! Wer das Geheimwort jetzt noch laut errät, rettet zwei Punkte.</p>
    <Fit max={150}>{auf ? g.state.wort : '? ? ?'}</Fit></Screen>;
}
function Aufloesung({ g }: { g: G<S, Wort> }) {
  const s = g.state, ok = s.imp.every(i => s.verdacht.includes(i));
  return <Screen ton="farbe" klasse="g-imposter-aus" titel={s.imp.length > 1 ? 'Das waren die Imposter' : 'Der Imposter war'} fuss={<WeiterKnopf g={g} />}>
    <div class="g-imposter-plakat">{s.imp.map(i => <Fit key={i} max={s.imp.length > 1 ? 90 : 190}>{g.name(i)}</Fit>)}<Art id="imposter" /><Stempel verz={.9}>{ok ? 'Entlarvt' : 'Entwischt'}</Stempel></div>
    <p class="gro">Das Wort war <b>{s.wort}</b>.{s.geraten === true && ' Und es wurde erraten.'}</p><Rundenpunkte g={g} /></Screen>;
}
const spiel: GameModule<S, Wort> = {
  settings: [
    { key: 'imposter', label: 'Imposter', hilfe: 'Wie viele das Wort nicht kennen', typ: 'zahl', std: 1, min: 1, max: n => Math.max(1, Math.floor((n - 1) / 2)) },
    { key: 'tipp', label: 'Tipp für den Imposter', typ: 'schalter', std: 0 },
    { key: 'jagd', label: 'Imposter darf am Ende raten', typ: 'schalter', std: 1 },
    { ...timer(120, 0, 600, 30), null: 'aus' }, runden(5), ziel(), schwierigkeit(),
  ],
  regeln: ['Alle sehen nacheinander ihre Karte. Darauf steht dasselbe Wort, nur der Imposter geht leer aus.', 'Reihum sagt jeder ein Wort, das dazu passt. Nicht zu genau, sonst weiß der Imposter Bescheid.', 'Danach zeigen alle auf eine Person.', 'Wird der Imposter erwischt, bekommt jeder andere 2 Punkte. Entwischt er, bekommt er 3.', 'Ein erwischter Imposter darf das Wort raten und rettet damit 2 Punkte.'],
  pakete,
  eigene: { felder: [{ key: 'w', label: 'Wort' }, { key: 'tipp', label: 'Tipp für den Imposter', optional: true }], bauen: f => f.w?.trim() ? { w: f.w.trim(), tipp: f.tipp?.trim() || 'kein Tipp', d: 2 } : null, zeigen: t => t.w },
  start(g) {
    const [k] = g.draw(1), l = g.shuffle(g.players), imp = l.slice(0, g.settings.imposter).map(p => p.id);
    return { phase: 'karten', wort: k.v.w, tipp: k.v.tipp, paket: k.paket, imp, beginnt: g.pick(g.players).id, verdacht: [] };
  },
  View({ g }) {
    const s = g.state;
    if (s.phase === 'karten') return <Reihum g={g} k="karten" art="imposter" titel="Karten" onFertig={() => g.set({ phase: 'reden' })} zeigen={p => s.imp.includes(p.id)
      ? <><span class="etikett">{g.settings.tipp ? `Tipp: ${s.tipp}` : 'Kein Wort für dich'}</span><Fit max={120}>Du bist</Fit><Fit max={150}>Imposter</Fit></>
      : <><span class="etikett">{s.paket}</span><Fit max={150}>{s.wort}</Fit></>} />;
    if (s.phase === 'reden') return <Reden g={g} />;
    if (s.phase === 'wahl') return <Wahl g={g} />;
    if (s.phase === 'jagd') return <Jagd g={g} />;
    return <Aufloesung g={g} />;
  },
};
export default spiel;
