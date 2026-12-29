/* Zeichenwerkzeug für die Lupenbilder. Alle Bilder: viewBox 0 0 400 400, flache Siebdruckfarben, harte Konturen. */
export interface Bild { name: string; auch: string; d: 1 | 2 | 3; id: string; wo: [number, number, number][]; svg: string }
export const B = (id: string, name: string, auch: string, d: 1 | 2 | 3, wo: Bild['wo'], ...svg: string[]): Bild => ({ name, auch, d, id, wo, svg: svg.join('') });

export const K = '#17110f', P = '#f4e9d2', ROT = '#ff4b2b', GELB = '#ffd21f', GRUEN = '#1f6b4f', BLAU = '#2b59c3', ROSA = '#f29bb2', ORANGE = '#ff8a1f', MINT = '#9fd6c2', BRAUN = '#7a3b1e', OLIVE = '#b9c23a', DUNKELROT = '#a3261a', HELLBRAUN = '#c98a45', GRAU = '#8d8a85', HELLGRAU = '#c9c6bf';

export const n = (x: number) => Math.round(x * 10) / 10;
/** n Elemente erzeugen und aneinanderhängen */
export const viele = (anzahl: number, f: (i: number) => string) => Array.from({ length: anzahl }, (_, i) => f(i)).join('');
/** Fläche. s = Konturfarbe, w = Konturstärke */
export const f = (d: string, fill: string, s = '', w = 4) => `<path d="${d}" fill="${fill}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linejoin="round"` : ''}/>`;
/** Linie */
export const l = (d: string, s: string, w = 4, cap = 'round') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
export const c = (x: number, y: number, r: number, fill: string, s = '', w = 4) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${s ? ` stroke="${s}" stroke-width="${w}"` : ''}/>`;
export const e = (x: number, y: number, rx: number, ry: number, fill: string, dreh = 0, s = '', w = 4) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${dreh ? ` transform="rotate(${n(dreh)} ${n(x)} ${n(y)})"` : ''}${s ? ` stroke="${s}" stroke-width="${w}"` : ''}/>`;
export const r = (x: number, y: number, b: number, h: number, fill: string, s = '', w = 4) => `<rect x="${n(x)}" y="${n(y)}" width="${n(b)}" height="${n(h)}" fill="${fill}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linejoin="round"` : ''}/>`;
export const dreh = (grad: number, x: number, y: number, inhalt: string) => `<g transform="rotate(${n(grad)} ${n(x)} ${n(y)})">${inhalt}</g>`;
/** Punkt auf einem Kreis */
export const pol = (x: number, y: number, radius: number, grad: number) => `${n(x + radius * Math.cos(grad * Math.PI / 180))} ${n(y + radius * Math.sin(grad * Math.PI / 180))}`;
/** Plakathintergrund mit Rasterpunkten */
export const grund = (farbe: string, punkt: string) => r(0, 0, 400, 400, farbe) + `<path fill="${punkt}" d="${viele(17 * 17, i => { const x = (i % 17) * 25 + (Math.floor(i / 17) % 2) * 12, y = Math.floor(i / 17) * 25, g = 1.2 + 3.2 * (i % 17 + Math.floor(i / 17)) / 34; return `M${n(x - g)} ${y}a${n(g)} ${n(g)} 0 1 0 ${n(2 * g)} 0a${n(g)} ${n(g)} 0 1 0 ${n(-2 * g)} 0z`; })}"/>`;
