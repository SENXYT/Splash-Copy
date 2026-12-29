import { useEffect, useState } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, schwierigkeit, timer, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Art, Btn, cx, Fit, Namen, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf } from '../../ui/kit';
import { pakete, type Begriff } from './inhalt';
import './stil.css';

type Erg = 'richtig' | 'verboten' | 'weiter';
interface Zeile { w: string; erg: Erg; rater?: string }
interface S {
  phase: 'teams' | 'bereit' | 'zug' | 'bilanz' | 'runde';
  /** Bei "Jeder für sich" ist jede Person ein eigenes Team */
  teams: string[][]; solo: boolean; dran: number;
  frei: number; karte: Begriff | null; kat: string; protokoll: Zeile[]; wer: boolean;
}
export const TEAMS = ['Rot', 'Gelb', 'Rosa', 'Blau'];
const teamName = (i: number) => 'Team ' + TEAMS[i];
const erklaert = (g: G<S, Begriff>) => { const t = g.state.teams[g.state.dran]; return t[(g.runde - 1) % t.length]; };
const verteilen = (g: G<S, Begriff>, n: number) => { const t: string[][] = Array.from({ length: n }, () => []); g.shuffle(g.players).forEach((p, i) => t[i % n].push(p.id)); return t; };
const ERG: Record<Erg, string> = { richtig: '+1', verboten: '−1', weiter: '0' };

