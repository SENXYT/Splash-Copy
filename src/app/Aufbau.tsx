import { useEffect, useState } from 'preact/hooks';
import type { GameModule, SettingDef } from '../core/types';
import { metaVon } from '../games/meta';
import { ladeSpiel } from '../games';
import { neuLaden } from './update';
import { save, uid, useDB } from '../core/store';
import { maxWert, werte } from '../core/settings';
import { allePakete, EIGENE, paketAn } from '../core/inhalte';
import { SAISON_NAME } from '../core/saison';
import { gespeichert, starten } from '../core/sitzung';
import { audio } from '../core/ton';
import { Art, Btn, cx, Fit } from '../ui/kit';
import { Seite } from './Seite';
import { ersetze, gehe } from './nav';

export function Regler({ s, v, n, on }: { s: SettingDef; v: number; n: number; on: (v: number) => void }) {
  const max = maxWert(s, n), min = s.min ?? 0, st = s.schritt ?? 1;
  return <div class="regler" data-t={'opt-' + s.key}><div><b>{s.label}</b>{s.hilfe && <small>{s.hilfe}</small>}</div>
    {s.typ === 'zahl' && <div class="stufen"><button type="button" aria-label={s.label + ' weniger'} data-t={'minus-' + s.key} disabled={v <= min} onClick={() => on(Math.max(min, v - st))}>−</button><output class="ziff">{v === 0 && s.null ? s.null : v}{!(v === 0 && s.null) && s.einheit ? <small>{s.einheit}</small> : null}</output><button type="button" aria-label={s.label + ' mehr'} data-t={'plus-' + s.key} disabled={v >= max} onClick={() => on(Math.min(max, v + st))}>+</button></div>}
    {s.typ === 'schalter' && <button type="button" class="schalter" role="switch" aria-checked={!!v} aria-label={s.label} data-t={'schalter-' + s.key} onClick={() => on(v ? 0 : 1)}><i />{v ? 'An' : 'Aus'}</button>}
    {s.typ === 'wahl' && <div class="wahl">{s.optionen!.map(o => <button type="button" key={o.wert} aria-pressed={v === o.wert} data-t={`wahl-${s.key}-${o.wert}`} onClick={() => on(o.wert)}>{o.label}</button>)}</div>}
  </div>;
}
/** Mitspieler an- und abwählen, neue anlegen. Auch auf der Spieler-Seite benutzt. */
export function Mitspieler() {
  const db = useDB(), [n, setN] = useState(''), [fehler, setF] = useState('');
  const neu = () => {
    const name = n.trim().replace(/\s+/g, ' '); if (!name) return;
    const da = db.spieler.find(p => p.name.toLowerCase() === name.toLowerCase());
    if (!(da && db.dabei.includes(da.id)) && db.dabei.length >= 20) return setF('Mehr als 20 passen nicht ans Gerät.');
    if (da) { if (db.dabei.includes(da.id)) return setF(`${da.name} ist schon dabei.`); save(d => { d.dabei = [...d.dabei, da.id]; }); }
    else { const p = { id: uid(), name }; save(d => { d.spieler = [...d.spieler, p]; d.dabei = [...d.dabei, p.id]; }); }
    setN(''); setF('');
  };
  const tip = (id: string) => { const an = db.dabei.includes(id); if (!an && db.dabei.length >= 20) return setF('Mehr als 20 passen nicht ans Gerät.'); setF(''); save(d => { d.dabei = an ? d.dabei.filter(x => x !== id) : [...d.dabei, id]; }); };
  return <div class="mitspieler">
    <form onSubmit={e => { e.preventDefault(); neu(); }}><input class="feld" value={n} maxLength={14} placeholder="Name eintragen" aria-label="Name eintragen" data-t="neuer-name" autoComplete="off" onInput={e => { setN(e.currentTarget.value); setF(''); }} /><button class="btn haupt" data-t="name-dazu" disabled={!n.trim()}>Dazu</button></form>
    {fehler && <p class="fehler" role="alert">{fehler}</p>}
    <div class="namens">{db.spieler.map(p => <button type="button" key={p.id} aria-pressed={db.dabei.includes(p.id)} data-t="spieler" onClick={() => tip(p.id)}>{p.name}</button>)}</div>
  </div>;
}
export function Aufbau({ id }: { id: string }) {
  const db = useDB(), m = metaVon(id), [mod, setMod] = useState<GameModule | null>(null), [err, setErr] = useState(false), [frage, setFrage] = useState(false);
  useEffect(() => { ladeSpiel(id).then(setMod, () => { if (!neuLaden()) setErr(true); }); }, [id]);
  const leute = db.dabei.map(i => db.spieler.find(p => p.id === i)!).filter(Boolean), n = leute.length;
  if (err) return <Seite titel={m.titel}><p>Dieses Spiel lässt sich gerade nicht öffnen. Starte die App neu.</p></Seite>;
  if (!mod) return <Seite titel={m.titel}><p>Lädt</p></Seite>;
  const w = werte(mod.settings, db.spielOpt[id], n || 5), setze = (k: string, v: number) => save(d => { d.spielOpt[id] = { ...d.spielOpt[id], [k]: v }; });
  const pak = allePakete(id, mod), an = pak.filter(p => paketAn(id, p)), zahl = an.reduce((a, p) => a + p.items.length, 0);
  const los = () => { audio(); starten(id, mod, leute, w); ersetze({ s: 'spiel' }); };
  const fehlt = n < m.min ? (n ? `Noch ${m.min - n} ${m.min - n === 1 ? 'Person' : 'Leute'}, dann geht es los` : `Ab ${m.min} Leuten`) : n > m.max ? `Höchstens ${m.max} Leute` : '';
  return <Seite titel="" fuss={fehlt ? <Btn t="los" disabled onClick={() => {}}>{fehlt}</Btn> : <Btn t="los" onClick={() => gespeichert() ? setFrage(true) : los()}>Mit {n} starten</Btn>}>
    <div class="held" style={{ '--c': m.c, '--ci': m.i, '--cr': m.r } as any}><Fit max={200}>{m.titel}</Fit><p>{m.text}</p><Art id={id} /></div>
    <section class="block"><h2 class="h">So geht’s</h2><ol class="regeln">{mod.regeln.map((r, i) => <li key={i}>{r}</li>)}</ol></section>
    <section class="block"><h2 class="h">Wer spielt mit?</h2><Mitspieler /></section>
    {mod.settings.length > 0 && <section class="block"><h2 class="h">Einstellen</h2>{mod.settings.map(s => <Regler key={s.key} s={s} v={w[s.key]} n={n || 5} on={v => setze(s.key, v)} />)}</section>}
    {pak.length > 0 && <section class="block"><h2 class="h">Kategorien</h2><p>{an.length ? `${zahl} Inhalte an` : 'Nichts gewählt, es wird aus allem gezogen.'}</p><div class="pakete">{pak.map(p => { const x = paketAn(id, p); return <button type="button" key={p.id} class={cx(p.saison && 'saison', p.id === EIGENE && 'eigen')} aria-pressed={x} data-t={'paket-' + p.id} onClick={() => save(d => { d.pakete[id] = { ...d.pakete[id], [p.id]: !x }; })}>{p.name}<small>{p.saison ? SAISON_NAME[p.saison] + ', ' : ''}{p.items.length}</small></button>; })}</div></section>}
    {mod.eigene && <button type="button" class="btn still breit" data-t="zu-eigene" onClick={() => gehe({ s: 'eigene', id })}>Eigene Inhalte schreiben</button>}
    {frage && <div class="decke fest"><h2 class="h gr">Altes Spiel aufgeben?</h2><p>Es läuft noch eine Runde {metaVon(gespeichert()?.gameId ?? '')?.titel}. Wenn du jetzt startest, ist sie weg.</p><Btn t="ueberschreiben" onClick={los}>Neu starten</Btn><Btn art="neben" t="altes" onClick={() => ersetze({ s: 'spiel' })}>Altes weiterspielen</Btn><Btn art="still" onClick={() => setFrage(false)}>Abbrechen</Btn></div>}
  </Seite>;
}
