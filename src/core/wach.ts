import { KeepAwake } from '@capacitor-community/keep-awake';
import { Capacitor } from '@capacitor/core';
import { db } from './store';
let lock: any = null, will = false;
/** Bildschirm während eines Spiels anlassen: nativ in der APK, Wake Lock im Browser */
export async function wach(an: boolean) {
  will = an && db.opt.wach;
  try {
    if (Capacitor.isNativePlatform()) return void (will ? await KeepAwake.keepAwake() : await KeepAwake.allowSleep());
    if (will && !lock) { lock = await (navigator as any).wakeLock?.request('screen') ?? null; lock?.addEventListener('release', () => { lock = null; }); if (!will) { await lock?.release(); } }
    else if (!will && lock) { await lock.release(); lock = null; }
  } catch { lock = null; }
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && will) void wach(true); });
