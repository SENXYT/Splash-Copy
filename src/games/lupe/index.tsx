import { useEffect, useState } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, schwierigkeit, timer, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Btn, Fit, Geheim, Namen, Rundenpunkte, Schnipsel, Screen, UhrAnzeige, WeiterKnopf } from '../../ui/kit';
import { bilder, pakete, type Bild } from './inhalt';
import './stil.css';

interface S { phase: 'raten' | 'wer' | 'sagen' | 'loesung'; bild: string; ort: [number, number, number]; gesperrt: string[]; wer: string; sieger: string; gewinn: number; stufe: number }

/** Ausschnitt auf Stufe k von n: Zoom schrumpft gleichmäßig, jeder Ausschnitt enthält den vorigen und bleibt im Bild. */
export function ausschnitt([x, y, z0]: [number, number, number], k: number, n: number) {
  const z = z0 * Math.pow(1.5 / z0, k / Math.max(1, n - 1)), t = (1 / z - 1 / z0) / (1 - 1 / z0);
  const mitte = (p: number) => Math.min(400 - 200 / z, Math.max(200 / z, p + (200 - p) * t));
  return { z, x: mitte(x), y: mitte(y) };
}
/** Punkte nach Stufe: von 5 (ganz nah) bis 1 (fast alles zu sehen) */
export const wert = (k: number, n: number) => Math.round(5 - 4 * k / Math.max(1, n - 1));

function Fenster({ b, ort, k, n }: { b: Bild; ort: S['ort']; k: number; n: number }) {
  const a = ausschnitt(ort, k, n);
  return <div class="g-lupe-fenster" data-t="fenster" data-stufe={k}><svg viewBox="0 0 400 400" role="img" aria-label="Ausschnitt eines Bildes">
    <g class="g-lupe-zoom" style={{ transform: `translate(${200 - a.x * a.z}px,${200 - a.y * a.z}px) scale(${a.z})` }} dangerouslySetInnerHTML={{ __html: b.svg }} />
  </svg></div>;
}

function Raten({ g }: { g: G<S, Bild> }) {
  const s = g.state, n = g.settings.stufen, je = g.settings.timer, b = bilder.get(s.bild)!;
  const u = useUhr(g, 'zoom', n * je, { auto: true, tick: false, onEnde: () => g.sfx('zeitUm') });
  const k = Math.min(n - 1, Math.floor((u.total - u.left) / je + 1e-6));
  const [gesehen, setGesehen] = useState(false);
  useEffect(() => { if (k > 0 && s.phase === 'raten') g.sfx('aufdecken'); }, [k]);
  useEffect(() => setGesehen(false), [s.wer, s.phase]);
  const punkte = wert(s.phase === 'raten' ? k : s.stufe, n);
  const offen = g.players.filter(p => !s.gesperrt.includes(p.id));
  const auf = () => g.set({ phase: 'loesung', sieger: '', gewinn: 0 });
  const urteil = (ok: boolean) => {
    if (ok) { g.set({ phase: 'loesung', sieger: s.wer, gewinn: punkte }); g.punkt(s.wer, punkte); g.sfx('richtig'); return; }
    const gesperrt = [...s.gesperrt, s.wer]; g.sfx('falsch'); g.buzz(120);
    if (gesperrt.length >= g.players.length) g.set({ gesperrt, phase: 'loesung', sieger: '', gewinn: 0 });
    else { g.set({ gesperrt, wer: '', phase: 'raten' }); u.start(); }
  };

  if (s.phase === 'wer') return <Screen titel="Wer hat gebuzzert?" fuss={<Btn art="still" t="zurueck" onClick={() => { g.set({ phase: 'raten' }); u.start(); }}>Fehlalarm, weiter</Btn>}>
    <Namen players={g.players} aus={s.gesperrt} zusatz={id => s.gesperrt.includes(id) ? 'gesperrt' : ''} onPick={id => g.set({ wer: id, phase: 'sagen' })} />
  </Screen>;
  if (s.phase === 'sagen') return <Screen titel={`Für ${punkte} ${punkte === 1 ? 'Punkt' : 'Punkte'}`} klasse="g-lupe-sagen" fuss={<><Btn t="richtig" disabled={!gesehen} onClick={() => urteil(true)}>Richtig</Btn><Btn art="neben" t="falsch" disabled={!gesehen} onClick={() => urteil(false)}>Falsch</Btn></>}>
    <p class="gro">Sag deine Lösung erst laut. Dann halte, schau verdeckt nach und sei ehrlich.</p>
    <Geheim key={s.wer} name={g.name(s.wer)} art="lupe" onGesehen={() => setGesehen(true)}>{() => <><span class="etikett">Lösung zeigen</span><Fit max={130}>{b.name}</Fit><p class="gro">Zählt auch: {b.auch}</p></>}</Geheim>
  </Screen>;
  return <Screen titel={`Bild ${g.runde}`} klasse="g-lupe-raten" mitte fuss={<>
    <Btn t="buzzer" klasse="g-lupe-buzzer" onClick={() => { u.stop(); g.sfx('buzzer'); g.buzz(80); g.set({ phase: 'wer', stufe: k }); }}>Ich weiß es!</Btn>
    {u.aus && <Btn art="neben" t="aufloesen" onClick={auf}>Auflösen</Btn>}
  </>}>
    <Fenster b={b} ort={s.ort} k={k} n={n} />
    <div class="g-lupe-stand">
      <div class="g-lupe-wert"><b class="ziff" data-t="wert">{punkte}</b><span>{punkte === 1 ? 'Punkt' : 'Punkte'}</span></div>
      <div class="g-lupe-stufen" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} class={i <= k ? 'an' : ''} />)}</div>
      <UhrAnzeige u={u} klein />
    </div>
    {s.gesperrt.length > 0 && <p class="g-lupe-gesperrt">{offen.length > 4 ? `Gesperrt: ${s.gesperrt.map(g.name).join(', ')}` : `Noch dabei: ${offen.map(p => p.name).join(', ')}`}</p>}
  </Screen>;
}

