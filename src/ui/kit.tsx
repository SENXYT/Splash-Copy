import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { G, Player } from '../core/types';
import { rangliste, S, useHalt, type Uhr } from '../core/sitzung';
import { sfx, vibrieren } from '../core/ton';
import { metaVon } from '../games/meta';
import { ART } from './art';

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ');

/* ---------- Grundbausteine ---------- */
/* Doppeltipp-Schutz: Nach einem Schirmwechsel liegt oft ein anderer Knopf unter dem Finger. Ein ANDERER Knopf zählt deshalb erst nach kurzer Zeit. */
const flott = () => { try { return !!localStorage.getItem('splashh-flott'); } catch { return false; } }; // nur für Roboter-Tests
let letzter = { text: '', am: 0 }, bedient = 0;
if (typeof document !== 'undefined') for (const n of ['click', 'input', 'keydown']) document.addEventListener(n, () => { bedient = Date.now(); }, true);
export function doppelt(e: { currentTarget: any }) {
  const text = (e.currentTarget as HTMLElement)?.textContent ?? '', jetzt = Date.now(), zu = !flott() && text !== letzter.text && jetzt - letzter.am < 380;
  if (!zu) letzter = { text, am: jetzt }; return zu;
}
/**
 * Wechselt der Schirm von selbst (Zeit um), tippt oft gerade jemand auf den alten Knopf. Der neue zählt deshalb erst nach kurzer Zeit.
 * ruhe: längere Wartezeit in ms, wenn vorher im Takt getippt wird.
 */
export function Btn({ children, onClick, art = 'haupt', disabled, t, label, klasse, ruhe }: { ruhe?: number; children: ComponentChildren; onClick: () => void; art?: 'haupt' | 'neben' | 'still'; disabled?: boolean; t?: string; label?: string; klasse?: string }) {
  const k = `${t}|${typeof children === 'string' ? children : ''}`, da = useRef({ k: '', bis: 0 });
  if (da.current.k !== k) { const jetzt = Date.now(); da.current = { k, bis: ruhe ? jetzt + ruhe : jetzt - bedient < 60 ? 0 : jetzt + 600 }; }
  return <button type="button" class={cx('btn', art, klasse)} disabled={disabled} data-t={t} aria-label={label} onClick={e => { if ((Date.now() < da.current.bis && !flott()) || doppelt(e)) return; sfx('klick'); onClick(); }}>{children}</button>;
}
/**
 * Plakatzeile: füllt die Breite immer ganz aus, indem Schriftgröße UND Schriftbreite angepasst werden.
 * Für Namen, Wörter, kurze Titel. max = größte Schrift in px.
 */
export function Fit({ children, max = 150, min = 26, klasse, stil }: { children: string; max?: number; min?: number; klasse?: string; stil?: Record<string, string | number> }) {
  const r = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const e = r.current, w = e?.parentElement; if (!e || !w) return;
    const f = () => {
      const b = w.clientWidth - parseFloat(getComputedStyle(w).paddingLeft) - parseFloat(getComputedStyle(w).paddingRight); if (b <= 0) return;
      const mx = Math.min(max, innerHeight * (innerHeight < 541 && innerWidth > innerHeight ? .25 : .34)); const mess = (st: number, fs: number) => { e.style.fontStretch = st + '%'; e.style.fontSize = fs + 'px'; return e.scrollWidth; };
      e.style.whiteSpace = 'nowrap'; const n = mess(50, 100);
      const fs = Math.min(mx, Math.floor(100 * b / n * .985));
      if (fs < min) { mess(50, min); e.style.whiteSpace = 'normal'; return; }
      let st = 50; for (const x of [62, 75, 90, 105, 120, 135, 150]) { if (mess(x, fs) <= b * .99) st = x; else break; } mess(st, fs);
    };
    f(); const o = new ResizeObserver(f); o.observe(w); void document.fonts?.ready.then(f); return () => o.disconnect();
  }, [children, max, min]);
  return <span class="fitw"><span ref={r} class={cx('h fit', klasse)} style={stil}>{children}</span></span>;
}
/** Ganze Sätze und Fragen: Größe richtet sich nach der Länge */
export function Frage({ children, klasse }: { children: string; klasse?: string }) {
  const n = children.length; return <p class={cx('frage', n < 45 ? 'f1' : n < 90 ? 'f2' : n < 160 ? 'f3' : 'f4', klasse)}>{children}</p>;
}
export function Art({ id, klasse }: { id: string; klasse?: string }) {
  const m = metaVon(id);
  return <svg class={cx('art', klasse)} viewBox="0 0 200 200" aria-hidden="true" style={{ '--a': m?.a, '--b': m?.b } as any} dangerouslySetInnerHTML={{ __html: ART[id] ?? '' }} />;
}
/**
 * Bildschirm eines Spiels: Kopfzeile, Inhalt (scrollt bei Bedarf), Fußleiste mit Knöpfen (bleibt immer sichtbar).
 * ton: 'dunkel' | 'farbe' (Spielfarbe mit Raster) | 'papier'
 */
