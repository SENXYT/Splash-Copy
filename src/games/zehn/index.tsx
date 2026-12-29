import { useEffect, useState } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, ziel } from '../../core/settings';
import { Art, Btn, cx, Fit, Frage, Reihum, Rundenpunkte, Screen, Schnipsel, WeiterKnopf } from '../../ui/kit';
import { pakete } from './inhalt';
import './stil.css';

type Art_ = 'einzeln' | 'teams' | 'gemeinsam';
interface S { phase: 'geheim' | 'tippen' | 'aufloesung'; macke: string; paket: string; wer: string; art: Art_; teams: string[][] | null; wert: number; tipps: Record<string, number> }
const TEAMS = ['Team Blitz', 'Team Donner'];
export const punkteFuer = (tipp: number, wert: number) => tipp === wert ? 3 : Math.abs(tipp - wert) === 1 ? 1 : 0;

/** Wer tippt und unter welchem Schlüssel */
function gruppen(g: G<S, string>) {
  const s = g.state, andere = g.players.map(p => p.id).filter(i => i !== s.wer);
  if (s.art === 'einzeln') return andere.map(i => ({ k: i, name: g.name(i), ids: [i] }));
  if (s.art === 'gemeinsam') return [{ k: 'alle', name: 'Alle zusammen', ids: andere }];
  return s.teams!.map((t, i) => ({ k: 't' + i, name: TEAMS[i], ids: t.filter(x => x !== s.wer) })).filter(t => t.ids.length);
}
function abrechnen(g: G<S, string>, tipps: Record<string, number>) {
  g.set({ tipps, phase: 'aufloesung' });
  for (const x of gruppen(g)) g.punkt(x.ids, punkteFuer(tipps[x.k], g.state.wert));
}

/** Große Ziffernreihe 1 bis 10 */
function Ziffern({ g, titel, oben, okText, onOk }: { g: G<S, string>; titel: string; oben?: string; okText: string; onOk: (n: number) => void }) {
  const [v, setV] = useState(0);
  return <Screen ton="farbe" titel={titel} fuss={<Btn t="zahl-ok" disabled={!v} onClick={() => onOk(v)}>{v ? `${v} ${okText}` : 'Zahl antippen'}</Btn>}>
    <div class="g-zehn-satz">{oben && <span class="etikett">{oben}</span>}<span class="nur">10 von 10, aber …</span><Frage>{g.state.macke}</Frage></div>
    <div class="g-zehn-figur"><Art id="zehn" /></div>
    <div class="g-zehn-reihe">{Array.from({ length: 10 }, (_, i) => <button type="button" key={i} class="ziff" data-t={'z' + (i + 1)} aria-pressed={v === i + 1} onClick={() => { g.sfx('klick'); setV(i + 1); }}>{i + 1}</button>)}</div>
  </Screen>;
}

function Teamtipp({ g }: { g: G<S, string> }) {
  const l = gruppen(g), i = Math.min(g.ui('ti', 0), l.length - 1), x = l[i];
  return <Ziffern key={x.k} g={g} titel={x.name} oben={g.state.art === 'gemeinsam' ? `Alle außer ${g.name(g.state.wer)}` : x.ids.map(g.name).join(', ')} okText="festlegen" onOk={n => {
    const tipps = { ...g.state.tipps, [x.k]: n };
    if (i < l.length - 1) { g.set({ tipps }); g.setUi('ti', i + 1); } else abrechnen(g, tipps);
  }} />;
}

