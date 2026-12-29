import { useEffect, useState } from 'preact/hooks';
import type { G, GameModule, Player } from '../../core/types';
import { runden, timer, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Art, Btn, cx, Eingabe, Fit, Frage, Reihum, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf } from '../../ui/kit';
import { pakete, type Thema } from './inhalt';
import './stil.css';

interface S {
  phase: 'thema' | 'buehne' | 'wahl' | 'aufloesung'; thema: string; paket: string;
  /** die beiden Seiten: je eine Person oder ein Team */ seiten: string[][]; /** noch nicht drangewesen */ rest: string[];
  titel: string[]; i: number; stimmen: number[] | null; sieger: number[];
}
const zuGross = (n: number, teams: number) => teams && n >= 8 ? (n >= 12 ? 3 : 2) : 1;

/** Fair rotieren: erst alle einmal dran, dann von vorn. */
function ziehe(g: G<S, Thema>, k: number) {
  const ids = g.players.map(p => p.id);
  let rest = (g.state?.rest ?? g.shuffle(ids)).filter(i => ids.includes(i));
  let dran = rest.slice(0, k); rest = rest.slice(k);
  if (dran.length < k) {
    const neu = g.shuffle(ids.filter(i => !dran.includes(i)));
    const fehlt = k - dran.length;
    rest = g.shuffle([...neu.slice(fehlt), ...dran]); dran = [...dran, ...neu.slice(0, fehlt)];
  }
  return { dran: g.shuffle(dran), rest };
}

const namen = (g: G, ids: string[]) => ids.map(i => g.name(i));
const und = (l: string[]) => l.length > 1 ? l.slice(0, -1).join(', ') + ' und ' + l.at(-1) : l[0];
const Seite = ({ g, ids, max = 100 }: { g: G; ids: string[]; max?: number }) => <>{namen(g, ids).map(n => <Fit key={n} max={ids.length > 1 ? max * .42 : max}>{n}</Fit>)}</>;

