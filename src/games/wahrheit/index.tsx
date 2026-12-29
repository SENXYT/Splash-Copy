import type { G, GameModule } from '../../core/types';
import { runden, schwierigkeit, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Btn, cx, Fit, Frage, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf } from '../../ui/kit';
import { pakete, type Aufgabe } from './inhalt';
import './stil.css';

/** Eine Runde ist ein Durchgang: folge = Reihenfolge, i = wer dran ist */
interface S { phase: 'wahl' | 'aufgabe' | 'bilanz'; folge: string[]; i: number; karte: (Aufgabe & { paket: string }) | null; getauscht: boolean; eben: { id: string; p: number } | null }
type Gg = G<S, Aufgabe>;
const WORT = { W: 'Wahrheit', P: 'Pflicht' } as const;

/** Wasserflasche, Deckel oben */
const Flasche = () => <svg viewBox="0 0 80 200" aria-hidden="true">
  <path fill="var(--gelb)" d="M27 2h26v20H27z" /><path fill="none" stroke="var(--k)" stroke-width="3" d="M34 4v16M40 4v16M46 4v16" />
  <path fill="#9fd6c2" d="M30 22h20v14c0 10 22 16 22 36v112c0 8-5 14-12 14H20c-7 0-12-6-12-14V72c0-20 22-26 22-36z" />
  <path fill="#2b59c3" d="M8 88c12-7 20 7 32 0s22-6 32 0v96c0 8-5 14-12 14H20c-7 0-12-6-12-14z" />
  <path fill="var(--p)" d="M8 108h64v46H8z" /><path fill="var(--rot)" d="M40 116c8 10 12 15 12 21a12 12 0 0 1-24 0c0-6 4-11 12-21z" />
  <path fill="var(--p)" opacity=".55" d="M17 70h7v30h-7zM17 162h7v24h-7z" />
</svg>;

function nehmen(g: Gg, typ: 'W' | 'P') { const [k] = g.draw(1, a => a.typ === typ); return { ...k.v, paket: k.paket }; }
function waehlen(g: Gg, typ: 'W' | 'P') { g.sfx('aufdecken'); g.set({ karte: nehmen(g, typ), getauscht: false, phase: 'aufgabe' }); }
/** Zug abschließen: Punkte vergeben und im selben Zug weiterrücken */
function fertig(g: Gg, geschafft: boolean) {
  const s = g.state, id = s.folge[s.i], p = geschafft ? (s.karte!.typ === 'P' ? 2 : 1) : 0;
  g.punkt(id, p); g.sfx(geschafft ? 'richtig' : 'falsch');
  const letzter = s.i >= s.folge.length - 1;
  g.set({ eben: { id, p }, karte: null, i: letzter ? s.i : s.i + 1, phase: letzter ? 'bilanz' : 'wahl' });
}
const kopf = (g: Gg) => `Durchgang ${g.runde} · ${g.state.i + 1} von ${g.state.folge.length}`;

