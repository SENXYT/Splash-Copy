import { describe, expect, it } from 'vitest';
import type { GameModule } from '../src/core/types';
import { META } from '../src/games/meta';
const mods = import.meta.glob<{ default: GameModule }>('../src/games/*/index.tsx', { eager: true });
const MIN: Record<string, number> = { lupe: 25, raetsel: 25, zufall: 0, werwolf: 0 };
const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
/** Hauptfeld = erstes Textfeld eines Eintrags: daran werden Dubletten erkannt */
const haupt = (v: any): string => typeof v === 'string' ? v : String(Object.values(v).find(x => typeof x === 'string') ?? JSON.stringify(v));
describe.each(Object.entries(mods))('%s', (pfad, { default: m }) => {
  const id = pfad.split('/').at(-2)!, alle = (m.pakete ?? []).flatMap(p => p.items);
  it('steht in META und hat Regeln', () => { expect(META.some(x => x.id === id)).toBe(true); expect(m.regeln.length).toBeGreaterThanOrEqual(3); });
  it('hat genug Inhalte (ohne Saison)', () => { expect((m.pakete ?? []).filter(p => !p.saison).flatMap(p => p.items).length).toBeGreaterThanOrEqual(MIN[id] ?? 100); });
  it('hat keine Dubletten', () => { const z = new Map<string, number>(); alle.forEach(v => z.set(norm(haupt(v)), (z.get(norm(haupt(v))) ?? 0) + 1)); expect([...z].filter(([, n]) => n > 1).map(([k]) => k)).toEqual([]); });
  it('hat saubere Texte', () => { for (const v of alle) { const s = JSON.stringify(v); expect(s).not.toMatch(/undefined|NaN|null|\p{Extended_Pictographic}|—/u); expect(haupt(v).trim().length).toBeGreaterThan(1); if (v.d != null) expect([1, 2, 3]).toContain(v.d); } });
  it('hat eindeutige Kategorien', () => { const k = (m.pakete ?? []).map(p => p.id); expect(new Set(k).size).toBe(k.length); });
});
