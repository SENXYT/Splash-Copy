/* Splashh: die Schrift wird von links nach rechts immer breiter, wie ein Klecks, der auseinanderläuft. */
const B: [string, number][] = [['S', 50], ['P', 58], ['L', 68], ['A', 82], ['S', 98], ['H', 120], ['H', 150]];
export const KLECKS = 'M46 96C20 92 12 66 34 56 24 34 52 22 70 36 84 10 118 14 126 32c22-20 52-12 58 6 24-22 60-16 68 8 26-20 66-16 76 6 30-18 70-10 72 14 34-8 56 20 34 38 22 12 14 38-10 38 4 20-22 28-38 16-8 22-42 24-54 6-14 20-50 20-60 0-16 18-48 16-58-4-18 16-46 12-54-8-20 14-46 6-48-14-24 8-46-4-42-22-20 2-38-8-24-20z';
export function Logo({ klasse }: { klasse?: string }) {
  let x = 34; const teile = B.map(([z, w]) => { const b = 24 + w * .36; const t = { z, w, x, b }; x += b + 3; return t; }); const f = 392 / (x - 34);
  return <svg class={'logo ' + (klasse ?? '')} viewBox="0 0 470 170" role="img" aria-label="Splashh">
    <path d={KLECKS} fill="#ff4b2b" transform="translate(8 8)" /><path d={KLECKS} fill="#ffd21f" />
    <g fill="#ffd21f"><circle cx="446" cy="44" r="9" /><circle cx="462" cy="70" r="5" /><circle cx="14" cy="122" r="8" /><circle cx="428" cy="18" r="5" /></g>
    <g fill="#17110f" style={{ fontFamily: "'Anybody Variable',Impact,sans-serif", fontWeight: 900 }}>{teile.map((t, i) => <text key={i} x={34 + (t.x - 34) * f} y={112 + (i % 2 ? 3 : -2)} font-size="84" textLength={t.b * f} lengthAdjust="spacingAndGlyphs" style={{ fontStretch: t.w + '%' }}>{t.z}</text>)}</g>
  </svg>;
}
