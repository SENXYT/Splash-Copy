/* Eigene Zeichnungen: Rollenzeichen, Dorf mit einem Fenster je Mitspieler, Mond, Sonne, Rudel */
import type { Rolle } from './logik';
import { cx } from '../../ui/kit';

const Z: Record<Rolle, string> = {
  wolf: '<path d="M4 2l8 9h8l8-9 1 15 3 4-6 4-4 7H10l-4-7-6-4 3-4z"/><path fill="var(--l)" d="M8 17l6 3c-2 3-6 2-6-3zM24 17l-6 3c2 3 6 2 6-3z"/><path fill="var(--l)" d="M13 27h6l-3 4z"/>',
  seherin: '<path d="M5 27h22l3 5H2z"/><circle cx="16" cy="14" r="13"/><path fill="var(--l)" d="M5 14c6-8 16-8 22 0-6 8-16 8-22 0z"/><circle cx="16" cy="14" r="4"/>',
  hexe: '<path d="M11 0h10v4h-2v8l10 16-3 4H6l-3-4 10-16V4h-2z"/><path fill="var(--l)" d="M11 19h10l5 9H6z"/><path d="M12 22h3v3h-3zM18 24h3v3h-3z"/>',
  jaeger: '<path d="M14 0h4v7h-4zM14 25h4v7h-4zM0 14h7v4H0zM25 14h7v4h-7z"/><path fill-rule="evenodd" d="M16 3a13 13 0 1 0 0 26 13 13 0 0 0 0-26zm0 5a8 8 0 1 1 0 16 8 8 0 0 1 0-16z"/><path d="M13 13h6v6h-6z"/>',
  beschuetzer: '<path d="M2 3l14-3 14 3v13c0 8-6 13-14 16C8 29 2 24 2 16z"/><path fill="var(--l)" d="M14 7h4v6h6v4h-6v8h-4v-8H8v-4h6z"/>',
  amor: '<path d="M16 31L3 17C-2 9 8 0 16 9c8-9 18 0 13 8z"/><path fill="var(--l)" d="M6 24L23 8l-4-1 8-4-3 9-1-3L8 26z"/>',
  dorf: '<path d="M0 15L16 1l16 14h-4v17H4V15z"/><path fill="var(--l)" d="M9 16h6v6H9zM18 16h6v6h-6zM13 25h6v7h-6z"/>',
};
/** Zeichen einer Rolle. Farbe = Schriftfarbe, --l = Farbe der Aussparungen */
export function Zeichen({ r, klasse }: { r: Rolle; klasse?: string }) {
  return <svg class={cx('g-werwolf-zeichen', klasse)} viewBox="0 0 32 32" aria-hidden="true" fill="currentColor" dangerouslySetInnerHTML={{ __html: Z[r] }} />;
}

/* Häuser: x, Breite, Wandhöhe, Dachhöhe, Fensterspalten, Fensterzeilen. Zusammen 20 Fenster. */
const HAUS = [[2, 56, 40, 30, 2, 1], [62, 48, 66, 34, 2, 2], [114, 34, 98, 58, 1, 3], [152, 56, 44, 34, 2, 1], [212, 58, 74, 30, 2, 2], [274, 34, 72, 36, 1, 2], [312, 58, 48, 36, 2, 1], [374, 24, 54, 26, 1, 1]] as const;
const FENSTER = HAUS.flatMap(([x, b, h, , c, r]) => Array.from({ length: c * r }, (_, i) => [x + b * (i % c + 1) / (c + 1) - 6, 170 - h + 9 + Math.floor(i / c) * 26] as const));
const REIHE = Array.from({ length: 20 }, (_, i) => (i * 7 + 3) % FENSTER.length);
/**
 * Dorf-Silhouette mit einer Kerze im Fenster für jede Person. aus = schon lange dunkel, neu = geht gerade aus, an = geht nacheinander an.
 * Welches Fenster zu wem gehört, steht nirgends: Man sieht nur, wie viele noch brennen.
 */
export function Dorf({ n, aus, neu = 0, an, klasse }: { n: number; aus: number; neu?: number; an?: boolean; klasse?: string }) {
  return <svg class={cx('g-werwolf-dorf', klasse)} viewBox="0 0 400 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <g class="haus">{HAUS.map(([x, b, h, d], i) => <path key={i} d={`M${x} 172V${170 - h}h-3l${b / 2 + 3}-${d} ${b / 2 + 3} ${d}h-3v${h + 2}z`} />)}
      <path d="M131 0v20M124 7h14" stroke="currentColor" stroke-width="4" /><path d="M76 72V48h9v14zM340 90V72h9v24z" /><path d="M-400 166h1200v8H-400z" /></g>
    {REIHE.slice(0, n).map((f, i) => { const [x, y] = FENSTER[f], weg = i < aus - neu, jetzt = !weg && i < aus;
      return <g key={i}><rect class="loch" x={x} y={y} width="12" height="15" />{!weg && <rect class={cx('licht', jetzt && 'geht', an && 'kommt')} style={{ animationDelay: jetzt ? 1.3 + (i - aus + neu) * Math.min(.5, 3 / neu) + 's' : an ? .5 + i * .08 + 's' : '' }} x={x} y={y} width="12" height="15" />}<path class="kreuz" d={`M${x + 6} ${y}v15M${x} ${y + 7}h12`} /></g>; })}
  </svg>;
}
export const Mond = ({ klasse }: { klasse?: string }) => <svg class={cx('g-werwolf-mond', klasse)} viewBox="0 0 200 200" aria-hidden="true">
  <circle cx="100" cy="100" r="98" /><g class="krater"><circle cx="66" cy="62" r="20" /><circle cx="132" cy="48" r="10" /><circle cx="138" cy="118" r="27" /><circle cx="70" cy="134" r="13" /><circle cx="100" cy="92" r="7" /><circle cx="96" cy="172" r="9" /></g></svg>;
export const Sonne = ({ klasse }: { klasse?: string }) => <svg class={cx('g-werwolf-sonne', klasse)} viewBox="0 0 400 400" aria-hidden="true">
  <g class="strahl">{Array.from({ length: 16 }, (_, i) => <path key={i} d="M200 200L176 -60h48z" transform={`rotate(${i * 22.5} 200 200)`} />)}</g><circle cx="200" cy="200" r="104" /></svg>;
/** Ein Wolf je Kopf im Rudel, springt hinter den Dächern hoch */
export function Rudel({ n }: { n: number }) {
  return <div class="g-werwolf-rudel" aria-hidden="true" style={{ '--g': n < 3 ? '38vw' : n < 5 ? '20vw' : '15vw' } as any}>{Array.from({ length: n }, (_, i) => <span key={i} style={{ animationDelay: .5 + i * .22 + 's' }}><Zeichen r="wolf" /></span>)}</div>;
}
export const Herz = ({ klasse }: { klasse?: string }) => <svg class={cx('g-werwolf-herz', klasse)} viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 31L3 17C-2 9 8 0 16 9c8-9 18 0 13 8z" /></svg>;