function Platte({ children }: { children?: string }) {
  return <svg class="g-song-platte" viewBox="0 0 200 200" aria-hidden="true">
    <circle cx="100" cy="100" r="98" fill="var(--k)" />
    {[86, 76, 66, 56].map(r => <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#4a3d37" stroke-width="2" />)}
    <path d="M100 8a92 92 0 0 1 92 92h-30a62 62 0 0 0-62-62z" fill="#3a2e29" />
    <circle cx="100" cy="100" r="42" fill="var(--gelb)" /><path d="M58 100a42 42 0 0 0 84 0z" fill="var(--rot)" /><circle cx="100" cy="100" r="6" fill="var(--p)" />
    {children && <text x="100" y="86" text-anchor="middle" class="g-song-etikett">{children}</text>}
  </svg>;
}

function Vorstellung({ g }: { g: G<S, Thema> }) {
  const s = g.state, text = g.settings.eingabe === 1, i = s.titel.length, fertig = !text || i >= 2;
  return <Screen ton="farbe" klasse="g-song" titel={`Runde ${g.runde} · ${s.paket}`} fuss={fertig && <Btn t="weiter-song" onClick={() => g.set({ phase: g.settings.ansingen ? 'buehne' : 'wahl', i: 0 })}>{g.settings.ansingen ? 'Ab auf die Bühne' : 'Abstimmen'}</Btn>}>
    <Frage>{s.thema}</Frage>
    <div class="g-song-duell">
      {s.seiten.map((ids, x) => <div key={x} class={cx('g-song-seite', text && !fertig && x === i && 'dran')} data-t="seite">
        <Seite g={g} ids={ids} />{s.titel[x] && <p class="g-song-titel">{s.titel[x]}</p>}
      </div>).flatMap((e, x) => x ? [<span key="vs" class="h g-song-gegen">gegen</span>, e] : [e])}
    </div>
    {!fertig && <div class="g-song-eingabe" key={i}><p class="gro">{und(namen(g, s.seiten[i]))}: Welcher Song?</p><Eingabe platz="Song eintippen" max={60} okText="Eintragen" onOk={t => g.set(x => ({ titel: [...x.titel, t] }))} /></div>}
    {!text && <p class="gro">{s.seiten[0].length > 1 ? 'Jedes Team nennt laut einen Song.' : 'Beide nennen laut je einen Song.'}</p>}
  </Screen>;
}

function Buehne({ g }: { g: G<S, Thema> }) {
  const s = g.state, i = s.i, u = useUhr(g, 'plaedoyer-' + i, g.settings.ansingen || 20, { onEnde: () => g.sfx('zeitUm') });
  const weiter = () => g.set(i < 1 ? { i: i + 1 } : { phase: 'wahl' });
  return <Screen ton="farbe" klasse="g-song" mitte titel={`Plädoyer ${i + 1} von 2`} fuss={<>
    {!u.aus && <Btn t="uhr-los" onClick={() => u.run ? u.stop() : u.start()}>{u.run ? 'Anhalten' : 'Zeit starten'}</Btn>}
    <Btn art="neben" t="weiter-buehne" onClick={weiter}>{i < 1 ? 'Nächster' : 'Abstimmen'}</Btn></>}>
    <div key={i}><Seite g={g} ids={s.seiten[i]} max={160} />{s.titel[i] && <p class="g-song-titel">{s.titel[i]}</p>}</div>
    <p class="gro">Sing an, schwärm, flehe. Danach wird abgestimmt.</p>
    <UhrAnzeige u={u} />
  </Screen>;
}

/** Punkte: Sieger 2, bei geheimer Wahl plus 1 je Stimme, höchstens 3. Gleichstand: beide. */
function werten(g: G<S, Thema>, sieger: number[], stimmen: number[] | null) {
  g.set({ sieger, stimmen, phase: 'aufloesung' });
  for (const x of sieger) g.punkt(g.state.seiten[x], stimmen ? Math.min(3, 2 + stimmen[x]) : 2);
}
const SeitenKnopf = ({ g, x, an, onClick }: { g: G<S, Thema>; x: number; an?: boolean; onClick: () => void }) => {
  const s = g.state;
  return <button type="button" class="g-song-stimme" data-t={'stimme-' + x} aria-pressed={!!an} onClick={() => { g.sfx('klick'); onClick(); }}>
    <Seite g={g} ids={s.seiten[x]} max={90} />{s.titel[x] && <span class="g-song-titel">{s.titel[x]}</span>}
  </button>;
};
function Offen({ g }: { g: G<S, Thema> }) {
  const [w, setW] = useState<number[]>([]);
  return <Screen klasse="g-song" titel="Offene Wahl" fuss={<><Btn t="kueren" disabled={!w.length} onClick={() => werten(g, w, null)}>{w.length > 1 ? 'Beide küren' : 'Sieger küren'}</Btn>
    <Btn art="neben" t="gleichstand" onClick={() => setW([0, 1])}>Gleichstand</Btn></>}>
    <Frage klasse="g-song-klein">{g.state.thema}</Frage>
    <div class="g-song-wahl">{[0, 1].map(x => <SeitenKnopf key={x} g={g} x={x} an={w.includes(x)} onClick={() => setW([x])} />)}</div>
  </Screen>;
}
function Geheimwahl({ g }: { g: G<S, Thema> }) {
  const s = g.state, leute: Player[] = g.players.filter(p => !s.seiten.flat().includes(p.id));
  return <Reihum<number> g={g} k="stimmen" players={leute} art="song" titel="Geheime Wahl"
    onFertig={w => { const z = [0, 1].map(x => Object.values(w).filter(v => v === x).length); werten(g, [0, 1].filter(x => z[x] === Math.max(...z)), z); }}
    fragen={(_, fertig) => <Screen klasse="g-song" titel="Deine Stimme"><Frage klasse="g-song-klein">{s.thema}</Frage>
      <div class="g-song-wahl">{[0, 1].map(x => <SeitenKnopf key={x} g={g} x={x} onClick={() => fertig(x)} />)}</div></Screen>} />;
}

function Aufloesung({ g }: { g: G<S, Thema> }) {
  const s = g.state, gleich = s.sieger.length > 1, [liegt, setLiegt] = useState(false);
  useEffect(() => { g.sfx('trommel'); const t = setTimeout(() => { setLiegt(true); g.sfx('tusch'); g.buzz([60, 40, 120]); }, 1100); return () => clearTimeout(t); }, []);
  return <Screen ton="farbe" klasse="g-song g-song-aus" titel={gleich ? 'Gleichstand' : 'Der bessere Song kommt von'} fuss={<WeiterKnopf g={g} />}>
    <div class="g-song-spieler" data-t="sieger" data-da={liegt ? 1 : 0}>
      <Platte />
      <svg class="g-song-arm" viewBox="0 0 80 200" aria-hidden="true"><path d="M52 20v105l-26 44" fill="none" stroke="var(--p)" stroke-width="10" stroke-linejoin="round" /><path d="m12 160 26 14-12 22-26-14z" fill="var(--rot)" /><circle cx="52" cy="24" r="22" fill="var(--p)" /><circle cx="52" cy="24" r="9" fill="var(--k)" /></svg>
      <Art id="song" klasse="g-song-weg" />
    </div>
    <div class="g-song-sieger">{s.sieger.map(x => <div key={x}><Seite g={g} ids={s.seiten[x]} max={gleich ? 80 : 130} />{s.titel[x] && <p class="g-song-titel">{s.titel[x]}</p>}</div>)}</div>
    {s.stimmen && <p class="gro" data-t="stimmzahl">{`Ausgezählt: ${Math.max(...s.stimmen)} zu ${Math.min(...s.stimmen)} Stimmen.`}</p>}
    <Rundenpunkte g={g} />
  </Screen>;
}

const spiel: GameModule<S, Thema> = {
  settings: [
    { key: 'teams', label: 'Teams', hilfe: 'Ab 8 Leuten treten kleine Teams an', typ: 'schalter', std: 0 },
    { key: 'eingabe', label: 'Songs nennen', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Nur laut' }, { wert: 1, label: 'Eintippen' }] },
    { key: 'wahl', label: 'Abstimmung', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Offen' }, { wert: 1, label: 'Geheim' }] },
    { ...timer(20, 0, 60, 5, 'ansingen', 'Plädoyer'), hilfe: 'Ansingen oder werben', null: 'aus' }, runden(6, 30), ziel(),
  ],
  regeln: ['Ein Thema erscheint, und zwei ausgeloste Leute treten an.', 'Beide nennen je einen Song, der am besten passt. Kurz werben oder ansingen ist erlaubt.', 'Alle anderen stimmen ab, offen oder geheim.', 'Der Sieger bekommt 2 Punkte, bei geheimer Wahl 3. Bei Gleichstand gewinnen beide.'],
  pakete,
  eigene: { felder: [{ key: 't', label: 'Thema', platzhalter: 'Ein Song für ...' }], bauen: f => f.t?.trim() ? { t: f.t.trim(), d: 2 } : null, zeigen: x => x.t },
  start(g) {
    const [k] = g.draw(1), gr = zuGross(g.players.length, g.settings.teams), { dran, rest } = ziehe(g, gr * 2);
    return { phase: 'thema', thema: k.v.t, paket: k.paket, seiten: [dran.slice(0, gr), dran.slice(gr)], rest, titel: [], i: 0, stimmen: null, sieger: [] };
  },
  View({ g }) {
    const p = g.state.phase;
    if (p === 'thema') return <Vorstellung g={g} />;
    if (p === 'buehne') return <Buehne g={g} />;
    if (p === 'wahl') return g.settings.wahl ? <Geheimwahl g={g} /> : <Offen g={g} />;
    return <Aufloesung g={g} />;
  },
};
export default spiel;
