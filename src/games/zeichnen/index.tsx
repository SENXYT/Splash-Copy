import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { G, GameModule, Karte } from '../../core/types';
import { runden, timer, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Btn, cx, Fit, Namen, Reihum, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf } from '../../ui/kit';
import { pakete, type Begriff } from './inhalt';
import { Blatt, zeichne, type Strich } from './flaeche';
import './stil.css';

interface S {
  phase: 'wahl' | 'malen' | 'wer' | 'aufloesung'; reihe: string[]; zeichner: string;
  karten: Begriff[]; wort: string; d: number; errater: string | null;
}
export const FARBEN = ['#17110f', '#ff4b2b', '#ff8a1f', '#ffd21f', '#1f6b4f', '#2b59c3'];
const FARBNAMEN = ['Tusche', 'Rot', 'Orange', 'Gelb', 'Grün', 'Blau'];
export const DICKEN = [8, 20, 44];
/** Höchstens so viele Zahlen im Speicher, sonst ist das Blatt voll */
const VOLL = 40000;

function Wahl({ g }: { g: G<S, Begriff> }) {
  const s = g.state;
  return <Reihum<number> g={g} k="wahl" players={g.players.filter(p => p.id === s.zeichner)} art="zeichnen" titel="Du zeichnest" hinweis="Nur du darfst die Begriffe sehen."
    onFertig={w => { const k = s.karten[w[s.zeichner]] ?? s.karten[0]; g.set({ phase: 'malen', wort: k.w, d: k.d }); }}
    fragen={(_, fertig) => <Screen klasse="g-zeichnen" titel="Such dir einen Begriff aus" ton="farbe">
      <div class="g-zeichnen-karten">{s.karten.map((k, i) => <button type="button" key={k.w} data-t={'begriff-' + i} onClick={() => { g.sfx('klick'); fertig(i); }}>
        <span class="h">{k.w}</span><small>{k.d === 1 ? '1 Punkt' : `${k.d} Punkte`}</small></button>)}</div>
      <p class="gro">Danach zeichnest du, alle raten laut.</p></Screen>} />;
}

/** Begriff nochmal ansehen: nur solange gehalten wird im DOM */
function Spicken({ wort }: { wort: string }) {
  const [auf, setAuf] = useState(false);
  useLayoutEffect(() => {
    if (!auf) return; const zu = () => setAuf(false);
    addEventListener('pointerup', zu); addEventListener('pointercancel', zu); addEventListener('blur', zu); document.addEventListener('visibilitychange', zu);
    return () => { removeEventListener('pointerup', zu); removeEventListener('pointercancel', zu); removeEventListener('blur', zu); document.removeEventListener('visibilitychange', zu); };
  }, [auf]);
  return <>
    <button type="button" class="g-zeichnen-spick" data-t="spicken" onPointerDown={e => { e.preventDefault(); setAuf(true); }} onContextMenu={e => e.preventDefault()}
      onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') setAuf(true); }} onKeyUp={() => setAuf(false)} onBlur={() => setAuf(false)}>Begriff? Halten</button>
    {auf && <div class="g-zeichnen-geheim" data-t="spick-wort" data-frei><span class="nur">Abschirmen!</span><Fit max={120}>{wort}</Fit></div>}
  </>;
}

function Malen({ g }: { g: G<S, Begriff> }) {
  const s = g.state, u = useUhr(g, 'malen', g.settings.timer, { auto: true, onEnde: () => { g.sfx('zeitUm'); g.buzz(200); g.set({ phase: 'aufloesung', errater: null }); } });
  const [farbe, setFarbe] = useState(0), [dicke, setDicke] = useState(1), [radier, setRadier] = useState(false), [sicher, setSicher] = useState(false);
  const striche = g.ui<Strich[]>('striche', []), voll = striche.reduce((a, x) => a + x.length, 0) >= VOLL;
  useEffect(() => { if (!sicher) return; const t = setTimeout(() => setSicher(false), 2500); return () => clearTimeout(t); }, [sicher]);
  const leeren = () => { if (!sicher) return setSicher(true); setSicher(false); g.setUi('striche', []); };
  return <Screen klasse="g-zeichnen g-zeichnen-malen" titel={`${g.name(s.zeichner)} zeichnet`} fuss={<Btn t="erraten" onClick={() => g.set({ phase: 'wer' })}>Erraten!</Btn>}>
    <div class="g-zeichnen-oben"><UhrAnzeige u={u} klein /><Spicken wort={s.wort} /></div>
    <Blatt striche={striche} voll={voll} stift={[radier ? FARBEN.length : farbe, radier ? Math.min(2, dicke) : dicke]}
      onStrich={x => g.setUi('striche', [...g.ui<Strich[]>('striche', []), x])} />
    {voll && <p role="alert">Das Blatt ist voll. Mach etwas rückgängig.</p>}
    <div class="g-zeichnen-werkzeug">
      <div class="g-zeichnen-farben">{FARBEN.map((f, i) => <button type="button" key={f} data-t={'farbe-' + i} aria-label={FARBNAMEN[i]} aria-pressed={!radier && farbe === i} style={{ background: f }} onClick={() => { setFarbe(i); setRadier(false); }} />)}</div>
      <div class="g-zeichnen-zeug">
        {DICKEN.map((d, i) => <button type="button" key={d} data-t={'dicke-' + i} aria-label={['Dünn', 'Mittel', 'Dick'][i]} aria-pressed={dicke === i} onClick={() => setDicke(i)}><i style={{ width: 6 + i * 7 + 'px', height: 6 + i * 7 + 'px' }} /></button>)}
        <button type="button" data-t="radierer" aria-label="Radierer" aria-pressed={radier} onClick={() => setRadier(!radier)}><svg viewBox="0 0 32 32"><path fill="currentColor" d="m19 3 11 11-13 13H9l-7-7zM8 17l-2 3 5 4h4l1-1zM4 29h26v2H4z" /></svg></button>
        <button type="button" data-t="zurueck" aria-label="Rückgängig" disabled={!striche.length} onClick={() => g.setUi('striche', striche.slice(0, -1))}><svg viewBox="0 0 32 32"><path fill="currentColor" d="M13 4v6h6a10 10 0 0 1 0 20H9v-5h10a5 5 0 0 0 0-10h-6v6L2 12.5z" /></svg></button>
        <button type="button" class={cx('g-zeichnen-leeren', sicher && 'sicher')} data-t="leeren" disabled={!striche.length} onClick={leeren}>{sicher ? 'Sicher?' : 'Leeren'}</button>
      </div>
    </div>
  </Screen>;
}

