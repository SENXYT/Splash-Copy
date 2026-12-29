import type { ComponentChildren } from 'preact';
import { zurueck } from './nav';
/** Rahmen für alle Seiten außerhalb eines Spiels: Zurück-Knopf, große Überschrift, Inhalt */
export function Seite({ titel, children, fuss, farbe }: { titel: string; children: ComponentChildren; fuss?: ComponentChildren; farbe?: string }) {
  return <div class="seite" style={farbe ? { '--akz': farbe } as any : undefined}><header><button type="button" class="zur" aria-label="Zurück" data-t="zurueck" onClick={() => zurueck()}><svg viewBox="0 0 24 24"><path fill="currentColor" d="M14 3 4 12l10 9v-6h7V9h-7z" /></svg></button><h1 class="h">{titel}</h1></header><main>{children}</main>{fuss && <div class="fuss">{fuss}</div>}</div>;
}
