import { useState } from 'preact/hooks';
import { save, uid, useDB, type Begegnung } from '../core/store';
import type { Player } from '../core/types';
import { sfx } from '../core/ton';
import { Fit } from '../ui/kit';
import { gehe } from './nav';
import { Seite } from './Seite';
import { Sicher, Umbenennen } from './Spieler';
import './seiten.css';

type Stand = [number, number];
/** Genau richtig 3, richtige Tordifferenz oder richtiges Unentschieden 2, richtiger Sieger 1, sonst 0 */
export function tippPunkte(tipp: Stand, tore: Stand): number {
  if (tipp[0] === tore[0] && tipp[1] === tore[1]) return 3;
  const a = tipp[0] - tipp[1], b = tore[0] - tore[1];
  if (a === b) return 2;
  return Math.sign(a) === Math.sign(b) ? 1 : 0;
}
/** Zwei große Zahlen mit Plus und Minus */
function Tafel({ a, b, std = [0, 0], knopf, onOk }: { a: string; b: string; std?: Stand; knopf: string; onOk: (s: Stand) => void }) {
  const [v, setV] = useState<Stand>(std);
  const setze = (i: number, n: number) => { const r: Stand = [...v]; r[i] = Math.max(0, Math.min(999, Math.floor(n) || 0)); setV(r); };
  return <form class="tp-eingabe" onSubmit={e => { e.preventDefault(); onOk(v); }}>
    <div class="tp-seiten">{[a, b].map((team, i) => <div key={i} class="tp-seite">
      <span class="h">{team}</span>
      <button type="button" data-t={'mehr-' + i} aria-label={team + ' mehr'} onClick={() => { sfx('klick'); setze(i, v[i] + 1); }}>+</button>
      <input class="ziff" inputMode="numeric" data-t={'stand-' + i} aria-label={'Stand ' + team} value={v[i]} onFocus={e => e.currentTarget.select()} onInput={e => setze(i, Number(e.currentTarget.value.replace(/\D/g, '')))} />
      <button type="button" data-t={'weniger-' + i} aria-label={team + ' weniger'} disabled={!v[i]} onClick={() => { sfx('klick'); setze(i, v[i] - 1); }}>−</button>
    </div>)}</div>
    <button class="btn haupt" data-t="stand-ok">{knopf}</button>
  </form>;
}
/** Verdeckt reihum tippen: erst die Übergabe, dann die Eingabe */
function Abgabe({ s, leute, onTipp, onZu }: { s: Begegnung; leute: Player[]; onTipp: (id: string, t: Stand) => void; onZu: () => void }) {
  const [i, setI] = useState(0), [ich, setIch] = useState(false), p = leute[i];
  return <div class="decke fest tp-decke" data-t="abgabe">
    {!ich ? <><span class="nur">Gib das Gerät an</span><Fit max={150}>{p.name}</Fit><p>Alle anderen schauen weg.</p><button type="button" class="btn haupt" data-t="ichbins" onClick={() => setIch(true)}>Ich bin’s</button></>
      : <><p class="h tp-wer">{p.name} tippt</p><Tafel key={p.id} a={s.a} b={s.b} knopf="Tipp speichern" onOk={t => { onTipp(p.id, t); setIch(false); if (i < leute.length - 1) setI(i + 1); else onZu(); }} /></>}
    <button type="button" class="btn still" data-t="abgabe-zu" onClick={onZu}>Aufhören</button>
  </div>;
}
function Spiel({ rid, s }: { rid: string; s: Begegnung }) {
  const db = useDB(), [wer, setWer] = useState<Player[] | null>(null), [erg, setErg] = useState(false);
  const aendern = (f: (x: Begegnung) => void) => save(d => { const x = d.tipp.runden.find(r => r.id === rid)?.spiele.find(y => y.id === s.id); if (x) f(x); });
  const find = (i: string) => db.spieler.find(p => p.id === i)!;
  const dabei = db.dabei.map(find).filter(Boolean), getippt = Object.keys(s.tipps).map(find).filter(Boolean);
  const leute = [...dabei, ...getippt.filter(p => !db.dabei.includes(p.id))];
  const fehlen = dabei.filter(p => !s.tipps[p.id]);
  // Offen liegen die Tipps erst, wenn alle getippt haben oder das Ergebnis steht
  const offen = !!s.tore || (dabei.length > 0 && !fehlen.length);
  return <article class={'tp-spiel' + (s.tore ? ' fertig' : '')} data-t="begegnung">
    <div class="tp-tafel"><span class="h">{s.a}</span><b class="ziff" data-t="ergebnis">{s.tore ? `${s.tore[0]}:${s.tore[1]}` : '-:-'}</b><span class="h">{s.b}</span></div>
    {!leute.length ? <p>Noch niemand da, der tippen kann. <button type="button" class="klein" onClick={() => gehe({ s: 'spieler' })}>Leute eintragen</button></p>
      : <ul class="tp-tipps">{leute.map(p => {
        const t = s.tipps[p.id];
        return <li key={p.id} data-t="tipp" data-name={p.name}><span class="nm">{p.name}</span>
          {offen ? <><span class="ziff">{t ? `${t[0]}:${t[1]}` : 'kein Tipp'}</span><b class="ziff">{s.tore ? '+' + (t ? tippPunkte(t, s.tore) : 0) : ''}</b></>
            : <><span>{t ? 'hat getippt' : ''}</span><button type="button" class="klein" data-t="tippen" aria-label={`${p.name}: ${t ? 'neu tippen' : 'tippen'}`} onClick={() => setWer([p])}>{t ? 'Neu' : 'Tippen'}</button></>}
        </li>;
      })}</ul>}
    {!offen && fehlen.length > 0 && <button type="button" class="btn haupt breit" data-t="reihum" onClick={() => setWer(fehlen)}>Reihum tippen ({fehlen.length})</button>}
    {erg ? <div class="tp-ergebnis"><p class="h">Wie ging es aus?</p><Tafel a={s.a} b={s.b} std={s.tore} knopf="Ergebnis eintragen" onOk={t => { aendern(x => { x.tore = t; }); setErg(false); sfx('tusch'); }} /><button type="button" class="klein" data-t="erg-ab" onClick={() => setErg(false)}>Abbrechen</button></div>
      : <div class="sp-knoepfe">
        <button type="button" class="ok" data-t="erg-auf" onClick={() => setErg(true)}>{s.tore ? 'Ergebnis ändern' : 'Ergebnis eintragen'}</button>
        <Sicher t="spiel-weg" frage={`${s.a} gegen ${s.b} löschen? Tipps und Punkte sind dann weg.`} onJa={() => save(d => { const r = d.tipp.runden.find(x => x.id === rid); if (r) r.spiele = r.spiele.filter(x => x.id !== s.id); })}>Löschen</Sicher>
      </div>}
    {wer && <Abgabe s={s} leute={wer} onZu={() => setWer(null)} onTipp={(id, t) => aendern(x => { if (!x.tore) x.tipps[id] = t; })} />}
  </article>;
}
function Paarung({ onOk }: { onOk: (a: string, b: string) => void }) {
  const [a, setA] = useState(''), [b, setB] = useState(''), x = a.trim(), y = b.trim();
  return <form class="tp-paarung" onSubmit={e => { e.preventDefault(); if (!x || !y) return; onOk(x, y); setA(''); setB(''); }}>
    <input class="feld" value={a} maxLength={24} placeholder="Team A" aria-label="Team A" data-t="team-a" autoComplete="off" onInput={e => setA(e.currentTarget.value)} />
    <span class="h">gegen</span>
    <input class="feld" value={b} maxLength={24} placeholder="Team B" aria-label="Team B" data-t="team-b" autoComplete="off" onInput={e => setB(e.currentTarget.value)} />
    <button class="btn haupt" data-t="paarung-ok" disabled={!x || !y}>Begegnung anlegen</button>
  </form>;
}