export function Screen({ titel, children, fuss, ton = 'dunkel', klasse, mitte }: { titel?: ComponentChildren; children: ComponentChildren; fuss?: ComponentChildren; ton?: 'dunkel' | 'farbe' | 'papier'; klasse?: string; mitte?: boolean }) {
  return <div class={cx('screen', 'ton-' + ton, klasse)}>
    <div class="kopf"><span>{titel}</span></div>
    <main class={cx('leib', mitte && 'mitte')}>{children}</main>
    {fuss && <div class="fuss">{fuss}</div>}
  </div>;
}

/* ---------- Geheimes ---------- */
/**
 * Halten zum Aufdecken: Plakat nach oben abreißen. Der Inhalt steht nur im DOM, solange gehalten wird.
 * onGesehen feuert nach dem ersten Loslassen.
 */
export function Geheim({ name, art, children, onGesehen }: { name: string; art?: string; children: () => ComponentChildren; onGesehen?: () => void }) {
  const [auf, setAuf] = useState(false); const war = useRef(false), auflage = useRef(0);
  const an = (e: Event) => { e.preventDefault(); if (auf) return; setAuf(true); auflage.current = Date.now(); sfx('aufdecken'); vibrieren(20); };
  const ab = () => { if (!auf) return; setAuf(false); if (!war.current && Date.now() - auflage.current > 90) { war.current = true; onGesehen?.(); } };
  useLayoutEffect(() => { // vor dem Zeichnen, sonst geht das Loslassen bei kurzem Tippen verloren und die Karte bliebe offen
    if (!auf) return; const v = () => document.hidden && ab();
    addEventListener('pointerup', ab); addEventListener('pointercancel', ab); addEventListener('blur', ab); document.addEventListener('visibilitychange', v);
    return () => { removeEventListener('pointerup', ab); removeEventListener('pointercancel', ab); removeEventListener('blur', ab); document.removeEventListener('visibilitychange', v); };
  });
  return <button type="button" class={cx('wand', auf && 'auf')} data-t="geheim" aria-label={`Karte für ${name}: zum Aufdecken halten`} onPointerDown={an} onContextMenu={e => e.preventDefault()}
    onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) an(e); }} onKeyUp={ab} onBlur={ab}>
    <span class="unter" data-t="inhalt">{auf ? children() : null}</span>
    <span class="blatt"><span class="nur">Nur für</span><Fit max={170}>{name}</Fit>{art && <Art id={art} />}<span class="zug">Halten und abreißen</span></span>
  </button>;
}
/**
 * Gerät reihum geben. Genau EINE der beiden Arten angeben:
 *  zeigen: jeder sieht nur seine Karte (halten). Nach dem Loslassen "Weitergeben".
 *  fragen: jeder gibt nach "Ich bin's" etwas geheim ein und ruft fertig(wert) auf.
 * Fortschritt und Werte überstehen das Schließen (Schlüssel k). Beim Fortsetzen ist nie etwas offen.
 */
