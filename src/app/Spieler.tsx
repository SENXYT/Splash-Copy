import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { save, uid, useDB, type DB } from '../core/store';
import type { Player } from '../core/types';
import { Fit } from '../ui/kit';
import { Mitspieler } from './Aufbau';
import { Seite } from './Seite';
import './seiten.css';

const MAX = 20;
const sauber = (s: string) => s.trim().replace(/\s+/g, ' ');
const gleich = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Löschknopf mit Rückfrage an Ort und Stelle */
export function Sicher({ children, frage, ja = 'Ja, löschen', t, klasse = 'klein', onJa }: { children: ComponentChildren; frage: string; ja?: string; t: string; klasse?: string; onJa: () => void }) {
  const [auf, setAuf] = useState(false);
  if (!auf) return <button type="button" class={klasse} data-t={t} onClick={() => setAuf(true)}>{children}</button>;
  return <div class="sicher" role="alert"><p>{frage}</p><button type="button" class="ja" data-t={t + '-ja'} onClick={() => { setAuf(false); onJa(); }}>{ja}</button><button type="button" data-t={t + '-nein'} onClick={() => setAuf(false)}>Lieber nicht</button></div>;
}
/** Kleines Formular zum Umbenennen oder Anlegen. pruefen liefert eine Fehlermeldung oder ''. */
export function Umbenennen({ alt = '', max, platz, knopf, t, onOk, pruefen, onAb, leeren }: { alt?: string; max: number; platz: string; knopf: string; t: string; onOk: (s: string) => void; pruefen?: (s: string) => string; onAb?: () => void; leeren?: boolean }) {
  const [v, setV] = useState(alt), [fehler, setF] = useState('');
  return <form class="zeilenform" onSubmit={e => {
    e.preventDefault(); const s = sauber(v); if (!s) return;
    const f = pruefen?.(s) ?? ''; if (f) return setF(f);
    onOk(s); if (leeren) setV('');
  }}>
    <input class="feld" value={v} maxLength={max} placeholder={platz} aria-label={platz} data-t={t} autoComplete="off" onInput={e => { setV(e.currentTarget.value); setF(''); }} />
    <button class="ok" data-t={t + '-ok'} disabled={!sauber(v)}>{knopf}</button>
    {onAb && <button type="button" class="klein" data-t={t + '-ab'} onClick={onAb}>Abbrechen</button>}
    {fehler && <p class="fehler" role="alert">{fehler}</p>}
  </form>;
}

export function loeschen(d: DB, id: string) {
  d.spieler = d.spieler.filter(p => p.id !== id);
  d.dabei = d.dabei.filter(x => x !== id);
  d.gruppen = d.gruppen.map(g => ({ ...g, ids: g.ids.filter(x => x !== id) }));
  for (const r of d.tipp.runden) for (const s of r.spiele) delete s.tipps[id];
}

