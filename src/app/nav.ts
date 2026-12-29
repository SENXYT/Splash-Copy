import { useEffect, useReducer } from 'preact/hooks';
/** Einfache Navigation mit Verlauf, damit die Zurück-Taste funktioniert */
export type Seite = { s: 'start' } | { s: 'aufbau'; id: string } | { s: 'spiel' } | { s: 'spieler' } | { s: 'rangliste' } | { s: 'tipp' } | { s: 'einstellungen' } | { s: 'eigene'; id: string };
let stapel: Seite[] = [{ s: 'start' }]; const subs = new Set<() => void>();
const melden = () => subs.forEach(f => f());
export const jetzt = () => stapel[stapel.length - 1];
export function gehe(z: Seite) { stapel = [...stapel, z]; try { history.pushState({ n: stapel.length }, ''); } catch { /* egal */ } melden(); }
export function ersetze(z: Seite) { stapel = [...stapel.slice(0, -1), z]; melden(); }
export function zurStart() { stapel = [{ s: 'start' }]; melden(); }
/** Wird vor dem Zurückgehen gefragt, true = abgefangen (z. B. Pausenmenü im Spiel) */
export const sperre: { f: (() => boolean) | null } = { f: null };
export function zurueck(): boolean {
  if (sperre.f?.()) return true; if (stapel.length < 2) return false; stapel = stapel.slice(0, -1); melden(); return true;
}
if (typeof window !== 'undefined') addEventListener('popstate', () => { zurueck(); try { history.pushState({ n: stapel.length }, ''); } catch { /* egal */ } });
export function useSeite() { const [, f] = useReducer((x: number) => x + 1, 0); useEffect(() => { const h = () => f(0); subs.add(h); return () => { subs.delete(h); }; }, []); return jetzt(); }
