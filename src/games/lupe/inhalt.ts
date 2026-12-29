import type { Paket } from '../../core/types';
import type { Bild } from './bilder/basis';
import { klang } from './bilder/klang';
import { kueche } from './bilder/kueche';
import { natur } from './bilder/natur';
import { tiere } from './bilder/tiere';
import { unterwegs } from './bilder/unterwegs';
import { werkzeug } from './bilder/werkzeug';
export type { Bild };
export const pakete: Paket<Bild>[] = [
  { id: 'kueche', name: 'Küche', items: kueche },
  { id: 'natur', name: 'Natur', items: natur },
  { id: 'tiere', name: 'Tiere', items: tiere },
  { id: 'werkzeug', name: 'Werkzeug und Alltag', items: werkzeug },
  { id: 'klang', name: 'Spiel und Klang', items: klang },
  { id: 'unterwegs', name: 'Unterwegs', items: unterwegs },
];
export const bilder = new Map(pakete.flatMap(p => p.items).map(b => [b.id, b]));