function Platz({ p, nr, anzahl, offen, setOffen }: { p: Player; nr: number; anzahl: number; offen: string; setOffen: (id: string) => void }) {
  const db = useDB(), auf = offen === p.id;
  const schieben = (r: number) => save(d => { const l = [...d.dabei], i = l.indexOf(p.id), j = i + r; if (i < 0 || j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; d.dabei = l; });
  return <li class={'sp-platz' + (nr ? '' : ' bank')} data-t="platz" data-name={p.name}>
    <span class="ziff sp-nr">{nr || ''}</span>
    <button type="button" class="sp-name" data-t="aendern" aria-expanded={auf} aria-label={p.name + ' ändern'} onClick={() => setOffen(auf ? '' : p.id)}><span class="h">{p.name}</span><small>{auf ? 'Zuklappen' : 'Ändern'}</small></button>
    {nr > 0 && <span class="sp-pfeile">
      <button type="button" data-t="hoch" aria-label={p.name + ' nach vorne'} disabled={nr === 1} onClick={() => schieben(-1)}><svg viewBox="0 0 24 24"><path fill="currentColor" d="m12 4 10 14H2z" /></svg></button>
      <button type="button" data-t="runter" aria-label={p.name + ' nach hinten'} disabled={nr === anzahl} onClick={() => schieben(1)}><svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 20 2 6h20z" /></svg></button>
    </span>}
    {auf && <div class="sp-mehr">
      <Umbenennen alt={p.name} max={14} platz="Neuer Name" knopf="Umbenennen" t="umbenennen"
        pruefen={s => db.spieler.some(x => x.id !== p.id && gleich(x.name, s)) ? `${s} gibt es schon.` : ''}
        onOk={s => { save(d => { d.spieler = d.spieler.map(x => x.id === p.id ? { ...x, name: s } : x); }); setOffen(''); }} />
      <Sicher t="spieler-weg" frage={`${p.name} ganz löschen? Tipps im Tippspiel gehen verloren, alte Ergebnisse behalten den Namen.`} onJa={() => { save(d => loeschen(d, p.id)); setOffen(''); }}>Löschen</Sicher>
    </div>}
  </li>;
}

function Gruppen() {
  const db = useDB(), [um, setUm] = useState(''), [da, setDa] = useState('');
  const vergeben = (s: string, id = '') => db.gruppen.some(g => g.id !== id && gleich(g.name, s)) ? `Eine Gruppe „${s}“ gibt es schon.` : '';
  return <section class="block"><h2 class="h">Gruppen</h2>
    {db.dabei.length ? <Umbenennen leeren max={24} platz="Gruppenname" knopf="Runde speichern" t="gruppe-neu" pruefen={vergeben}
      onOk={s => save(d => { d.gruppen = [...d.gruppen, { id: uid(), name: s, ids: [...d.dabei] }]; })} />
      : <p>Wähle zuerst Leute aus, dann kannst du die Runde als Gruppe speichern.</p>}
    {!db.gruppen.length && <p class="sp-hinweis">Noch keine Gruppe. Einmal speichern, beim nächsten Abend ein Tipp statt zehn.</p>}
    {db.gruppen.map(g => {
      const leute = g.ids.map(i => db.spieler.find(p => p.id === i)?.name).filter(Boolean);
      return <article class="sp-gruppe" key={g.id} data-t="gruppe" data-name={g.name}>
        <div class="sp-gkopf"><Fit max={56}>{g.name}</Fit><span class="ziff">{leute.length}</span></div>
        <p>{leute.join(', ') || 'Niemand mehr drin.'}</p>
        {um === g.id ? <Umbenennen alt={g.name} max={24} platz="Gruppenname" knopf="Umbenennen" t="gruppe-um" pruefen={s => vergeben(s, g.id)} onAb={() => setUm('')}
          onOk={s => { save(d => { d.gruppen = d.gruppen.map(x => x.id === g.id ? { ...x, name: s } : x); }); setUm(''); }} />
          : <div class="sp-knoepfe">
            <button type="button" class="ok" data-t="gruppe-laden" disabled={!leute.length} onClick={() => { save(d => { d.dabei = g.ids.filter(i => d.spieler.some(p => p.id === i)).slice(0, MAX); }); setDa(g.id); }}>Laden</button>
            <Sicher t="gruppe-ueber" ja="Ja, überschreiben" frage={`„${g.name}“ mit den ${db.dabei.length} von jetzt überschreiben?`} onJa={() => save(d => { if (d.dabei.length) d.gruppen = d.gruppen.map(x => x.id === g.id ? { ...x, ids: [...d.dabei] } : x); })}>Überschreiben</Sicher>
            <button type="button" class="klein" data-t="gruppe-umbenennen" onClick={() => setUm(g.id)}>Umbenennen</button>
            <Sicher t="gruppe-weg" frage={`Gruppe „${g.name}“ löschen? Die Leute bleiben.`} onJa={() => save(d => { d.gruppen = d.gruppen.filter(x => x.id !== g.id); })}>Löschen</Sicher>
          </div>}
        {da === g.id && <p class="sp-ok" role="status">Geladen.</p>}
      </article>;
    })}
  </section>;
}

export function Spieler() {
  const db = useDB(), [offen, setOffen] = useState('');
  const sitz = db.dabei.map(i => db.spieler.find(p => p.id === i)!).filter(Boolean), bank = db.spieler.filter(p => !db.dabei.includes(p.id)), n = sitz.length;
  return <Seite titel="Spieler">
    <div class="sp-zahl"><b class="ziff" data-t="anzahl">{n}</b><p class="h">{n === 1 ? 'Person am Tisch' : 'Leute am Tisch'}</p></div>
    <div class="zwei">
      <div>
        <section class="block"><h2 class="h">Wer ist da?</h2><Mitspieler />
          {db.spieler.length > 0 && <div class="sp-alle">
            <button type="button" class="btn still" data-t="alle-an" disabled={!bank.length || n >= MAX} onClick={() => save(d => { d.dabei = [...d.dabei, ...d.spieler.map(p => p.id).filter(i => !d.dabei.includes(i))].slice(0, MAX); })}>Alle dazu</button>
            <button type="button" class="btn still" data-t="alle-ab" disabled={!n} onClick={() => save(d => { d.dabei = []; })}>Alle raus</button>
          </div>}
        </section>
        <Gruppen />
      </div>
      <div>
        <section class="block"><h2 class="h">Sitzordnung</h2>
          {!db.spieler.length ? <p class="sp-hinweis">Der Tisch ist leer. Trag oben den ersten Namen ein.</p> : <p>So wandert das Gerät in den Spielen herum.</p>}
          {n > 0 && <ol class="sp-liste">{sitz.map((p, i) => <Platz key={p.id} p={p} nr={i + 1} anzahl={n} offen={offen} setOffen={setOffen} />)}</ol>}
          {bank.length > 0 && <><h3 class="h sp-bank">Auf der Bank</h3><ul class="sp-liste">{bank.map(p => <Platz key={p.id} p={p} nr={0} anzahl={n} offen={offen} setOffen={setOffen} />)}</ul></>}
        </section>
      </div>
    </div>
  </Seite>;
}
