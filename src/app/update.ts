import { Capacitor } from '@capacitor/core';
let neu = false;
/** Web: Service Worker anmelden. APK: Dateien liegen schon im Gerät, ein alter Zwischenspeicher würde nach Updates nur stören. */
export function dienst() {
  if (!('serviceWorker' in navigator)) return;
  const sw = navigator.serviceWorker;
  if (Capacitor.isNativePlatform()) {
    void sw.getRegistrations().then(l => l.forEach(r => void r.unregister())); if ('caches' in window) void caches.keys().then(l => l.forEach(k => void caches.delete(k))); return;
  }
  if (!import.meta.env.PROD) return;
  const vorher = !!sw.controller;
  sw.addEventListener('controllerchange', () => { if (vorher) { neu = true; dispatchEvent(new Event('splashh-neu')); } });
  void sw.register('./sw.js', { scope: './' }).catch(() => { /* ohne Zwischenspeicher geht es auch */ });
}
/** Neue Version ist da: neu laden, aber nur dort, wo niemand etwas verliert */
export function neuLaden() { if (neu) { neu = false; location.reload(); return true; } return false; }
