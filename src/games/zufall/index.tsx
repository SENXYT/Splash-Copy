import { useEffect, useRef, useState } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { Art, Btn, cx, Eingabe, Fit, Screen } from '../../ui/kit';
import { segmentBei, ziehIndex, zielWinkel } from './winkel';
import './stil.css';

type Modus = 'menue' | 'finger' | 'rad' | 'pfeil' | 'reihe';
interface Rad { quelle: 'spieler' | 'eigene'; eigene: string[]; raus: string[]; rausnehmen: boolean; winkel: number; treffer: string | null }
interface S { modus: Modus; finger: { art: 'wahl' | 'teams'; wahl: number; teams: number }; rad: Rad; pfeil: number; reihe: string[]; mischung: number }
type P = { g: G<S> };

const FARBEN = ['#ff4b2b', '#ffd21f', '#9fd6c2', '#f29bb2', '#ff8a1f', '#2b59c3', '#f4e9d2', '#1f6b4f', '#b9c23a', '#7a3b1e'];
const RAD = ['#ff4b2b', '#f4e9d2', '#2b59c3', '#ffd21f', '#9fd6c2', '#f29bb2'];
const hell = (f: string) => !['#2b59c3', '#1f6b4f', '#7a3b1e'].includes(f);
const zurueck = (g: G<S>) => <Btn art="neben" t="zurueck" onClick={() => g.set({ modus: 'menue' })}>Zurück</Btn>;

function Menue({ g }: P) {
  const zu = (modus: Modus) => { g.sfx('klick'); g.set(modus === 'reihe' && !g.state.reihe.length ? { modus, reihe: g.shuffle(g.players.map(p => p.id)) } : { modus }); };
  const arten: [Modus, string, string, string][] = [
    ['finger', 'Finger drauf', 'Alle tippen gleichzeitig.', 'M35 92V30a8 8 0 0 1 16 0v30l22 6c8 2 10 8 9 16l-4 18H44L22 72c-4-7 4-13 9-7z'],
    ['rad', 'Glücksrad', 'Namen oder eigene Einträge.', 'M50 8a42 42 0 1 0 0 84 42 42 0 0 0 0-84zm4 10a33 33 0 0 1 28 28H54zm-8 0v28H18a33 33 0 0 1 28-28zM18 54h28v28a33 33 0 0 1-28-28zm36 28V54h28a33 33 0 0 1-28 28z'],
    ['pfeil', 'Pfeil', 'Gerät auf den Tisch.', 'M50 4 84 44H63v52H37V44H16z'],
    ['reihe', 'Reihenfolge', 'Wer kommt wann.', 'M8 12h18v18H8zM36 16h56v10H36zM8 41h18v18H8zM36 45h42v10H36zM8 70h18v18H8zM36 74h28v10H36z'],
  ];
  return <Screen titel="Zufallswahl" klasse="g-zufall" fuss={<Btn art="neben" t="fertig-spiel" onClick={() => g.ende()}>Fertig</Btn>}>
    <div class="g-zufall-menue">{arten.map(([m, name, text, d]) => <button type="button" key={m} data-t={'art-' + m} class={'g-zufall-' + m} onClick={() => zu(m)}>
      <span><b class="h">{name}</b><small>{text}</small></span><svg viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d={d} /></svg></button>)}</div>
  </Screen>;
}

