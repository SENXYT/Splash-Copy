import type { GameModule } from '../core/types';
const module = import.meta.glob<{ default: GameModule }>('./*/index.tsx');
export const vorhanden = (id: string) => !!module[`./${id}/index.tsx`];
const cache: Record<string, GameModule> = {};
export async function ladeSpiel(id: string): Promise<GameModule> {
  if (cache[id]) return cache[id];
  const f = module[`./${id}/index.tsx`]; if (!f) throw new Error(`Spiel ${id} fehlt`);
  return cache[id] = (await f()).default;
}
