import { useEffect, useState } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, schwierigkeit, timer, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Btn, Fit, Frage, Namen, Reihum, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf, Zahlenfeld, cx } from '../../ui/kit';
import { pakete, type Schaetz } from './inhalt';
import './stil.css';

interface S {
  phase: 'tippen' | 'zahlen' | 'wahl' | 'aufloesung';
  q: string; z: number; e: string; x: string; imp: string; tipps: Record<string, number>; verdacht?: string; naechste: string[];
}
type P = { g: G<S, Schaetz> };
const zahl = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 4 });

/** Alle Tipps, offen und nach Größe, ohne die Frage */
function Zahlen({ g }: P) {
  const s = g.state, mit = g.settings.timer > 0, u = useUhr(g, 'reden', g.settings.timer || 60, { auto: mit, onEnde: () => g.sfx('zeitUm') });
  const l = [...g.players].sort((a, b) => s.tipps[a.id] - s.tipps[b.id]);
  return <Screen titel="Wer hat blind geschätzt?" fuss={<Btn t="abstimmen" onClick={() => g.set({ phase: 'wahl' })}>Abstimmen</Btn>}>
    {mit && <div class="g-schaetzimposter-uhr"><UhrAnzeige u={u} klein /></div>}
    <div class={cx('g-schaetzimposter-liste', g.players.length > 8 && 'viele')}>{l.map(p => <div key={p.id} data-t="tipp" data-id={p.id}><span>{p.name}</span><b class="ziff">{zahl(s.tipps[p.id])}</b></div>)}</div>
    <p class="gro">Eine Person kannte die Frage nicht. Fragt nach, wie ihr auf eure Zahl kommt, ohne die Frage zu verraten.</p>
  </Screen>;
}
function Wahl({ g }: P) {
  const s = g.state, [w, setW] = useState<string>();
  const urteil = () => {
    const rest = g.players.filter(p => p.id !== s.imp).map(p => p.id);
    const weit = (id: string) => Math.abs(s.tipps[id] - s.z), min = Math.min(...rest.map(weit));
    const naechste = rest.filter(id => weit(id) - min < 1e-9);
    g.set({ verdacht: w, naechste, phase: 'aufloesung' });
    if (w === s.imp) g.punkt(rest, 2); else g.punkt(s.imp, 3);
    g.punkt(naechste, 1);
  };
  return <Screen titel="Auf drei zeigen alle" fuss={<Btn t="aufdecken" disabled={!w} onClick={urteil}>Aufdecken</Btn>}>
    <Fit max={110}>Wer riet blind?</Fit>
    <Namen players={g.players} gewaehlt={w ? [w] : []} onPick={setW} zusatz={id => zahl(s.tipps[id])} />
  </Screen>;
}
/** Das Maßband rollt aus, an seinem Ende steht der Name */
function Band({ name }: { name: string }) {
  return <div class="g-schaetzimposter-band">
    <div class="g-schaetzimposter-bahn"><div class="g-schaetzimposter-zug">
      <svg class="g-schaetzimposter-striche" width="100%" height="100%" aria-hidden="true"><defs><pattern id="g-schaetzimposter-m" width="60" height="20" patternUnits="userSpaceOnUse">
        <path d="M2 0v18M14 0v8M26 0v12M38 0v8M50 0v8" stroke="var(--k)" stroke-width="3" /></pattern></defs><rect width="100%" height="20" fill="url(#g-schaetzimposter-m)" /></svg>
      <i /></div><Fit max={110}>{name}</Fit></div>
    <svg class="g-schaetzimposter-rolle" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="var(--rot)" stroke="var(--k)" stroke-width="7" />
      <g class="g-schaetzimposter-dreh"><circle cx="50" cy="50" r="17" fill="var(--p)" stroke="var(--k)" stroke-width="6" /><path d="M50 10v18M50 72v18M10 50h18M72 50h18" stroke="var(--k)" stroke-width="8" /></g></svg>
  </div>;
}
function Aufloesung({ g }: P) {
  const s = g.state, ok = s.verdacht === s.imp;
  useEffect(() => {
    g.sfx('trommel'); const t = [setTimeout(() => { g.sfx('tusch'); g.buzz([60, 40, 100]); }, 1500)]; return () => t.forEach(clearTimeout);
  }, []);
  return <Screen ton="farbe" titel="Blind geschätzt hat" fuss={<WeiterKnopf g={g} />}>
    <Band name={g.name(s.imp)} />
    <p class="gro">{ok ? 'Erwischt. Alle anderen bekommen 2 Punkte.' : `${g.name(s.verdacht ?? '')} kannte die Frage. ${g.name(s.imp)} bekommt 3 Punkte.`}</p>
    <div class="g-schaetzimposter-wahr">
      <Frage>{s.q}</Frage>
      <p class="g-schaetzimposter-antwort" data-t="antwort"><b class="ziff">{zahl(s.z)}</b> <span>{s.e}</span></p>
      {s.x && <p>{s.x}</p>}
    </div>
    <p class="gro" data-t="naechste-tipp">Am nächsten dran, je 1 Punkt: {s.naechste.map(i => `${g.name(i)} (${zahl(s.tipps[i])})`).join(', ')}</p>
    <Rundenpunkte g={g} />
  </Screen>;
}