/* ---------- Finger ---------- */
interface Punkt { x: number; y: number; f: string }
function Finger({ g }: P) {
  const cfg = g.state.finger, teams = cfg.art === 'teams', zahl = teams ? cfg.teams : cfg.wahl, noetig = teams ? zahl : zahl + 1;
  const punkte = useRef(new Map<number, Punkt>()), [, setTick] = useState(0), male = () => setTick(x => x + 1);
  const [spannung, setSpannung] = useState(false), [erg, setErg] = useState<Map<number, number> | null>(null), fertig = useRef(false), feld = useRef<HTMLDivElement>(null);
  const ids = [...punkte.current.keys()].join();
  useEffect(() => {
    if (fertig.current) return; setSpannung(false);
    const n = punkte.current.size; if (n < noetig) return;
    let t2: ReturnType<typeof setTimeout>;
    const t1 = setTimeout(() => {
      setSpannung(true); g.sfx('trommel');
      t2 = setTimeout(() => {
        const misch = g.shuffle([...punkte.current.keys()]);
        fertig.current = true; setSpannung(false);
        setErg(new Map(teams ? misch.map((id, i) => [id, i % zahl]) : misch.slice(0, zahl).map(id => [id, 0])));
        g.sfx('tusch'); g.buzz([80, 50, 160]);
      }, 1700);
    }, 2500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [ids, cfg.art, zahl]);
  const ort = (e: PointerEvent) => { const r = feld.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const runter = (e: PointerEvent) => {
    e.preventDefault(); if (fertig.current) return;
    try { feld.current!.setPointerCapture(e.pointerId); } catch { /* ohne Capture weiter */ }
    const belegt = new Set([...punkte.current.values()].map(p => p.f));
    punkte.current.set(e.pointerId, { ...ort(e), f: FARBEN.find(f => !belegt.has(f)) ?? FARBEN[punkte.current.size % FARBEN.length] });
    g.sfx('punkt'); g.buzz(20); male();
  };
  const zieh = (e: PointerEvent) => { const p = punkte.current.get(e.pointerId); if (p && !fertig.current) { Object.assign(p, ort(e)); male(); } };
  const hoch = (e: PointerEvent) => { if (!fertig.current && punkte.current.delete(e.pointerId)) male(); };
  const neu = () => { fertig.current = false; punkte.current.clear(); setErg(null); male(); };
  const stelle = (d: number) => g.set({ finger: { ...cfg, [teams ? 'teams' : 'wahl']: Math.max(teams ? 2 : 1, Math.min(teams ? 4 : 5, zahl + d)) } });
  const n = punkte.current.size;
  return <Screen titel="Finger drauf" klasse="g-zufall g-zufall-flach" fuss={<>{erg && <Btn t="neu" onClick={neu}>Nochmal</Btn>}{zurueck(g)}</>}>
    {!erg && <div class="g-zufall-wahl">
      <button type="button" data-t="f-wahl" aria-pressed={!teams} onClick={() => g.set({ finger: { ...cfg, art: 'wahl' } })}>Auserwählte</button>
      <button type="button" data-t="f-teams" aria-pressed={teams} onClick={() => g.set({ finger: { ...cfg, art: 'teams' } })}>Teams</button>
      <span class="g-zufall-stufe"><button type="button" data-t="f-minus" aria-label="weniger" onClick={() => stelle(-1)}>−</button><b class="ziff" data-t="f-zahl">{zahl}</b><button type="button" data-t="f-plus" aria-label="mehr" onClick={() => stelle(1)}>+</button></span>
    </div>}
    <div ref={feld} class={cx('g-zufall-feld', spannung && 'spannung', erg && 'da', erg && !teams && zahl === 1 && 'eins')} data-t="feld" data-frei
      onPointerDown={runter} onPointerMove={zieh} onPointerUp={hoch} onPointerCancel={hoch} onContextMenu={e => e.preventDefault()}>
      {!erg && n === 0 && <div class="g-zufall-hinweis"><b class="h">Alle einen Finger drauf</b><p>Viele Handys erkennen nur 5 oder 10 Finger gleichzeitig.{g.players.length > 5 ? ' Für große Runden ist das Glücksrad besser.' : ''}</p></div>}
      {!erg && n > 0 && <p class="g-zufall-status">{n < noetig ? `Noch ${noetig - n} dazu` : spannung ? 'Gleich …' : 'Stillhalten'}</p>}
      {[...punkte.current].map(([id, p]) => {
        const t = erg?.get(id), raus = erg && t == null;
        return <span key={id} data-t="kreis" data-wahl={erg ? (raus ? 'nein' : 'ja') : ''} data-team={teams && erg ? t : ''} class={cx('g-zufall-kreis', raus && 'raus')}
          style={{ left: p.x + 'px', top: p.y + 'px', '--f': teams && erg ? FARBEN[t!] : p.f } as any}><i />{teams && erg && <b class="ziff">{t! + 1}</b>}</span>;
      })}
      {erg && <div class="g-zufall-ruf" data-t="ergebnis" style={{ color: !teams && zahl === 1 ? (hell(punkte.current.get([...erg.keys()][0])!.f) ? '#17110f' : '#f4e9d2') : undefined }}>
        <Fit max={120}>{teams ? `${zahl} Teams` : zahl === 1 ? 'Du bist es' : 'Ihr seid es'}</Fit></div>}
    </div>
  </Screen>;
}

/* ---------- Glücksrad ---------- */
const bogen = (i: number, n: number) => { const p = (k: number) => { const w = (k / n * 360 - 90) * Math.PI / 180; return `${100 + 98 * Math.cos(w)} ${100 + 98 * Math.sin(w)}`; }; return `M100 100L${p(i)}A98 98 0 ${n < 2 ? 1 : 0} 1 ${p(i + 1)}Z`; };
const farbe = (i: number, n: number) => i === n - 1 && i % RAD.length === 0 ? RAD[3] : RAD[i % RAD.length];
function Scheibe({ liste, winkel }: { liste: string[]; winkel: number }) {
  const n = liste.length, fs = n > 14 ? 8.5 : n > 8 ? 10 : 12;
  return <svg viewBox="0 0 200 200" class="g-zufall-scheibe" style={{ transform: `rotate(${winkel}deg)` }} data-t="scheibe">
    {n === 0 && <circle cx="100" cy="100" r="98" fill="#3a2c26" />}
    {n === 1 && <circle cx="100" cy="100" r="98" fill={RAD[0]} />}
    {n > 1 && liste.map((_, i) => <path key={i} d={bogen(i, n)} fill={farbe(i, n)} stroke="#17110f" stroke-width="1.2" />)}
    {liste.map((name, i) => { const w = (i + .5) / n * 360 - 90; return <text key={name} transform={`rotate(${w} 100 100)`} x="192" y="100" text-anchor="end" dominant-baseline="central" font-size={fs} fill={n > 1 && !hell(farbe(i, n)) ? '#f4e9d2' : '#17110f'}>{name.length > 14 ? name.slice(0, 13) + '…' : name}</text>; })}
    <circle cx="100" cy="100" r="14" fill="#17110f" /><circle cx="100" cy="100" r="6" fill="#f4e9d2" />
  </svg>;
}
function Gluecksrad({ g }: P) {
  const r = g.state.rad, [dreht, setDreht] = useState(false), [voll, setVoll] = useState(false), reihe = useRef<HTMLDivElement>(null);
  const alle = r.quelle === 'spieler' ? g.players.map(p => p.name) : r.eigene, liste = alle.filter(x => !r.raus.includes(x));
  const uebrig = liste.filter(x => !(r.rausnehmen && x === r.treffer));
  const setze = (p: Partial<Rad>) => g.set(s => ({ rad: { ...s.rad, ...p } }));
  useEffect(() => {
    if (!dreht) return; const t = setTimeout(() => { reihe.current?.closest('.leib')?.scrollTo(0, 0); setDreht(false); setVoll(true); g.sfx('tusch'); g.buzz([60, 40, 120]); }, 3600);
    return () => clearTimeout(t);
  }, [dreht]);
  const drehen = () => {
    const i = ziehIndex(uebrig.length), winkel = zielWinkel(r.winkel, i, uebrig.length, 5, (Math.random() - .5) * .8);
    setze({ raus: r.rausnehmen && r.treffer && liste.includes(r.treffer) ? [...r.raus, r.treffer] : r.raus, winkel, treffer: uebrig[i] });
    setVoll(false); setDreht(true); g.sfx('trommel');
  };
  const rein = () => { setze({ raus: [], treffer: null }); setVoll(false); };
  const leer = alle.length > 0 && uebrig.length === 0;
  const zeigen = !dreht && r.treffer && liste.includes(r.treffer) ? r.treffer : null;
  const fTreffer = zeigen ? (liste.length > 1 ? farbe(segmentBei(r.winkel, liste.length), liste.length) : RAD[0]) : RAD[0];
  return <Screen titel="Glücksrad" klasse="g-zufall" fuss={<>
    {leer ? <Btn t="rein" onClick={rein}>Alle wieder rein</Btn> : <Btn t="drehen" disabled={dreht || uebrig.length === 0} onClick={drehen}>{r.treffer ? 'Nochmal drehen' : 'Drehen'}</Btn>}
    {zurueck(g)}</>}>
    <div class="g-zufall-wahl">
      <button type="button" data-t="q-spieler" disabled={dreht} aria-pressed={r.quelle === 'spieler'} onClick={() => setze({ quelle: 'spieler', raus: [], treffer: null })}>Mitspieler</button>
      <button type="button" data-t="q-eigene" disabled={dreht} aria-pressed={r.quelle === 'eigene'} onClick={() => setze({ quelle: 'eigene', raus: [], treffer: null })}>Eigene</button>
      <button type="button" data-t="rausnehmen" disabled={dreht} role="switch" aria-checked={r.rausnehmen} aria-pressed={r.rausnehmen} onClick={() => setze(r.rausnehmen ? { rausnehmen: false, raus: [], treffer: null } : { rausnehmen: true })}>Gezogene rausnehmen: {r.rausnehmen ? 'an' : 'aus'}</button>
    </div>
    <div class="g-zufall-radreihe" ref={reihe}>
      <div class="g-zufall-rad" data-frei><Scheibe liste={liste} winkel={r.winkel} /><svg class="g-zufall-zeiger" viewBox="0 0 40 50" aria-hidden="true"><path fill="#f4e9d2" stroke="#17110f" stroke-width="4" d="M3 3h34L20 47z" /></svg></div>
      <div class="g-zufall-neben">
        {zeigen && <div class="g-zufall-treffer"><span class="nur">Das Rad sagt</span><span data-t="treffer"><Fit max={80}>{zeigen}</Fit></span></div>}
        {r.rausnehmen && r.raus.length > 0 && !leer && <button type="button" class="btn still" data-t="rein" disabled={dreht} onClick={rein}>Alle wieder rein ({r.raus.length} draußen)</button>}
        {r.quelle === 'eigene' && !dreht && <>
          {r.eigene.length < 2 && <p>Schreib mindestens zwei Einträge auf.</p>}
          {r.eigene.length < 24 && <Eingabe max={20} platz="Neuer Eintrag" okText="Aufs Rad" onOk={t => { if (!r.eigene.some(x => x.toLowerCase() === t.toLowerCase())) setze({ eigene: [...r.eigene, t] }); }} />}
          <div class="g-zufall-eintraege">{r.eigene.map(x => <button type="button" key={x} data-t="eintrag" aria-label={x + ' entfernen'} onClick={() => setze({ eigene: r.eigene.filter(y => y !== x), raus: r.raus.filter(y => y !== x), treffer: null })}>{x}<i /></button>)}</div>
        </>}
      </div>
    </div>
    {voll && zeigen && <button type="button" class="g-zufall-voll" data-t="voll" style={{ '--f': fTreffer, color: hell(fTreffer) ? '#17110f' : '#f4e9d2' } as any} onClick={() => setVoll(false)}>
      <span class="g-zufall-flut" /><span class="g-zufall-name"><span class="nur">Das Rad sagt</span><Fit max={190}>{zeigen}</Fit><small>Antippen für das Rad</small></span></button>}
  </Screen>;
}

/* ---------- Pfeil ---------- */
function Pfeil({ g }: P) {
  const [dreht, setDreht] = useState(false), w = g.state.pfeil;
  useEffect(() => { if (!dreht) return; const t = setTimeout(() => { setDreht(false); g.sfx('tusch'); g.buzz([60, 40, 120]); }, 3600); return () => clearTimeout(t); }, [dreht]);
  const drehen = () => { if (dreht) return; g.set({ pfeil: w + 1800 + Math.random() * 360 }); setDreht(true); g.sfx('trommel'); };
  return <Screen ton="farbe" titel="Pfeil" klasse="g-zufall" fuss={<><Btn t="drehen" disabled={dreht} onClick={drehen}>Drehen</Btn>{zurueck(g)}</>}>
    <p class="g-zufall-mitte">{dreht ? 'Wen trifft es?' : w ? 'Du da!' : 'Legt das Gerät flach in die Mitte.'}</p>
    <button type="button" class={cx('g-zufall-tisch', !dreht && w > 0 && 'da')} data-t="tisch" data-frei aria-label="Pfeil drehen" onClick={drehen}>
      <svg viewBox="-100 -100 200 200" data-t="pfeil" style={{ transform: `rotate(${w}deg)` }}><circle r="92" fill="none" stroke="#17110f" stroke-width="3" stroke-dasharray="3 11" /><path fill="#ff4b2b" stroke="#17110f" stroke-width="5" d="M0-92 46-30H18v66l20 30v18L0 66l-38 18V66l20-30v-66h-28z" /><circle r="9" fill="#f4e9d2" stroke="#17110f" stroke-width="5" /></svg>
    </button>
  </Screen>;
}

/* ---------- Reihenfolge ---------- */
function Reihe({ g }: P) {
  const l = g.state.reihe;
  return <Screen titel="Reihenfolge" klasse="g-zufall" fuss={<><Btn t="mischen" onClick={() => { g.sfx('aufdecken'); g.set(s => ({ reihe: g.shuffle(s.reihe), mischung: s.mischung + 1 })); }}>Neu mischen</Btn>{zurueck(g)}</>}>
    <ol class={cx('g-zufall-liste', l.length > 10 && 'zwei')} key={g.state.mischung} style={{ '--z': Math.ceil(l.length / 2) } as any}>
      {l.map((id, i) => <li key={id} data-t="platz" style={{ animationDelay: i * 45 + 'ms' }}><b class="ziff">{i + 1}</b><span class="h">{g.name(id)}</span></li>)}
    </ol>
    {l.length <= 8 && <Art id="zufall" klasse="g-zufall-bild" />}
  </Screen>;
}

const spiel: GameModule<S> = {
  settings: [],
  punkte: false,
  regeln: ['Vier Arten, das Los entscheiden zu lassen. Punkte gibt es keine.', 'Finger drauf: Alle halten still, dann bleibt jemand übrig oder ihr werdet in Teams geteilt.', 'Glücksrad und Pfeil: drehen und hinnehmen.', 'Reihenfolge: alle Namen einmal gut gemischt.'],
  start: () => ({ modus: 'menue', finger: { art: 'wahl', wahl: 1, teams: 2 }, rad: { quelle: 'spieler', eigene: [], raus: [], rausnehmen: false, winkel: 0, treffer: null }, pfeil: 0, reihe: [], mischung: 0 }),
  View({ g }) {
    const m = g.state.modus;
    if (m === 'finger') return <Finger g={g} />;
    if (m === 'rad') return <Gluecksrad g={g} />;
    if (m === 'pfeil') return <Pfeil g={g} />;
    if (m === 'reihe') return <Reihe g={g} />;
    return <Menue g={g} />;
  },
};
export default spiel;
