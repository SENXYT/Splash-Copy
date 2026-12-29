import { useEffect, useState } from 'preact/hooks';
import type { FeldDef, GameModule } from '../core/types';
import { save, uid, useDB } from '../core/store';
import { ladeSpiel } from '../games';
import { neuLaden } from './update';
import { metaVon } from '../games/meta';
import { Art, Fit } from '../ui/kit';
import { Seite } from './Seite';
import { Sicher } from './Spieler';
import './seiten.css';

type Felder = Record<string, string>;
/** Leerzeichen säubern, deutsche Zahlen ("1.000", "2,5") in Punktschreibweise bringen */
function saeubern(defs: FeldDef[], roh: Felder) {
  const f: Felder = {};
  for (const d of defs) {
    let v = (roh[d.key] ?? '').trim().replace(/\s+/g, ' ');
    if (d.typ === 'zahl' && v) { if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(v)) v = v.replace(/\./g, ''); v = v.replace(',', '.'); }
    f[d.key] = v;
  }
  return f;
}
/** Gespeicherte Zahlen fürs Formular wieder mit Komma, sonst würde aus 1.234 beim Speichern 1234 */
const insFormular = (defs: FeldDef[], f: Felder): Felder => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, defs.find(d => d.key === k)?.typ === 'zahl' ? v.replace('.', ',') : v]));
const kennung = (defs: FeldDef[], f: Felder) => JSON.stringify(saeubern(defs, f)).toLowerCase();

export function Eigene({ id }: { id: string }) {
  const db = useDB(), m = metaVon(id), [mod, setMod] = useState<GameModule | null>(null), [err, setErr] = useState(false);
  const [f, setF] = useState<Felder>({}), [bei, setBei] = useState(''), [fehler, setFehler] = useState(''), [ok, setOk] = useState('');
  useEffect(() => { ladeSpiel(id).then(setMod, () => { if (!neuLaden()) setErr(true); }); }, [id]);
  const e = mod?.eigene, liste = db.eigene[id] ?? [];
  const zu = () => { setBei(''); setF({}); setFehler(''); };
  const speichern = (ev: Event) => {
    ev.preventDefault(); if (!e) return; setOk('');
    const s = saeubern(e.felder, f);
    const leer = e.felder.find(d => !d.optional && !s[d.key]);
    if (leer) return setFehler(`Da fehlt noch etwas: ${leer.label}.`);
    const krumm = e.felder.find(d => d.typ === 'zahl' && s[d.key] && !Number.isFinite(Number(s[d.key])));
    if (krumm) return setFehler(`Bei „${krumm.label}“ gehört eine Zahl hin.`);
    if (e.bauen(s) == null) return setFehler('So klappt das noch nicht. Schau dir die Felder nochmal an.');
    const k = kennung(e.felder, s);
    if (liste.some(x => x.id !== bei && kennung(e.felder, x.f) === k)) return setFehler('Genau das steht schon in deiner Liste.');
    save(d => { d.eigene[id] = bei && liste.some(x => x.id === bei) ? liste.map(x => x.id === bei ? { id: bei, f: s } : x) : [...liste, { id: uid(), f: s }]; });
    zu(); setOk(bei ? 'Geändert.' : 'Gespeichert.');
  };
  return <Seite titel="Eigene Inhalte">
    <div class="held eg-held" style={{ '--c': m.c, '--ci': m.i, '--cr': m.r } as any}><Fit max={110}>{m.titel}</Fit><p>Deine Einträge tauchen im Spiel als Kategorie „Eigene“ auf.</p><Art id={id} /></div>
    {err ? <p class="sp-hinweis">Dieses Spiel lässt sich gerade nicht öffnen. Starte die App neu.</p> : !mod ? <p class="sp-hinweis">Lädt</p> : !e ? <p class="sp-hinweis">Bei diesem Spiel kann man nichts Eigenes ergänzen.</p>
      : <div class="zwei">
        <form class="eg-zettel" onSubmit={speichern} noValidate>
          <h2 class="h">{bei ? 'Eintrag ändern' : 'Neuer Zettel'}</h2>
          {e.felder.map(d => <label key={d.key}><span>{d.label}{d.optional && <small> (kann leer bleiben)</small>}</span>
            <input class="feld" value={f[d.key] ?? ''} maxLength={160} inputMode={d.typ === 'zahl' ? 'decimal' : 'text'} placeholder={d.platzhalter} data-t={'feld-' + d.key} autoComplete="off" onInput={ev => { setF({ ...f, [d.key]: ev.currentTarget.value }); setFehler(''); setOk(''); }} /></label>)}
          {fehler && <p class="fehler" role="alert" data-t="fehler">{fehler}</p>}
          <button class="btn haupt" data-t="eigen-ok">{bei ? 'Änderung speichern' : 'Auf den Stapel'}</button>
          {bei && <button type="button" class="klein" data-t="eigen-ab" onClick={zu}>Abbrechen</button>}
          {ok && <p role="status">{ok}</p>}
        </form>
        <section class="block"><h2 class="h">Dein Stapel <span class="ziff" data-t="eigen-zahl">{liste.length}</span></h2>
          {!liste.length && <p class="sp-hinweis">Noch leer. Insiderwitze sind ausdrücklich erlaubt.</p>}
          <ol class="eg-liste">{liste.map((x, i) => {
            const t = e.bauen(x.f);
            const rest = e.felder.slice(1).filter(d => x.f[d.key]).map(d => `${d.label}: ${x.f[d.key]}`).join(' · ');
            return <li key={x.id} data-t="eintrag"><span class="ziff">{i + 1}</span>
              <div><b>{t != null ? e.zeigen(t) : Object.values(x.f).join(' ')}</b>{rest && <small>{rest}</small>}
                <div class="sp-knoepfe">
                  <button type="button" class="klein" data-t="eigen-aendern" onClick={() => { setBei(x.id); setF(insFormular(e.felder, x.f)); setFehler(''); setOk(''); }}>Ändern</button>
                  <Sicher t="eigen-weg" frage="Diesen Eintrag löschen?" onJa={() => { save(d => { d.eigene[id] = (d.eigene[id] ?? []).filter(y => y.id !== x.id); }); if (bei === x.id) zu(); }}>Löschen</Sicher>
                </div></div></li>;
          })}</ol>
        </section>
      </div>}
  </Seite>;
}
