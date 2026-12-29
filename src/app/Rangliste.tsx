import { useState } from 'preact/hooks';
import { save, useDB, type Ergebnis } from '../core/store';
import { metaVon } from '../games/meta';
import { Fit } from '../ui/kit';
import { Seite } from './Seite';
import { Sicher } from './Spieler';
import './seiten.css';

export interface Rang { id: string; name: string; siege: number; rp: number; spiele: number; platz: number }
/** Siege, Rangpunkte (Platz 1/2/3 = 3/2/1) und gespielte Spiele je Person. Sortiert nach Rangpunkten, dann Siegen. */
export function berechne(verlauf: Ergebnis[], f: { game?: string; heute?: boolean } = {}, jetzt = Date.now()): Rang[] {
  const tag = new Date(jetzt).toDateString(), m = new Map<string, Rang>();
  for (const e of verlauf) {
    if ((f.game && e.game !== f.game) || (f.heute && new Date(e.am).toDateString() !== tag)) continue;
    for (const x of e.punkte) {
      const r = m.get(x.id) ?? { id: x.id, name: x.name, siege: 0, rp: 0, spiele: 0, platz: 0 };
      r.name = x.name; r.spiele++; r.rp += [0, 3, 2, 1][x.platz] ?? 0; if (x.platz === 1) r.siege++;
      m.set(x.id, r);
    }
  }
  const l = [...m.values()].sort((a, b) => b.rp - a.rp || b.siege - a.siege || a.name.localeCompare(b.name, 'de'));
  return l.map(x => ({ ...x, platz: l.findIndex(y => y.rp === x.rp && y.siege === x.siege) + 1 }));
}
const titel = (id: string) => metaVon(id)?.titel ?? id;
const datum = (am: number) => new Date(am).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

/** Die ersten drei Ränge als Stufen. Gleichstand teilt sich eine Stufe. */
function Treppchen({ l }: { l: Rang[] }) {
  const stufen = [...new Set(l.map(x => x.platz))].slice(0, 3).map(p => l.filter(x => x.platz === p));
  return <div class="rl-treppe" data-t="treppe">{stufen.map((s, i) => <div key={i} class={'rl-stufe s' + (i + 1)}>
    <b class="ziff">{s[0].platz}</b>
    <div class="rl-namen">{s.length > 3 ? <Fit max={i ? 56 : 90}>{`${s.length} gleichauf`}</Fit> : s.map(x => <Fit key={x.id} max={i ? (i > 1 ? 48 : 64) : 120} min={22}>{x.name}</Fit>)}
      <span>{s[0].rp} {s[0].rp === 1 ? 'Rangpunkt' : 'Rangpunkte'}</span></div>
  </div>)}</div>;
}

export function Rangliste() {
  const db = useDB(), [game, setGame] = useState(''), [heute, setHeute] = useState(false);
  const spiele = [...new Set(db.verlauf.map(e => e.game))];
  const name = (id: string, alt: string) => db.spieler.find(p => p.id === id)?.name ?? alt;
  const f = { game, heute }, l = berechne(db.verlauf, f).map(x => ({ ...x, name: name(x.id, x.name) }));
  const tag = new Date().toDateString();
  const letzte = db.verlauf.filter(e => (!game || e.game === game) && (!heute || new Date(e.am).toDateString() === tag)).slice(-10).reverse();
  if (!db.verlauf.length) return <Seite titel="Rangliste"><div class="rl-leer" data-t="rang-leer">
    <div class="rl-sockel" aria-hidden="true"><i>2</i><i>1</i><i>3</i></div>
    <h2 class="h gr">Noch steht keiner oben</h2><p class="gro">Spielt ein Spiel mit Punkten zu Ende. Dann kommt hier das Plakat.</p></div></Seite>;
  return <Seite titel="Rangliste">
    <div class="rl-filter">
      <div class="wahl" role="group" aria-label="Zeitraum">
        <button type="button" data-t="zeit-heute" aria-pressed={heute} onClick={() => setHeute(true)}>Heute</button>
        <button type="button" data-t="zeit-alles" aria-pressed={!heute} onClick={() => setHeute(false)}>Alles</button>
      </div>
      <div class="wahl" role="group" aria-label="Spiel">
        <button type="button" data-t="spiel-alle" aria-pressed={!game} onClick={() => setGame('')}>Alle Spiele</button>
        {spiele.map(s => <button type="button" key={s} data-t={'filter-' + s} aria-pressed={game === s} onClick={() => setGame(s)}>{titel(s)}</button>)}
      </div>
    </div>
    {!l.length ? <p class="rl-nix gro" data-t="rang-nix">Heute noch nichts gespielt. Unter „Alles“ liegt der Rest.</p> : <>
      <Treppchen l={l} />
      <div class="zwei">
        <section class="block"><h2 class="h">Alle</h2>
          <table class="tafel" data-t="rang-tabelle"><thead><tr><th>Platz</th><th>Name</th><th>Siege</th><th>Spiele</th><th>Punkte</th></tr></thead>
            <tbody>{l.map(x => <tr key={x.id} data-t="rang" data-name={x.name}><td class="ziff">{x.platz}</td><th>{x.name}</th><td class="ziff">{x.siege}</td><td class="ziff">{x.spiele}</td><td class="ziff gr1">{x.rp}</td></tr>)}</tbody></table>
          <p class="rl-regel">Platz 1 bringt 3 Rangpunkte, Platz 2 bringt 2, Platz 3 bringt 1.</p>
        </section>
        <section class="block"><h2 class="h">Zuletzt gespielt</h2>
          <ul class="rl-letzte">{letzte.map(e => <li key={e.am} data-t="letztes"><time class="ziff">{datum(e.am)}</time><b class="h">{titel(e.game)}</b><span>{e.punkte.filter(x => x.platz === 1).map(x => name(x.id, x.name)).join(', ')}</span></li>)}</ul>
        </section>
      </div>
    </>}
    <Sicher t="rang-reset" klasse="btn still breit" ja="Ja, alles auf null" frage="Die ganze Rangliste löschen? Das lässt sich nicht zurückholen." onJa={() => { save(d => { d.verlauf = []; }); setGame(''); setHeute(false); }}>Rangliste zurücksetzen</Sicher>
  </Seite>;
}
