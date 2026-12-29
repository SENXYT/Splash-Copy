import { useMemo, useState } from 'preact/hooks';
import { META, type Meta } from '../games/meta';
import { useDB, save } from '../core/store';
import { gespeichert } from '../core/sitzung';
import { Art, cx } from '../ui/kit';
import { Logo } from '../ui/Logo';
import type { Stimmung } from '../core/types';
import { gehe } from './nav';

const STIMMUNG: Stimmung[] = ['Bluff', 'Tempo', 'Quiz', 'Ehrlich', 'Kreativ'];
const ZEIT = [{ n: 'Alle Längen', f: (_: number) => true }, { n: 'Bis 10 Min', f: (m: number) => m <= 10 }, { n: 'Ab 15 Min', f: (m: number) => m >= 15 }];
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function Stern({ an }: { an: boolean }) { return <svg viewBox="0 0 24 24"><path fill={an ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" d="m12 2.5 2.9 6.3 6.8.8-5 4.700 1.300 6.800-6-3.400-6 3.400 1.300-6.800-5-4.700 6.800-.8z" /></svg>; }

function Kachel({ m, fav }: { m: Meta; fav: boolean }) {
  return <article class={cx('akt', m.form)} style={{ '--c': m.c, '--ci': m.i, '--cr': m.r, '--w': m.w + '%' } as any}>
    <button type="button" class="akt-knopf" data-t={'spiel-' + m.id} onClick={() => gehe({ s: 'aufbau', id: m.id })}><span class="h">{m.titel}</span><span class="sub">{m.text}</span><span class="m">{m.minuten === 1 ? 'Sofort' : `${m.minuten} Min`}</span><Art id={m.id} /></button>
    <button type="button" class="fav" aria-pressed={fav} aria-label={`${m.titel} ${fav ? 'aus Favoriten entfernen' : 'als Favorit merken'}`} data-t={'fav-' + m.id} onClick={() => save(d => { d.favoriten = fav ? d.favoriten.filter(x => x !== m.id) : [...d.favoriten, m.id]; })}><Stern an={fav} /></button>
  </article>;
}
export function Start() {
  const db = useDB(), [q, setQ] = useState(''), [st, setSt] = useState<Stimmung | null>(null), [z, setZ] = useState(0), [nurFav, setFav] = useState(false), [leute, setLeute] = useState(0);
  const alt = useMemo(gespeichert, []), altM = alt && META.find(m => m.id === alt.gameId);
  const l = META.filter(m => (!st || m.stimmung.includes(st)) && ZEIT[z].f(m.minuten) && (!leute || (m.min <= leute && m.max >= leute)) && (!nurFav || db.favoriten.includes(m.id)) && norm(`${m.titel} ${m.text} ${m.suche} ${m.stimmung.join(' ')}`).includes(norm(q.trim())));
  const filter = !!(q || st || z || nurFav || leute);
  return <div class="start">
    <header class="titel"><Logo /><button type="button" class="wer" data-t="zu-spieler" onClick={() => gehe({ s: 'spieler' })}><b class="ziff">{db.dabei.length}</b><span>{db.dabei.length ? 'dabei' : 'Wer spielt?'}</span></button></header>
    {altM && <button type="button" class="weiter" data-t="fortsetzen" onClick={() => gehe({ s: 'spiel' })}><span class="h">Weiterspielen</span><span>{altM.titel}, Runde {alt!.runde}</span></button>}
    <nav class="leiste"><input value={q} data-t="suche" aria-label="Spiel suchen" placeholder="Suchen" onInput={e => setQ(e.currentTarget.value)} />
      <button type="button" aria-pressed={nurFav} data-t="nur-fav" onClick={() => setFav(!nurFav)}>Favoriten</button>
      {STIMMUNG.map(s => <button type="button" key={s} aria-pressed={st === s} data-t={'st-' + s} onClick={() => setSt(st === s ? null : s)}>{s}</button>)}
      <button type="button" aria-pressed={!!z} data-t="dauer" onClick={() => setZ((z + 1) % 3)}>{ZEIT[z].n}</button>
      <button type="button" aria-pressed={!!leute} data-t="leute" onClick={() => setLeute(v => v === 0 ? Math.max(3, db.dabei.length) : v >= 20 ? 0 : v < 6 ? v + 1 : v < 10 ? 10 : v < 15 ? 15 : 20)}>{leute ? `${leute} Leute` : 'Spielerzahl'}</button></nav>
    <main class="plakat" data-gefiltert={filter ? 1 : 0}>{l.map(m => <Kachel key={m.id} m={m} fav={db.favoriten.includes(m.id)} />)}{!l.length && <p class="leer">{nurFav && !db.favoriten.length ? 'Noch keine Favoriten. Tippe bei einem Spiel auf den Stern.' : 'Dazu gibt es kein Spiel. Nimm einen Filter raus.'}</p>}</main>
    <footer class="unten"><button type="button" data-t="zu-rangliste" onClick={() => gehe({ s: 'rangliste' })}>Rangliste</button><button type="button" data-t="zu-tipp" onClick={() => gehe({ s: 'tipp' })}>Tippspiel</button><button type="button" data-t="zu-spieler2" onClick={() => gehe({ s: 'spieler' })}>Spieler</button><button type="button" data-t="zu-einstellungen" onClick={() => gehe({ s: 'einstellungen' })}>Einstellungen</button></footer>
  </div>;
}