function Klebeband({ klasse }: { klasse?: string }) {
  return <svg class={cx('g-verboten-mund', klasse)} viewBox="0 0 200 120" aria-hidden="true">
    <path fill="var(--rot)" d="M14 62c28-40 58-34 86-18 28-16 58-22 86 18-26 34-54 46-86 46S40 96 14 62z" />
    <path fill="var(--k)" d="M28 62c40-10 104-10 144 0-40 20-104 20-144 0z" />
    {[1, -1].map((r, i) => <g key={i} transform={`rotate(${r * 24} 100 62)`}><g class={'g-verboten-band b' + i}><path fill="var(--gelb)" d="M4 45l8 5-7 6 7 6-8 7 7 7h178l-6-7 9-6-8-7 8-5-6-6z" /><path stroke="var(--k)" stroke-width="4" stroke-dasharray="3 14" d="M22 62h156" /></g></g>)}
  </svg>;
}
function TeamWahl({ g }: { g: G<S, Begriff> }) {
  const s = g.state, ok = s.teams.every(t => t.length >= 2);
  const von = (id: string) => s.teams.findIndex(t => t.includes(id));
  const um = (id: string) => { g.sfx('klick'); const neu = (von(id) + 1) % s.teams.length; g.set({ teams: s.teams.map((t, i) => i === neu ? [...t, id] : t.filter(x => x !== id)) }); };
  return <Screen titel="Wer gehört wohin?" klasse="g-verboten" fuss={<><Btn t="teams-ok" disabled={!ok} onClick={() => g.set({ phase: 'bereit' })}>{ok ? 'Teams stehen' : 'Jedes Team braucht zwei'}</Btn><Btn art="neben" t="mischen" onClick={() => g.set({ teams: verteilen(g, s.teams.length) })}>Neu mischen</Btn></>}>
    <p class="gro">Tippt auf einen Namen, um das Team zu wechseln.</p>
    <div class="g-verboten-zahl">{s.teams.map((t, i) => <span key={i} class={'g-verboten-t' + i}>{TEAMS[i]} <b class="ziff">{t.length}</b></span>)}</div>
    <div class={cx('g-verboten-leute', g.players.length > 8 && 'viele')}>{g.players.map(p => <button type="button" key={p.id} data-t="spieler-team" data-id={p.id} data-team={von(p.id)} class={'g-verboten-t' + von(p.id)} onClick={() => um(p.id)}><span class="h">{p.name}</span><small>{TEAMS[von(p.id)]}</small></button>)}</div>
  </Screen>;
}
function Stand({ g }: { g: G<S, Begriff> }) {
  return <div class="g-verboten-stand">{g.state.teams.map((t, i) => <div key={i} class={cx('g-verboten-t' + i, i === g.state.dran && 'an')}><span>{TEAMS[i]}</span><b class="ziff" data-t="teamstand">{g.scores[t[0]] ?? 0}</b></div>)}</div>;
}
function Bereit({ g, los }: { g: G<S, Begriff>; los: () => void }) {
  const s = g.state, wer = erklaert(g), n = s.teams.length;
  const gegner = s.solo ? g.name(s.teams[(s.dran + 1) % n][0]) : teamName((s.dran + 1) % n);
  return <Screen ton="farbe" titel={s.solo ? `Runde ${g.runde} · ${s.dran + 1} von ${n}` : `Runde ${g.runde} · ${teamName(s.dran)}`} klasse="g-verboten" fuss={<Btn t="start" onClick={los}>Karte aufdecken und los</Btn>}>
    <div><span class="nur">Erklärende Person</span><span data-t="erklaerer"><Fit max={170}>{g.name(wer)}</Fit></span></div>
    <p class="gro">Nimm das Gerät. {s.solo ? `${gegner} schaut mit und passt auf. Alle anderen raten.` : `Jemand von ${gegner} schaut mit und passt auf. Dein Team rät.`}</p>
    {!s.solo && <Stand g={g} />}
    <Art id="verboten" klasse="g-verboten-bild" />
  </Screen>;
}
function Zug({ g, offen, setOffen }: { g: G<S, Begriff>; offen: boolean; setOffen: (b: boolean) => void }) {
  const s = g.state, k = s.karte!, [blitz, setBlitz] = useState(0);
  const u = useUhr(g, `zug-${s.dran}`, g.settings.timer, {
    auto: true,
    onEnde: () => { g.sfx('zeitUm'); g.buzz([80, 40, 80]); g.set(x => ({ phase: 'bilanz', wer: false, protokoll: [...x.protokoll, { w: x.karte!.w, erg: 'weiter' }] })); },
  });
  // Nach Schließen und Fortsetzen: Uhr steht, Karte bleibt verdeckt
  useEffect(() => { if (!offen) u.stop(); }, []);
  const naechste = (erg: Erg, rater?: string) => {
    const [n] = g.draw(1, t => t.w !== s.karte!.w && !s.protokoll.some(z => z.w === t.w));
    g.set(x => ({ protokoll: [...x.protokoll, { w: x.karte!.w, erg, rater }], karte: n.v, kat: n.paket, wer: false, frei: erg === 'weiter' ? x.frei - 1 : x.frei }));
  };
  const treffer = s.protokoll.filter(z => z.erg === 'richtig').length - s.protokoll.filter(z => z.erg === 'verboten').length;
  if (!offen) return <Screen ton="farbe" mitte titel="Pause mitten im Zug" klasse="g-verboten" fuss={<Btn t="karte-zeigen" onClick={() => { setOffen(true); if (!s.wer) u.start(); }}>Karte wieder zeigen</Btn>}>
    <div><span class="nur">Gerät an</span><Fit max={170}>{g.name(erklaert(g))}</Fit></div><p class="gro">Die Ratenden schauen weg.</p></Screen>;
  if (s.wer) return <Screen titel="Wer hat es erraten?" klasse="g-verboten" fuss={<Btn art="neben" t="doch-nicht" onClick={() => { g.set({ wer: false }); u.start(); }}>Doch niemand</Btn>}>
    <Namen players={g.players.filter(p => p.id !== erklaert(g) && p.id !== s.teams[(s.dran + 1) % s.teams.length][0])} onPick={id => { g.sfx('richtig'); naechste('richtig', id); u.start(); }} />
  </Screen>;
  return <Screen titel={<span class="g-verboten-kopf"><span>{g.name(erklaert(g))}</span><span class="ziff" data-t="zwischen">{treffer > 0 ? '+' : ''}{treffer}</span></span>} klasse="g-verboten" fuss={<>
    <Btn klasse="g-verboten-ja" t="richtig" onClick={() => { if (s.solo) { u.stop(); g.set({ wer: true }); } else { g.sfx('richtig'); naechste('richtig'); } }}>Richtig</Btn>
    <Btn t="verboten" onClick={() => { g.sfx('buzzer'); g.buzz(200); setBlitz(b => b + 1); naechste('verboten'); }}>Verboten!</Btn>
    <Btn art="neben" t="passen" disabled={s.frei <= 0} onClick={() => naechste('weiter')}>Weiter ({s.frei})</Btn></>}>
    <UhrAnzeige u={u} klein />
    <div class="g-verboten-karte">
      <div class="g-verboten-wort"><span class="etikett">{s.kat}</span><span data-t="begriff"><Fit max={110} min={30}>{k.w}</Fit></span></div>
      <ul data-t="tabu">{k.v.map(w => <li key={w} class="h">{w}</li>)}</ul>
    </div>
    {blitz > 0 && <div class="g-verboten-blitz" key={blitz} data-frei><Klebeband /></div>}
  </Screen>;
}
function Bilanz({ g }: { g: G<S, Begriff> }) {
  const s = g.state, wer = erklaert(g), [frage, setFrage] = useState<number | null>(null);
  const netto = s.protokoll.filter(z => z.erg === 'richtig').length - s.protokoll.filter(z => z.erg === 'verboten').length;
  useEffect(() => { const t = setTimeout(() => { g.sfx('boom'); g.buzz(60); }, 380); return () => clearTimeout(t); }, []);
  const setze = (i: number, erg: Erg, rater?: string) => g.set({ protokoll: s.protokoll.map((z, j) => j === i ? { w: z.w, erg, rater } : z) });
  const drehen = (i: number) => {
    g.sfx('klick'); const e = s.protokoll[i].erg;
    if (e === 'richtig') setze(i, 'verboten'); else if (e === 'verboten') setze(i, 'weiter'); else if (s.solo) setFrage(i); else setze(i, 'richtig');
  };
  const vergeben = () => {
    const p: Record<string, number> = {}, plus = (id: string, n: number) => { p[id] = (p[id] ?? 0) + n; };
    s.teams[s.dran].forEach(id => plus(id, netto));
    if (s.solo) s.protokoll.forEach(z => { if (z.erg === 'richtig' && z.rater) plus(z.rater, 1); });
    for (const [id, n] of Object.entries(p)) g.punkt(id, n);
    g.sfx('punkt');
    g.set(s.dran < s.teams.length - 1 ? { phase: 'bereit', dran: s.dran + 1, protokoll: [], karte: null } : { phase: 'runde', karte: null });
  };
  if (frage != null) return <Screen titel={`Wer hat „${s.protokoll[frage].w}“ erraten?`} klasse="g-verboten" fuss={<Btn art="neben" t="doch-nicht" onClick={() => setFrage(null)}>Doch niemand</Btn>}>
    <Namen players={g.players.filter(p => p.id !== wer && p.id !== s.teams[(s.dran + 1) % s.teams.length][0])} onPick={id => { setze(frage, 'richtig', id); setFrage(null); }} />
  </Screen>;
  return <Screen ton="farbe" titel="Zeit um" klasse="g-verboten" fuss={<Btn t="werten" onClick={vergeben}>Punkte vergeben</Btn>}>
    <div class="g-verboten-aus">
      <Klebeband />
      <div><span class="nur">{s.solo ? g.name(wer) : teamName(s.dran)}</span><b class="ziff" data-t="netto">{netto > 0 ? '+' : ''}{netto}</b></div>
    </div>
    <p>Falsch gezählt? Antippen ändert die Wertung.</p>
    <div class="g-verboten-liste">{s.protokoll.map((z, i) => <button type="button" key={i} data-t="zeile" data-erg={z.erg} onClick={() => drehen(i)}>
      <span>{z.w}{z.rater && <small>{g.name(z.rater)}</small>}</span><b class="ziff">{ERG[z.erg]}</b></button>)}</div>
  </Screen>;
}
function RundenEnde({ g }: { g: G<S, Begriff> }) {
  return <Screen titel={`Runde ${g.runde} ist durch`} klasse="g-verboten" fuss={<WeiterKnopf g={g} />}>
    {!g.state.solo && <Stand g={g} />}<Rundenpunkte g={g} /></Screen>;
}
const spiel: GameModule<S, Begriff> = {
  settings: [
    { key: 'teams', label: 'Teams', hilfe: 'Mit weniger als 4 Leuten spielt jeder für sich.', typ: 'wahl', std: 2, optionen: [{ wert: 2, label: '2 Teams' }, { wert: 3, label: '3 Teams' }, { wert: 4, label: '4 Teams' }, { wert: 0, label: 'Jeder für sich' }] },
    timer(60, 20, 180, 10),
    { key: 'wechsel', label: 'Freie Wechsel', hilfe: 'So oft darf man pro Zug einen Begriff überspringen.', typ: 'zahl', std: 3, min: 0, max: 10, schritt: 1 },
    runden(3), ziel(0, 100, 5), schwierigkeit(),
  ],
  regeln: ['Eine Person erklärt den großen Begriff. Er selbst, Teile davon und die fünf Wörter darunter sind tabu.', 'Das eigene Team rät, jemand vom Gegnerteam schaut mit auf die Karte.', 'Jeder erratene Begriff bringt 1 Punkt. Rutscht ein verbotenes Wort raus, geht 1 Punkt weg.', 'Jedes Team ist pro Runde einmal dran, und im Team erklärt jedes Mal jemand anderes.', 'Jeder für sich: Wer richtig rät, bekommt 1 Punkt, die erklärende Person auch.'],
  pakete,
  eigene: {
    felder: [{ key: 'w', label: 'Begriff' }, { key: 'v', label: 'Verbotene Wörter', platzhalter: '5 Wörter, mit Komma getrennt' }],
    bauen: f => { const v = (f.v ?? '').split(',').map(x => x.trim()).filter(Boolean).slice(0, 5); return f.w?.trim() && v.length ? { w: f.w.trim(), v, d: 2 } : null; },
    zeigen: t => t.w,
  },
  start(g) {
    const alt = g.state as S | null;
    const n = g.players.length < 4 || !g.settings.teams ? 0 : Math.min(g.settings.teams, Math.floor(g.players.length / 2));
    const teams = alt?.teams ?? (n ? verteilen(g, n) : g.shuffle(g.players).map(p => [p.id]));
    return { phase: !alt && n ? 'teams' : 'bereit', teams, solo: alt?.solo ?? !n, dran: 0, frei: 0, karte: null, kat: '', protokoll: [], wer: false };
  },
  View({ g }) {
    const s = g.state, [offen, setOffen] = useState(false);
    if (s.phase === 'teams') return <TeamWahl g={g} />;
    if (s.phase === 'bereit') return <Bereit g={g} los={() => { const [k] = g.draw(1); setOffen(true); g.set({ phase: 'zug', karte: k.v, kat: k.paket, protokoll: [], wer: false, frei: g.settings.wechsel }); }} />;
    if (s.phase === 'zug') return <Zug key={s.dran} g={g} offen={offen} setOffen={setOffen} />;
    if (s.phase === 'bilanz') return <Bilanz g={g} />;
    return <RundenEnde g={g} />;
  },
};
export default spiel;