export function Reihum<V = any>({ g, k, players, zeigen, fragen, onFertig, art, titel, hinweis }: {
  g: G; k: string; players?: Player[]; art: string; titel?: string; hinweis?: string;
  zeigen?: (p: Player) => ComponentChildren; fragen?: (p: Player, fertig: (v: V) => void) => ComponentChildren; onFertig: (werte: Record<string, V>) => void;
}) {
  const l = players ?? g.players, i = Math.min(g.ui(k, 0), l.length - 1), p = l[i]; const [ok, setOk] = useState(false);
  const halt = useHalt(); useEffect(() => setOk(false), [i, k]);
  useLayoutEffect(() => { if (halt && fragen) setOk(false); }, [halt]); // nach Pause oder App-Wechsel erst wieder "Ich bin's"
  const kopf = <>{titel ? titel + ' · ' : ''}{i + 1} von {l.length}</>;
  const next = (v?: V) => {
    setOk(false); let w = g.ui<Record<string, V>>(k + ':w', {}); if (v !== undefined) { w = { ...w, [p.id]: v }; g.setUi(k + ':w', w); }
    if (i < l.length - 1) g.setUi(k, i + 1); else onFertig(w);
  };
  if (zeigen) return <Screen titel={kopf} fuss={<Btn t="weiter" disabled={!ok} onClick={() => next()}>{i < l.length - 1 ? 'Weitergeben' : 'Los geht’s'}</Btn>} klasse="s-geheim">
    <Geheim key={k + i} name={p.name} art={art} onGesehen={() => setOk(true)}>{() => zeigen(p)}</Geheim></Screen>;
  if (!ok) return <Screen titel={kopf} ton="farbe" fuss={<Btn t="ichbins" onClick={() => setOk(true)}>Ich bin’s</Btn>}>
    <div class="gib"><span class="nur">Gib das Gerät an</span><Fit max={190}>{p.name}</Fit><p>{hinweis ?? 'Alle anderen schauen weg.'}</p><Art id={art} /></div></Screen>;
  return <div class="offen" key={k + i} data-t="offen">{fragen!(p, next)}</div>;
}

