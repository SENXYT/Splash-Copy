/* Spielt die vorher aufgenommene Erzählstimme ab (public/stimme/<schluessel>-<nr>.mp3) und nachts eine leise Klangkulisse.
   Fehlt eine Datei, ist der Ton aus oder klemmt etwas, läuft das Spiel mit Untertiteln und passender Wartezeit weiter. */
import texte from '../../../tools/stimme.json';
import { audio } from '../../core/ton';
import { db } from '../../core/store';

export type Ansage = keyof typeof texte;
export const TEXTE = texte as Record<Ansage, string[]>;
const LEISE = .15, GEDUCKT = .05;
export const tempo = () => { try { return Math.max(1, Number(localStorage.getItem('splashh-tempo')) || 1); } catch { return 1; } };
/** Wird wirklich etwas abgespielt? Im Schnelllauf der Tests nie. */
export const hoerbar = () => db.opt.ton && db.opt.stimme && tempo() === 1;
/** Sekunden, die man zum Vorlesen des Textes braucht */
export const lesezeit = (t: string) => 1 + t.length / 13;

const dateien = new Map<string, Promise<ArrayBuffer | null>>();
function datei(name: string) {
  let p = dateien.get(name);
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}stimme/${name}.mp3`).then(r => r.ok && !r.headers.get('content-type')?.includes('text/html') ? r.arrayBuffer() : null).catch(() => null);
    dateien.set(name, p); void p.then(b => { if (!b) dateien.delete(name); });
  }
  return p;
}
async function klang(name: string): Promise<AudioBuffer | null> {
  const c = audio(); if (!c) return null;
  const b = await Promise.race([datei(name), new Promise<null>(r => setTimeout(r, 4000, null))]);
  try { return b && await c.decodeAudioData(b.slice(0)); } catch { return null; }
}
/** Alle Dateien nacheinander in den Speicher holen (gepackt, entpackt wird erst beim Sprechen) */
export async function vorladen() {
  if (!hoerbar()) return;
  for (const name of ['nacht', ...Object.entries(TEXTE).flatMap(([k, v]) => v.map((_, i) => `${k}-${i + 1}`))]) await datei(name);
}

const zuletzt: Partial<Record<Ansage, number>> = {};
/** Variante würfeln, nie zweimal dieselbe hintereinander (außer es gibt nur eine) */
export function variante(k: Ansage, z: () => number = Math.random) {
  const n = TEXTE[k].length, alt = zuletzt[k], wahl = Array.from({ length: n }, (_, i) => i).filter(i => n === 1 || i !== alt);
  return zuletzt[k] = wahl[Math.min(wahl.length - 1, Math.floor(z() * wahl.length))];
}

let stopp: (() => void) | null = null;
/** Bricht die laufende Ansage ab. Ihr Versprechen liefert dann false. */
export function schweig() { stopp?.(); }
/** Spricht eine Ansage. Liefert true, wenn sie zu Ende ist, false, wenn sie abgebrochen wurde. onText bekommt sofort den Untertitel. */
export function sprich(k: Ansage, onText?: (text: string) => void): Promise<boolean> {
  schweig(); const nr = variante(k), text = TEXTE[k][nr]; onText?.(text);
  return new Promise(res => {
    let aus = false, uhr: ReturnType<typeof setTimeout> | undefined, quelle: AudioBufferSourceNode | null = null, regler: GainNode | null = null;
    const ende = (ganz: boolean) => {
      if (aus) return; aus = true; clearTimeout(uhr); stopp = null; ducken(false);
      if (quelle && !ganz) try { const c = quelle.context; regler!.gain.setTargetAtTime(0, c.currentTime, .015); quelle.stop(c.currentTime + .08); } catch { /* schon still */ }
      res(ganz);
    };
    const warten = (sek: number) => { uhr = setTimeout(ende, sek * 1000, true); };
    stopp = () => ende(false);
    if (!hoerbar()) return warten(lesezeit(text) / tempo());
    ducken(true);
    void klang(`${k}-${nr + 1}`).then(b => {
      if (aus) return; const c = audio(); if (!b || !c) return warten(lesezeit(text));
      try {
        quelle = c.createBufferSource(); regler = c.createGain(); quelle.buffer = b; quelle.connect(regler).connect(c.destination);
        quelle.onended = () => ende(true); quelle.start(); warten(b.duration + 1.5); // Notnagel, falls onended nie kommt
      } catch { quelle = null; warten(lesezeit(text)); }
    });
  });
}

/* ---------- Klangkulisse der Nacht ---------- */
let bett: { q: AudioBufferSourceNode; g: GainNode } | null = null, soll = false, spricht = false;
function ducken(x: boolean) { spricht = x; if (bett) bett.g.gain.setTargetAtTime(x ? GEDUCKT : LEISE, bett.g.context.currentTime, .25); }
export async function nachtklang(an: boolean) {
  soll = an;
  if (!an) { const b = bett; bett = null; if (b) try { const t = b.g.context.currentTime; b.g.gain.setTargetAtTime(0, t, .2); b.q.stop(t + 1.2); } catch { /* schon still */ } return; }
  if (bett || !hoerbar()) return;
  const b = await klang('nacht'), c = audio(); if (!b || !c || !soll || bett) return;
  try {
    const q = c.createBufferSource(), g = c.createGain(); q.buffer = b; q.loop = true; if (b.duration > 2) { q.loopStart = .05; q.loopEnd = b.duration - .05; }
    g.gain.value = 0; g.gain.setTargetAtTime(spricht ? GEDUCKT : LEISE, c.currentTime, 1); q.connect(g).connect(c.destination); q.start(); bett = { q, g };
  } catch { bett = null; }
}