function Loesung({ g }: { g: G<S, Bild> }) {
  const s = g.state, b = bilder.get(s.bild)!, [x, y] = s.ort;
  useEffect(() => { const t = setTimeout(() => g.sfx('tusch'), 900); return () => clearTimeout(t); }, []);
  return <Screen ton="farbe" klasse="g-lupe-ende" titel="Das war" fuss={<WeiterKnopf g={g} text="Nächstes Bild" />}>
    <div class="g-lupe-frei">
      <div class="g-lupe-fenster"><svg viewBox="0 0 400 400" role="img" aria-label={b.name}>
        <g dangerouslySetInnerHTML={{ __html: b.svg }} />
        <g class="g-lupe-glas" style={{ transformOrigin: `${x}px ${y}px` }}>
          <circle cx={x} cy={y} r="646" fill="none" stroke="#17110f" stroke-width="1200" />
          <path d={`M${x + 33} ${y + 33}l60 60`} stroke="#17110f" stroke-width="24" stroke-linecap="round" />
          <circle cx={x} cy={y} r="46" fill="none" stroke="#ffd21f" stroke-width="10" />
        </g>
      </svg></div>
      <div class="g-lupe-titel"><Fit max={96}>{b.name}</Fit><p>Zählt auch: {b.auch}</p>
        <p class="gro g-lupe-wer">{s.sieger ? <>{g.name(s.sieger)} hat es erkannt. <b class="ziff">+{s.gewinn}</b></> : 'Niemand hat es erkannt. Kein Punkt.'}</p></div>
    </div>
    <Rundenpunkte g={g} />
    {s.sieger && <Schnipsel n={24} />}
  </Screen>;
}

const spiel: GameModule<S, Bild> = {
  settings: [
    { key: 'stufen', label: 'Zoomstufen', hilfe: 'In so vielen Schritten zoomt das Bild heraus', typ: 'zahl', std: 6, min: 4, max: 8 },
    timer(5, 2, 20, 1, 'timer', 'Zeit je Stufe'), runden(8), ziel(), schwierigkeit(),
  ],
  regeln: ['Ihr seht ein Bild viel zu nah. Mit der Zeit zoomt es Stufe für Stufe heraus.', 'Wer es erkennt, haut auf den Knopf, tippt seinen Namen an und sagt die Lösung laut.', 'Dann schaut nur diese Person verdeckt nach und meldet Richtig oder Falsch.', 'Je näher, desto mehr Punkte: 5 am Anfang, 1 am Ende.', 'Wer falsch liegt, ist für dieses Bild gesperrt.'],
  pakete,
  start(g) {
    const [k] = g.draw(1);
    return { phase: 'raten', bild: k.v.id, ort: g.pick(k.v.wo), gesperrt: [], wer: '', sieger: '', gewinn: 0, stufe: 0 };
  },
  View({ g }) { return g.state.phase === 'loesung' ? <Loesung g={g} /> : <Raten g={g} />; },
};
export default spiel;