/* ---------- Auswahl und Eingabe ---------- */
/** Namen als Plakatzeilen, tippt sich mit 3 wie mit 20 Leuten. gewaehlt = hervorgehoben */
export function Namen({ players, onPick, gewaehlt = [], aus = [], zusatz }: { players: Player[]; onPick: (id: string) => void; gewaehlt?: string[]; aus?: string[]; zusatz?: (id: string) => ComponentChildren }) {
  return <div class={cx('namen', players.length > 8 && 'viele')}>{players.map((p, i) => <button type="button" key={p.id} data-t="name" data-id={p.id} aria-pressed={gewaehlt.includes(p.id)} disabled={aus.includes(p.id)} style={{ '--w': [80, 68, 110, 75, 95, 70][i % 6] + '%' } as any} onClick={() => { sfx('klick'); onPick(p.id); }}><span class="h">{p.name}</span>{zusatz && <small>{zusatz(p.id)}</small>}</button>)}</div>;
}
/** Zahl eingeben mit eigenem Tastenfeld (keine Systemtastatur) */
export function Zahlenfeld({ onOk, einheit, max = 12, okText = 'Fertig' }: { onOk: (n: number) => void; einheit?: string; max?: number; okText?: string }) {
  const [v, setV] = useState(''); const z = v === '' ? null : Number(v.replace(',', '.'));
  const tip = (c: string) => { sfx('klick'); setV(x => c === '<' ? x.slice(0, -1) : c === ',' ? (x.includes(',') || !x ? x : x + ',') : x.length >= max ? x : (x === '0' ? '' : x) + c); };
  return <div class="zahlenfeld"><output class="ziff" data-t="zahl">{v ? v.replace(/^\d+/, d => Number(d).toLocaleString('de-DE')) : '–'}{einheit && <small> {einheit}</small>}</output>
    <div class="tasten">{['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '<'].map(c => <button type="button" key={c} data-t={'taste-' + c} aria-label={c === '<' ? 'Löschen' : c === ',' ? 'Komma' : c} onClick={() => tip(c)}>{c === '<' ? <svg viewBox="0 0 24 24" width="26"><path fill="currentColor" d="M8 4h14v16H8L1 12zm3 4 3 4-3 4h3l1.5-2 1.5 2h3l-3-4 3-4h-3l-1.5 2L14 8z" /></svg> : c}</button>)}</div>
    <Btn t="zahl-ok" disabled={z == null || !Number.isFinite(z)} onClick={() => onOk(z!)}>{okText}</Btn></div>;
}
/** Text geheim oder offen eingeben */
export function Eingabe({ onOk, platz = 'Hier tippen', max = 90, okText = 'Fertig', mehrzeilig }: { onOk: (s: string) => void; platz?: string; max?: number; okText?: string; mehrzeilig?: boolean }) {
  const [v, setV] = useState(''); const s = v.trim().replace(/\s+/g, ' ');
  const f = { value: v, maxLength: max, placeholder: platz, 'aria-label': platz, 'data-t': 'text', autoComplete: 'off', onInput: (e: any) => setV(e.currentTarget.value) } as any;
  return <form class="eingabe" onSubmit={e => { e.preventDefault(); if (s) { onOk(s); setV(''); } }}>{mehrzeilig ? <textarea rows={3} {...f} /> : <input type="text" {...f} />}<button class="btn haupt" data-t="text-ok" disabled={!s}>{okText}</button></form>;
}

/* ---------- Uhr und Punkte ---------- */
export function UhrAnzeige({ u, klein }: { u: Uhr; klein?: boolean }) {
  const s = Math.ceil(u.left), t = s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s);
  return <div class={cx('uhr ziff', klein && 'klein', s <= 5 && u.run && 'eng')} role="timer" data-t="uhr"><span>{t}</span><i style={{ transform: `scaleX(${Math.max(0, Math.min(1, u.left / u.total))})` }} /></div>;
}
/** Endstand der Runde plus Knopf zur nächsten Runde. In jedem Spiel ganz am Ende der Runde zeigen (als `fuss`+Inhalt oder direkt). */
export function Rundenpunkte({ g }: { g: G }) {
  const l = rangliste(S ?? { players: g.players, scores: g.scores });
  return <div class={cx('punkte', l.length > 8 && 'viele')} data-t="punkte">{l.map(x => { const d = g.rundenPunkte[x.id] ?? 0; return <div key={x.id}><span class="pl ziff">{x.platz}</span><span class="nm">{x.name}</span><em class="ziff">{d ? (d > 0 ? '+' : '') + d : ''}</em><b class="ziff">{x.p}</b></div>; })}</div>;
}
export function WeiterKnopf({ g, text, ruhe }: { g: G; text?: string; ruhe?: number }) { return <Btn t="naechste" ruhe={ruhe} onClick={() => g.weiter()}>{g.istLetzte() ? 'Endstand' : text ?? 'Nächste Runde'}</Btn>; }

/* ---------- Auflösungen ---------- */
export function Stempel({ children, verz = 0 }: { children: string; verz?: number }) {
  useEffect(() => { const t = setTimeout(() => { sfx('boom'); vibrieren(60); }, verz * 1000 + 250); return () => clearTimeout(t); }, []);
  return <span class="h stempel" style={{ animationDelay: verz + 's' }}>{children}</span>;
}
/** Scheinwerfer sucht über die Namen und bleibt auf den gesuchten stehen. Danach onFertig. */
export function Scheinwerfer({ players, ziel, onFertig, dauer = 2.6 }: { players: Player[]; ziel: string[]; onFertig?: () => void; dauer?: number }) {
  const [da, setDa] = useState(false), [i, setI] = useState(0);
  useEffect(() => {
    sfx('trommel'); let n = 0; const iv = setInterval(() => { n++; setI(Math.floor(Math.random() * players.length)); }, 170);
    const t = setTimeout(() => { clearInterval(iv); setDa(true); sfx('tusch'); vibrieren([60, 40, 120]); onFertig?.(); }, dauer * 1000);
    return () => { clearInterval(iv); clearTimeout(t); };
  }, []);
  return <div class={cx('buehne', da && 'da', players.length > 8 && 'viele')} data-t="buehne" data-da={da ? 1 : 0}><div class="kegel" />{players.map((p, x) => <span key={p.id} class={cx('h', (da ? ziel.includes(p.id) : x === i) && 'an')}>{p.name}</span>)}</div>;
}
/** Eckige Arcade-Schnipsel, einmaliger Ausbruch */
export function Schnipsel({ n = 30 }: { n?: number }) {
  return <div class="schnipsel" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} style={{ '--q': ['#ffd21f', '#ff4b2b', '#f4e9d2', '#9fd6c2', '#f29bb2'][i % 5], '--x': `${Math.cos(i * 2.4) * (90 + i * 12)}px`, '--y': `${Math.sin(i * 2.4) * (90 + i * 12)}px` } as any} />)}</div>;
}