/** Die Zahl rattert von 10 herunter bis zum Wert, die Leuchtbalken gehen mit */
function Aufloesung({ g }: { g: G<S, string> }) {
  const s = g.state, [z, setZ] = useState(10), [da, setDa] = useState(false);
  useEffect(() => {
    let n = 10, t: ReturnType<typeof setTimeout>;
    const schritt = () => {
      if (n > s.wert) { n--; setZ(n); g.sfx('tick'); t = setTimeout(schritt, 130 + (10 - n) * 25); }
      else t = setTimeout(() => { setDa(true); g.sfx('tusch'); g.buzz([60, 40, 120]); }, 450);
    };
    t = setTimeout(schritt, 600); return () => clearTimeout(t);
  }, []);
  const l = gruppen(g);
  return <Screen titel={`${g.name(s.wer)} hat gewählt`} fuss={<WeiterKnopf g={g} />}>
    <div class={cx('g-zehn-automat', da && 'da')} data-t="automat" data-da={da ? 1 : 0}>
      <div class="g-zehn-balken">{Array.from({ length: 10 }, (_, i) => <i key={i} class={cx(i < z && 'an')} />)}</div>
      <b class="ziff" key={z} data-t="wert">{z}</b><span class="g-zehn-von h">{da ? 'von 10' : ''}</span>
      {da && <Schnipsel n={s.wert >= 8 ? 34 : 18} />}
    </div>
    {da && <>
      <p class="gro">10 von 10, aber {s.macke}</p>
      <div class={cx('g-zehn-tipps', l.length > 6 && 'viele')}>{l.map(x => { const p = punkteFuer(s.tipps[x.k], s.wert); return <div key={x.k} class={cx(p === 3 && 'treffer', p === 1 && 'knapp')}><span>{x.name}</span><b class="ziff">{s.tipps[x.k]}</b><em class="ziff">{p ? '+' + p : ''}</em></div>; })}</div>
      <Rundenpunkte g={g} /></>}
  </Screen>;
}

const spiel: GameModule<S, string> = {
  settings: [
    { key: 'modus', label: 'So wird getippt', hilfe: 'Automatisch: bis 6 Leute jeder für sich, ab 7 in zwei Teams.', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Automatisch' }, { wert: 1, label: 'Jeder einzeln' }, { wert: 2, label: 'Zwei Teams' }, { wert: 3, label: 'Eine Zahl für alle' }] },
    runden(6, 30), ziel(),
  ],
  regeln: ['Eine Person liest die Macke und gibt ihr geheim eine Note von 1 bis 10.', 'Alle anderen tippen, welche Zahl das war: jeder für sich, in zwei Teams oder gemeinsam.', 'Genau getroffen gibt 3 Punkte, eins daneben gibt 1.', 'Danach ist die nächste Person dran.'],
  pakete,
  eigene: { felder: [{ key: 'm', label: 'Macke', platzhalter: 'sie …' }], bauen: f => f.m?.trim() || null, zeigen: t => t },
  start(g) {
    const [k] = g.draw(1), n = g.players.length, m = g.settings.modus;
    const art: Art_ = m === 1 ? 'einzeln' : m === 2 ? 'teams' : m === 3 ? 'gemeinsam' : n <= 6 ? 'einzeln' : 'teams';
    let teams: string[][] | null = null;
    if (art === 'teams') { const l = g.state?.teams ? null : g.shuffle(g.players).map(p => p.id); teams = l ? [l.filter((_, i) => i % 2 === 0), l.filter((_, i) => i % 2 === 1)] : g.state.teams; }
    return { phase: 'geheim', macke: k.v, paket: k.paket, wer: g.players[(g.runde - 1) % n].id, art, teams, wert: 0, tipps: {} };
  },
  View({ g }) {
    const s = g.state, wer = g.players.find(p => p.id === s.wer)!;
    if (s.phase === 'geheim') return <Reihum<number> key="geheim" g={g} k="note" art="zehn" players={[wer]} titel="Geheime Note" hinweis="Nur du darfst gleich hinsehen."
      fragen={(_, fertig) => <Ziffern g={g} titel={`${wer.name}, deine Note`} okText="festlegen" onOk={fertig} />}
      onFertig={w => g.set({ wert: w[s.wer], phase: 'tippen' })} />;
    if (s.phase === 'tippen') {
      if (s.art !== 'einzeln') return <Teamtipp g={g} />;
      const andere = g.players.filter(p => p.id !== s.wer);
      return <Reihum<number> key="tipp" g={g} k="tipp" art="zehn" players={andere} titel="Tippen" hinweis={`Welche Note hat ${wer.name} vergeben?`}
        fragen={(p, fertig) => <Ziffern g={g} titel={`${p.name} tippt`} oben={`Was hat ${wer.name} gewählt?`} okText="tippen" onOk={fertig} />}
        onFertig={w => abrechnen(g, w)} />;
    }
    return <Aufloesung g={g} />;
  },
};
export default spiel;
