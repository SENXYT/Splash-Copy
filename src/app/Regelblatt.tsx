import type { GameModule } from '../core/types';
export function Regelblatt({ m, titel }: { m: GameModule; titel: string }) { return <div><h2 class="h gr">{titel}</h2><ol class="regeln">{m.regeln.map((r, i) => <li key={i}>{r}</li>)}</ol></div>; }
