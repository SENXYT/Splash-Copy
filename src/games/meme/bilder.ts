/* Eigene Fotos: verkleinert und nur auf diesem Gerät, in IndexedDB "splashh-bilder". */
const DB = 'splashh-bilder', LADEN = 'bilder';
export interface Foto { id: string; data: string; am: number }

function tun<X>(art: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest): Promise<X> {
  return new Promise((ok, nein) => {
    const auf = indexedDB.open(DB, 1);
    auf.onupgradeneeded = () => auf.result.createObjectStore(LADEN, { keyPath: 'id' });
    auf.onerror = () => nein(auf.error);
    auf.onsuccess = () => {
      const db = auf.result, t = db.transaction(LADEN, art), r = f(t.objectStore(LADEN));
      t.oncomplete = () => { db.close(); ok(r.result as X); };
      t.onerror = t.onabort = () => { db.close(); nein(t.error); };
    };
  });
}
export const alle = () => tun<Foto[]>('readonly', s => s.getAll()).then(l => l.sort((a, b) => a.am - b.am), () => [] as Foto[]);
export const holen = (id: string) => tun<Foto | undefined>('readonly', s => s.get(id)).then(f => f?.data ?? null, () => null);
export const loeschen = (id: string) => tun('readwrite', s => s.delete(id));
export async function speichern(datei: Blob) {
  const data = await verkleinern(datei), foto: Foto = { id: 'foto:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), data, am: Date.now() };
  await tun('readwrite', s => s.put(foto));
  return foto;
}
/** Längste Kante höchstens 1000 px, JPEG mit Qualität 0,75 */
async function verkleinern(datei: Blob): Promise<string> {
  const url = URL.createObjectURL(datei);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const k = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .75);
  } finally { URL.revokeObjectURL(url); }
}