function Wer({ g }: { g: G<S, Begriff> }) {
  const s = g.state;
  return <Screen ton="farbe" klasse="g-zeichnen" titel="Erraten!" fuss={<Btn art="neben" t="doch-nicht" onClick={() => g.set({ phase: 'malen' })}>Doch nicht, weiterzeichnen</Btn>}>
    <Fit max={110}>Wer war’s?</Fit>
    <Namen players={g.players.filter(p => p.id !== s.zeichner)} onPick={id => { if (g.state.phase !== 'wer') return; g.set({ errater: id, phase: 'aufloesung' }); g.punkt([id, s.zeichner], s.d); g.sfx('richtig'); }} />
  </Screen>;
}

/** Fertiges Bild als gerahmtes Plakat */
function Bild({ striche }: { striche: Strich[] }) {
  const r = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = r.current!; c.width = c.height = 800; zeichne(c.getContext('2d')!, striche, 800); }, []);
  return <canvas ref={r} class="g-zeichnen-bild" data-t="plakat" />;
}
function Aufloesung({ g }: { g: G<S, Begriff> }) {
  const s = g.state;
  useEffect(() => { const t = setTimeout(() => { g.sfx(s.errater ? 'tusch' : 'falsch'); }, 700); return () => clearTimeout(t); }, []);
  return <Screen ton="farbe" klasse="g-zeichnen g-zeichnen-aus" titel={s.errater ? `${g.name(s.errater)} hat es erraten` : 'Niemand hat es erraten'} fuss={<WeiterKnopf g={g} />}>
    <div class="g-zeichnen-rahmen">
      <Bild striche={g.ui<Strich[]>('striche', [])} />
      <div class="g-zeichnen-pinsel">
        <svg viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true"><path d="M6 24 40 10l60 6 70-10 66 8 52-4-8 14 16 6-14 10 12 12-26 4 8 12-62-4-60 8-70-6-62 8 6-14-22-6 14-12-14-8 18-8z" /></svg>
        <div data-t="wort"><Fit max={90}>{s.wort}</Fit></div>
      </div>
    </div>
    <p class="gro">Gezeichnet von {g.name(s.zeichner)}. {s.errater ? `Je ${s.d} ${s.d === 1 ? 'Punkt' : 'Punkte'} für euch beide.` : 'Zeit um, keine Punkte.'}</p>
    <Rundenpunkte g={g} />
  </Screen>;
}

const spiel: GameModule<S, Begriff> = {
  settings: [timer(90, 30, 240, 15), runden(6, 40), ziel()],
  regeln: ['Reihum zeichnet eine Person. Sie wählt geheim einen von drei Begriffen.', 'Alle raten laut, während gezeichnet wird. Buchstaben und Zahlen sind tabu.', 'Wer es errät und wer gezeichnet hat, bekommen je 1 bis 3 Punkte.', 'Läuft die Zeit ab, gibt es nichts.'],
  pakete,
  eigene: {
    felder: [{ key: 'w', label: 'Begriff' }, { key: 'd', label: 'Punkte (1 bis 3)', typ: 'zahl', optional: true }],
    bauen: f => f.w?.trim() ? { w: f.w.trim(), d: (Math.min(3, Math.max(1, Math.round(Number(f.d) || 2)))) as 1 | 2 | 3 } : null, zeigen: t => t.w,
  },
  start(g) {
    const ids = g.players.map(p => p.id), alt = g.state?.reihe;
    const reihe = alt ?? g.shuffle(ids);
    const karten: Karte<Begriff>[] = [];
    for (const d of [1, 2, 3]) { const [k] = g.draw(1, (t, p) => (t.d === d || p === 'eigene') && !karten.some(x => x.v.w === t.w)); if (k) karten.push(k); }
    while (karten.length < 3) { const [k] = g.draw(1, t => !karten.some(x => x.v.w === t.w)); if (!k) break; karten.push(k); }
    return { phase: 'wahl', reihe, zeichner: reihe[(g.runde - 1) % reihe.length], karten: karten.map(k => k.v), wort: '', d: 0, errater: null };
  },
  View({ g }) {
    const p = g.state.phase;
    if (p === 'wahl') return <Wahl g={g} />;
    if (p === 'malen') return <Malen g={g} />;
    if (p === 'wer') return <Wer g={g} />;
    return <Aufloesung g={g} />;
  },
};
export default spiel;