const spiel: GameModule<S, Schaetz> = {
  settings: [
    { key: 'einheit', label: 'Einheit für den Imposter', hilfe: 'Er sieht, ob es um Meter, Tage oder Stück geht', typ: 'schalter', std: 1 },
    { ...timer(120, 0, 600, 30), label: 'Diskussion', null: 'aus' }, runden(5), ziel(), schwierigkeit(),
  ],
  regeln: ['Alle bekommen dieselbe Schätzfrage, nur der Imposter nicht. Er schätzt blind.', 'Jeder gibt geheim eine Zahl ein. Danach stehen alle Zahlen mit Namen da, die Frage nicht.', 'Diskutiert und stimmt ab, wer blind geschätzt hat.', 'Erwischt ihr den Imposter, bekommt jeder andere 2 Punkte. Sonst bekommt er 3.', 'Wer von den anderen am nächsten an der richtigen Zahl lag, bekommt 1 Punkt dazu.'],
  pakete,
  eigene: {
    felder: [{ key: 'q', label: 'Schätzfrage' }, { key: 'z', label: 'Richtige Zahl', typ: 'zahl' }, { key: 'e', label: 'Einheit', optional: true }],
    bauen: f => { const z = Number(String(f.z ?? '').replace(',', '.')); return f.q?.trim() && String(f.z ?? '').trim() && Number.isFinite(z) && z >= 0 ? { q: f.q.trim(), z, e: f.e?.trim() ?? '', x: '', d: 2 } : null; },
    zeigen: t => `${t.q} (${zahl(t.z)})`,
  },
  start(g) {
    const [k] = g.draw(1);
    return { phase: 'tippen', q: k.v.q, z: k.v.z, e: k.v.e, x: k.v.x, imp: g.pick(g.players).id, tipps: {}, naechste: [] };
  },
  View({ g }) {
    const s = g.state;
    if (s.phase === 'tippen') return <Reihum<number> g={g} k="tipps" art="schaetzimposter" titel="Schätzen" onFertig={w => g.set({ tipps: w, phase: 'zahlen' })} fragen={(p, fertig) => {
      const blind = p.id === s.imp;
      return <Screen ton="farbe" klasse="g-schaetzimposter-tippen" titel={p.name}>
        <p class="frage g-schaetzimposter-q" data-t="frage">{blind ? 'Schätze irgendeine Zahl.' : s.q}</p>
        <Zahlenfeld einheit={blind && !g.settings.einheit ? undefined : s.e} onOk={fertig} okText="Geheim speichern" />
      </Screen>;
    }} />;
    if (s.phase === 'zahlen') return <Zahlen g={g} />;
    if (s.phase === 'wahl') return <Wahl g={g} />;
    return <Aufloesung g={g} />;
  },
};
export default spiel;
