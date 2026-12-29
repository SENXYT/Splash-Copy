/* Zeichenfläche: quadratisches Papier, Striche als Zahlenlisten [farbe, dicke, x1, y1, x2, y2, ...] mit 0 bis 1000. */
import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { DICKEN, FARBEN } from './index';

export type Strich = number[];
const PAPIER = '#fbf4e2';
/** Mindestabstand zweier Punkte und höchste Länge eines Strichs */
const ABSTAND = 5, LANG = 1200;

function strich(c: CanvasRenderingContext2D, s: Strich, k: number) {
  const [f, d] = s, radier = f >= FARBEN.length;
  c.strokeStyle = c.fillStyle = radier ? PAPIER : FARBEN[f]; c.lineWidth = DICKEN[d] * (radier ? 2.2 : 1) * k; c.lineCap = c.lineJoin = 'round';
  if (s.length === 4) { c.beginPath(); c.arc(s[2] * k, s[3] * k, c.lineWidth / 2, 0, 7); return c.fill(); }
  c.beginPath(); c.moveTo(s[2] * k, s[3] * k);
  for (let i = 4; i < s.length - 2; i += 2) c.quadraticCurveTo(s[i] * k, s[i + 1] * k, (s[i] + s[i + 2]) / 2 * k, (s[i + 1] + s[i + 3]) / 2 * k);
  c.lineTo(s[s.length - 2] * k, s[s.length - 1] * k); c.stroke();
}
export function zeichne(c: CanvasRenderingContext2D, alle: Strich[], breite: number) {
  c.fillStyle = PAPIER; c.fillRect(0, 0, breite, breite);
  for (const s of alle) strich(c, s, breite / 1000);
}

export function Blatt({ striche, stift, voll, onStrich }: { striche: Strich[]; stift: [number, number]; voll: boolean; onStrich: (s: Strich) => void }) {
  const platz = useRef<HTMLDivElement>(null), leinwand = useRef<HTMLCanvasElement>(null);
  const live = useRef<{ id: number; s: Strich } | null>(null), jetzt = useRef({ striche, onStrich }); jetzt.current = { striche, onStrich };
  const malen = () => { const c = leinwand.current; if (!c) return; zeichne(c.getContext('2d')!, live.current ? [...jetzt.current.striche, live.current.s] : jetzt.current.striche, c.width); };
  const passen = () => {
    const w = platz.current, c = leinwand.current; if (!w || !c) return;
    const kante = Math.floor(Math.min(w.clientWidth, w.clientHeight)); if (kante <= 0) return;
    c.style.width = c.style.height = kante + 'px';
    const px = Math.round(kante * Math.min(3, devicePixelRatio || 1)); if (c.width !== px) c.width = c.height = px;
    malen();
  };
  useLayoutEffect(() => { passen(); const o = new ResizeObserver(passen); o.observe(platz.current!); return () => o.disconnect(); }, []);
  useLayoutEffect(malen, [striche]);
  const ab = () => { const l = live.current; if (!l) return; live.current = null; jetzt.current.onStrich(l.s); };
  // Angefangener Strich geht nicht verloren, wenn die Zeit mitten im Zug abläuft
  useEffect(() => ab, []);
  const punkt = (e: PointerEvent): [number, number] => {
    const r = leinwand.current!.getBoundingClientRect(), n = (v: number) => Math.max(0, Math.min(1000, Math.round(v * 1000)));
    return [n((e.clientX - r.left) / r.width), n((e.clientY - r.top) / r.height)];
  };
  const dazu = (e: PointerEvent) => {
    const l = live.current; if (!l || e.pointerId !== l.id || l.s.length >= LANG) return;
    const [x, y] = punkt(e); if (Math.hypot(x - l.s[l.s.length - 2], y - l.s[l.s.length - 1]) < ABSTAND) return;
    l.s.push(x, y); malen();
  };
  return <div class="g-zeichnen-platz" ref={platz}>
    <canvas ref={leinwand} data-t="blatt" data-striche={striche.length} aria-label="Zeichenfläche"
      onPointerDown={e => {
        if (live.current || voll || (e.pointerType === 'mouse' && e.button !== 0)) return; // zweite Finger zählen nicht
        e.preventDefault(); try { leinwand.current!.setPointerCapture(e.pointerId); } catch { /* ohne Fang weiter */ }
        live.current = { id: e.pointerId, s: [...stift, ...punkt(e)] }; malen();
      }}
      onPointerMove={dazu} onPointerUp={e => { if (live.current?.id === e.pointerId) { dazu(e); ab(); } }}
      onPointerCancel={e => { if (live.current?.id === e.pointerId) ab(); }} onContextMenu={e => e.preventDefault()} />
  </div>;
}
