import type { Sfx } from './types';
import { db } from './store';
/* Alle Geräusche werden live erzeugt, es gibt keine fremden Tondateien. */
let ctx: AudioContext | null = null;
export function audio() {
  try { ctx ??= new AudioContext(); if (ctx.state !== 'running' && ctx.state !== 'closed') void ctx.resume(); } catch { ctx = null; }
  return ctx;
}
function ton(f: number, dauer: number, o: { typ?: OscillatorType; bis?: number; v?: number; ab?: number } = {}) {
  const c = audio(); if (!c) return; const t = c.currentTime + (o.ab ?? 0), os = c.createOscillator(), g = c.createGain();
  os.type = o.typ ?? 'square'; os.frequency.setValueAtTime(f, t); if (o.bis) os.frequency.exponentialRampToValueAtTime(o.bis, t + dauer);
  g.gain.setValueAtTime(o.v ?? .12, t); g.gain.exponentialRampToValueAtTime(.0001, t + dauer);
  os.connect(g).connect(c.destination); os.start(t); os.stop(t + dauer + .02);
}
function rausch(dauer: number, v = .3, von = 4000, bis = 200, ab = 0) {
  const c = audio(); if (!c) return; const t = c.currentTime + ab, n = Math.floor(c.sampleRate * dauer), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'lowpass';
  f.frequency.setValueAtTime(von, t); f.frequency.exponentialRampToValueAtTime(bis, t + dauer); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + dauer);
  s.connect(f).connect(g).connect(c.destination); s.start(t);
}
const T: Record<Sfx, () => void> = {
  klick: () => ton(320, .05, { typ: 'triangle', bis: 180, v: .16 }),
  tick: () => ton(900, .035, { v: .05 }),
  tickHart: () => { ton(1300, .05, { v: .11 }); ton(650, .06, { v: .08 }); },
  punkt: () => { ton(660, .07, { v: .08 }); ton(990, .12, { v: .08, ab: .07 }); },
  buzzer: () => { ton(150, .55, { typ: 'sawtooth', v: .2 }); ton(153, .55, { typ: 'square', v: .12 }); },
  richtig: () => [523, 659, 784].forEach((f, i) => ton(f, .16, { v: .1, ab: i * .08 })),
  falsch: () => { ton(240, .22, { typ: 'sawtooth', v: .13 }); ton(170, .4, { typ: 'sawtooth', v: .13, ab: .2 }); },
  aufdecken: () => rausch(.32, .22, 7000, 900),
  trommel: () => { for (let i = 0; i < 26; i++) rausch(.07, .05 + i * .006, 1500, 260, i * .062); },
  tusch: () => [[392, 0], [392, .13], [392, .26], [523, .39], [659, .39], [784, .39]].forEach(([f, a]) => ton(f, a > .3 ? .8 : .12, { typ: 'sawtooth', v: .07, ab: a })),
  boom: () => { rausch(1.1, .6, 2600, 50); ton(110, .8, { typ: 'sine', bis: 32, v: .5 }); },
  zeitUm: () => [0, .16, .32].forEach(a => ton(440, .13, { v: .14, ab: a })),
};
export function sfx(s: Sfx) { if (db.opt.ton) try { T[s](); } catch { /* ohne Ton weiter */ } }
export function vibrieren(m: number | number[] = 40) { if (db.opt.vibration) try { navigator.vibrate?.(m); } catch { /* nicht unterstützt */ } }