function Wahl({ g }: { g: Gg }) {
  const s = g.state, zufall = g.settings.reihenfolge === 1;
  return <Screen ton="farbe" titel={kopf(g)} klasse={cx('g-wahrheit', zufall && 'zufall')} fuss={<>
    <Btn t="wahrheit" klasse="g-wahrheit-w" onClick={() => waehlen(g, 'W')}>Wahrheit</Btn>
    <Btn t="pflicht" onClick={() => waehlen(g, 'P')}>Pflicht</Btn>
    <Btn art="still" t="egal" onClick={() => waehlen(g, g.pick(['W', 'P'] as const))}>Zufall</Btn></>}>
    {s.eben && <p class="g-wahrheit-eben">{s.eben.p ? `${g.name(s.eben.id)} hat es geschafft: +${s.eben.p}` : `${g.name(s.eben.id)} hat gekniffen.`}</p>}
    <div class="g-wahrheit-dreh" key={s.i}><Flasche /></div>
    <div class="g-wahrheit-name" key={'n' + s.i} data-t="dran" data-id={s.folge[s.i]}><span class="nur">Die Flasche zeigt auf</span><Fit max={130}>{g.name(s.folge[s.i])}</Fit></div>
  </Screen>;
}
function Uhr({ g, sek }: { g: Gg; sek: number }) {
  const u = useUhr(g, `z-${g.state.i}-${g.state.getauscht ? 1 : 0}`, sek, { onEnde: () => { g.sfx('zeitUm'); g.buzz([80, 50, 80]); } });
  return <div class="g-wahrheit-uhr"><UhrAnzeige u={u} klein />{u.aus ? <b>Zeit ist um</b> : <button type="button" data-t="uhr-knopf" onClick={() => u.run ? u.stop() : u.start()}>{u.run ? 'Anhalten' : 'Uhr starten'}</button>}</div>;
}
function Karte({ g }: { g: Gg }) {
  const s = g.state, k = s.karte!, id = s.folge[s.i];
  return <Screen ton="farbe" titel={kopf(g)} klasse="g-wahrheit" fuss={<>
    <Btn t="geschafft" onClick={() => fertig(g, true)}>Geschafft +{k.typ === 'P' ? 2 : 1}</Btn>
    <Btn art="neben" t="gekniffen" onClick={() => fertig(g, false)}>Gekniffen</Btn>
    <Btn art="still" t="andere" disabled={s.getauscht} onClick={() => { g.sfx('aufdecken'); g.set({ karte: nehmen(g, k.typ), getauscht: true }); }}>{s.getauscht ? 'Schon getauscht' : 'Andere Aufgabe'}</Btn></>}>
    <div class="g-wahrheit-wer"><Fit max={80}>{g.name(id)}</Fit></div>
    <div class={cx('g-wahrheit-blase', k.typ === 'P' && 'pflicht')} key={k.t} data-t="aufgabe" data-typ={k.typ}>
      <span class="h art-typ">{WORT[k.typ]}</span>
      <Frage>{k.t}</Frage>
      <small>{k.paket}</small>
    </div>
    {!!k.zeit && <Uhr g={g} sek={k.zeit} />}
  </Screen>;
}
const spiel: GameModule<S, Aufgabe> = {
  settings: [
    { key: 'reihenfolge', label: 'Wer ist dran?', hilfe: 'Zufällig heißt: Niemand kommt zweimal, bevor alle dran waren.', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Reihum' }, { wert: 1, label: 'Zufällig' }] },
    { ...runden(2, 10), label: 'Durchgänge', hilfe: 'In jedem Durchgang ist jeder einmal dran.' }, ziel(0, 30, 1), schwierigkeit(),
  ],
  regeln: ['Die Flasche bestimmt, wer dran ist.', 'Du wählst Wahrheit, Pflicht oder lässt den Zufall entscheiden.', 'Geschafft bringt 1 Punkt bei Wahrheit und 2 Punkte bei Pflicht. Kneifen bringt nichts.', 'Einmal pro Zug darfst du die Aufgabe tauschen. Niemand muss etwas tun, das sich für ihn falsch anfühlt.'],
  pakete,
  eigene: {
    felder: [{ key: 'w', label: 'Wahrheit (Frage)', optional: true }, { key: 'p', label: 'oder Pflicht (Aufgabe)', optional: true }],
    bauen: f => f.w?.trim() ? { t: f.w.trim(), typ: 'W', d: 2 } : f.p?.trim() ? { t: f.p.trim(), typ: 'P', d: 2 } : null,
    zeigen: a => `${WORT[a.typ]}: ${a.t}`,
  },
  start(g) {
    const alle = g.players.map(p => p.id); let folge = alle;
    if (g.settings.reihenfolge === 1) {
      folge = g.shuffle(alle);
      /* nicht zweimal direkt nacheinander über die Durchgangsgrenze */
      const zuletzt = g.state?.folge.at(-1);
      if (folge[0] === zuletzt) folge = [...folge.slice(1), folge[0]];
    }
    return { phase: 'wahl', folge, i: 0, karte: null, getauscht: false, eben: null };
  },
  View({ g }) {
    const s = g.state;
    if (s.phase === 'wahl') return <Wahl g={g} />;
    if (s.phase === 'aufgabe') return <Karte g={g} />;
    return <Screen ton="dunkel" titel={`Durchgang ${g.runde} ist durch`} klasse="g-wahrheit" fuss={<WeiterKnopf g={g} text="Nächster Durchgang" />}>
      {s.eben && <p class="gro">{s.eben.p ? `${g.name(s.eben.id)} hat es geschafft: +${s.eben.p}` : `${g.name(s.eben.id)} hat gekniffen.`}</p>}
      <Fit max={110}>Zwischenstand</Fit>
      <Rundenpunkte g={g} />
    </Screen>;
  },
};
export default spiel;
