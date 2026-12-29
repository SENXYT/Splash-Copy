import type { SettingDef } from './types';
/** Bausteine für die üblichen Einstellungen. Schlüssel `runden`, `ziel` und `schwierigkeit` wertet der Kern selbst aus. */
export const runden = (std = 5, max = 20): SettingDef => ({ key: 'runden', label: 'Runden', typ: 'zahl', std, min: 1, max, schritt: 1 });
export const ziel = (std = 0, max = 50, schritt = 5): SettingDef => ({ key: 'ziel', label: 'Punkteziel', hilfe: 'Wer es zuerst erreicht, beendet das Spiel.', typ: 'zahl', std, min: 0, max, schritt, null: 'aus' });
export const timer = (std = 60, min = 10, max = 300, schritt = 10, key = 'timer', label = 'Zeit'): SettingDef => ({ key, label, typ: 'zahl', std, min, max, schritt, einheit: 's' });
export const schwierigkeit = (): SettingDef => ({ key: 'schwierigkeit', label: 'Schwierigkeit', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Gemischt' }, { wert: 1, label: 'Leicht' }, { wert: 2, label: 'Mittel' }, { wert: 3, label: 'Schwer' }] });
export const maxWert = (s: SettingDef, n: number) => typeof s.max === 'function' ? s.max(n) : s.max ?? 99;
/** Gespeicherte Werte prüfen, fehlende ergänzen, auf Grenzen klemmen */
export function werte(defs: SettingDef[], roh: Record<string, number> | undefined, n: number) {
  const o: Record<string, number> = {};
  for (const s of defs) {
    let v = Number(roh?.[s.key] ?? s.std); if (!Number.isFinite(v)) v = s.std;
    if (s.typ === 'zahl') v = Math.max(s.min ?? 0, Math.min(maxWert(s, n), v));
    if (s.typ === 'wahl' && !s.optionen!.some(x => x.wert === v)) v = s.std;
    o[s.key] = v;
  }
  return o;
}