export function Tipp() {
  const db = useDB(), [wahl, setWahl] = useState('');
  const runden = db.tipp.runden, r = runden.find(x => x.id === wahl) ?? runden[runden.length - 1];
  const tabelle = !r ? [] : db.spieler.map(p => {
    const t = r.spiele.filter(s => s.tipps[p.id]);
    const pk = t.filter(s => s.tore).map(s => tippPunkte(s.tipps[p.id], s.tore!));
    return { ...p, n: t.length, voll: pk.filter(x => x === 3).length, p: pk.reduce((a, b) => a + b, 0) };
  }).filter(x => x.n).sort((a, b) => b.p - a.p || b.voll - a.voll);
  const platz = (x: { p: number }) => tabelle.findIndex(y => y.p === x.p) + 1;
  return <Seite titel="Tippspiel">
    {!r && <div class="tp-leer"><h2 class="h gr">Wer weiß, wie es ausgeht?</h2><p class="gro">Leg eine Runde an, zum Beispiel euer Kickerturnier. Alle tippen verdeckt, danach zählt das echte Ergebnis. Ohne Geld, nur für die Ehre.</p></div>}
    <section class="block">
      {runden.length > 0 && <div class="wahl tp-runden">{runden.map(x => <button type="button" key={x.id} data-t="runde" aria-pressed={x.id === r?.id} onClick={() => setWahl(x.id)}>{x.name}</button>)}</div>}
      <Umbenennen leeren max={24} platz="z. B. Kickerturnier" knopf="Runde anlegen" t="runde-neu"
        pruefen={s => runden.some(x => x.name.toLowerCase() === s.toLowerCase()) ? `Eine Runde „${s}“ gibt es schon.` : ''}
        onOk={s => { const id = uid(); save(d => { d.tipp.runden = [...d.tipp.runden, { id, name: s, spiele: [] }]; }); setWahl(id); }} />
    </section>
    {r && <div key={r.id}>
      <Fit max={110} klasse="tp-titel">{r.name}</Fit>
      <div class="zwei">
        <div>
          <Paarung onOk={(a, b) => save(d => { d.tipp.runden.find(x => x.id === r.id)?.spiele.push({ id: uid(), a, b, tipps: {} }); })} />
          {!r.spiele.length && <p class="sp-hinweis">Noch keine Begegnung. Wer spielt gegen wen?</p>}
          {[...r.spiele].reverse().sort((a, b) => Number(!!a.tore) - Number(!!b.tore)).map(s => <Spiel key={s.id} rid={r.id} s={s} />)}
        </div>
        <section class="block"><h2 class="h">Tabelle</h2>
          {tabelle.length ? <table class="tafel" data-t="tipp-tabelle"><thead><tr><th>Platz</th><th>Name</th><th>Tipps</th><th>Genau</th><th>Punkte</th></tr></thead>
            <tbody>{tabelle.map(x => <tr key={x.id} data-t="tzeile" data-name={x.name}><td class="ziff">{platz(x)}</td><th>{x.name}</th><td class="ziff">{x.n}</td><td class="ziff">{x.voll}</td><td class="ziff gr1">{x.p}</td></tr>)}</tbody></table>
            : <p>Sobald jemand tippt, steht er hier.</p>}
          <p class="rl-regel">Genau richtig 3 Punkte, richtige Differenz oder richtiges Unentschieden 2, nur der richtige Sieger 1.</p>
          <Sicher t="runde-weg" klasse="btn still breit" frage={`Runde „${r.name}“ mit allen Begegnungen löschen?`} onJa={() => { save(d => { d.tipp.runden = d.tipp.runden.filter(x => x.id !== r.id); }); setWahl(''); }}>Runde löschen</Sicher>
        </section>
      </div>
    </div>}
  </Seite>;
}
