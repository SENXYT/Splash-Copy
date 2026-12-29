import { useEffect, useState } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, timer, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Art, Btn, cx, Fit, Frage, Reihum, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf } from '../../ui/kit';
import { pakete, type Auftrag } from './inhalt';
import { anzahlParteien, dran, GELD, nehmbar, PLAETZE, waehlbar } from './logik';
import { AUSHILFEN, MAERKTE, type Figur } from './markt';
import './stil.css';

interface Partei { name: string; farbe: string; leute: string[] }
interface S { phase: 'teams' | 'markt' | 'snake' | 'zeigen' | 'kuer' | 'geheim' | 'ergebnis'; titel: string; markt: string; offen: boolean; parteien: Partei[]; picks: number[][]; zeig: number; stimmen: number[]; sieger: number[] }

const TEAMS: [string, string][] = [['Rot', '#ff4b2b'], ['Gelb', '#ffd21f'], ['Blau', '#6f95ff'], ['Rosa', '#f29bb2'], ['Orange', '#ff8a1f'], ['Oliv', '#b9c23a'], ['Weiß', '#f4e9d2'], ['Braun', '#c98a45'], ['Grau', '#c9c6bf'], ['Türkis', '#46c9c0']];

/** Alle Karten der Runde: der Markt, im offenen Draft plus Aushilfen (sonst reicht es nicht für sechs). */
const karten = (s: S): Figur[] => s.offen ? [...MAERKTE[s.markt], ...AUSHILFEN] : MAERKTE[s.markt];
const summe = (k: Figur[], t: number[]) => t.reduce((a, i) => a + k[i].p, 0);
const solo = (p: Partei) => p.leute.length === 1;
const leute = (g: G, p: Partei) => p.leute.map(g.name).join(', ');
const ersteRunde = (s: S): S['phase'] => s.offen ? 'snake' : 'markt';

function Geld({ rest, gewaehlt, k }: { rest: number; gewaehlt: number[]; k: Figur[] }) {
  return <div class="g-draft-kasse">
    <div class="g-draft-rest"><b class="ziff" data-t="rest">{rest}</b><span>$ übrig</span></div>
    <ol>{Array.from({ length: PLAETZE }, (_, i) => { const x = gewaehlt[i] == null ? null : k[gewaehlt[i]]; return <li key={i} class={cx(x && 'voll')}>{x ? <><b class="ziff">{x.p} $</b><span>{x.n}</span></> : <span>frei</span>}</li>; })}</ol>
  </div>;
}
function Liste({ k, an, gewaehlt, weg, onPick }: { k: Figur[]; an: boolean[]; gewaehlt: number[]; weg?: (i: number) => Partei | undefined; onPick: (i: number) => void }) {
  return <div class="g-draft-liste">{k.map((f, i) => { const w = weg?.(i); return <button type="button" key={i} data-t="karte" data-i={i} aria-pressed={gewaehlt.includes(i)} disabled={!!w || (!an[i] && !gewaehlt.includes(i))} class={cx(w && 'weg')} onClick={() => onPick(i)}>
    <b class="ziff">{f.p}<small>$</small></b><span><strong>{f.n}</strong><em>{f.s}</em></span>{w && <i style={{ background: w.farbe }}>{w.name}</i>}</button>; })}</div>;
}

/** Freier Markt: eine Partei stellt geheim ihr Team zusammen */
function Einkauf({ s, partei, g, fertig }: { s: S; partei: Partei; g: G; fertig: (t: number[]) => void }) {
  const k = karten(s), [t, setT] = useState<number[]>([]);
  const an = waehlbar(k.map(f => f.p), t);
  return <Screen titel={solo(partei) ? partei.name : `${partei.name}: ${leute(g, partei)}`} klasse="g-draft-markt" fuss={<Btn t="fertig-team" disabled={t.length !== PLAETZE} onClick={() => fertig(t)}>{t.length === PLAETZE ? 'Team steht' : `Noch ${PLAETZE - t.length} wählen`}</Btn>}>
    <h2 class="h g-draft-auftrag">{s.titel}</h2>
    <Geld rest={GELD - summe(k, t)} gewaehlt={t} k={k} />
    <Liste k={k} an={an} gewaehlt={t} onPick={i => { g.sfx(t.includes(i) ? 'klick' : 'punkt'); setT(x => x.includes(i) ? x.filter(y => y !== i) : [...x, i]); }} />
  </Screen>;
}

/** Wer zuerst kommt: offen, in Schlangenreihenfolge */
function Schlange({ g }: { g: G<S, Auftrag> }) {
  const s = g.state, k = karten(s), zug = s.picks.flat().length, wer = dran(zug, s.parteien.length), p = s.parteien[wer];
  const [wahl, setWahl] = useState<number | null>(null);
  const an = nehmbar(k.map(f => f.p), s.picks, wer);
  const nehmen = () => {
    if (wahl == null || !an[wahl]) return;
    const picks = s.picks.map((t, i) => i === wer ? [...t, wahl] : t);
    g.sfx('punkt'); setWahl(null); g.set({ picks, phase: zug + 1 >= s.parteien.length * PLAETZE ? 'zeigen' : 'snake' });
  };
  return <Screen titel={`${p.name} wählt · Zug ${zug + 1} von ${s.parteien.length * PLAETZE}`} klasse="g-draft-markt" fuss={<Btn t="nehmen" disabled={wahl == null} onClick={nehmen}>{wahl == null ? 'Karte antippen' : `${k[wahl].n} nehmen`}</Btn>}>
    <h2 class="h g-draft-auftrag">{s.titel}</h2>
    <div class="g-draft-dran" style={{ '--t': p.farbe } as any}><span>Jetzt wählt</span><Fit max={70}>{p.name}</Fit>{!solo(p) && <small>{leute(g, p)}</small>}</div>
    <Geld rest={GELD - summe(k, s.picks[wer])} gewaehlt={s.picks[wer]} k={k} />
    <Liste k={k} an={an} gewaehlt={wahl == null ? [] : [wahl]} weg={i => s.parteien[s.picks.findIndex(t => t.includes(i))]} onPick={i => setWahl(x => x === i ? null : i)} />
  </Screen>;
}

function Mannschaft({ g, s, i, klasse }: { g: G; s: S; i: number; klasse?: string }) {
  const p = s.parteien[i], k = karten(s);
  return <div class={cx('g-draft-mannschaft', klasse)} style={{ '--t': p.farbe } as any}>
    <header><Fit max={130}>{p.name}</Fit>{!solo(p) && <p>{leute(g, p)}</p>}</header>
    <ul>{s.picks[i].map(x => <li key={x}><span><strong>{k[x].n}</strong><em>{k[x].s}</em></span><b class="ziff">{k[x].p} $</b></li>)}</ul>
  </div>;
}

function Zeigen({ g }: { g: G<S, Auftrag> }) {
  const s = g.state, i = s.zeig, mit = g.settings.timer > 0, letzte = i === s.parteien.length - 1;
  const u = useUhr(g, 'zeig-' + i, g.settings.timer || 30, { auto: mit, onEnde: () => g.sfx('zeitUm') });
  return <Screen titel={`Vorstellung ${i + 1} von ${s.parteien.length}`} fuss={<Btn t="weiter" onClick={() => g.set(letzte ? { phase: g.settings.kuer && s.parteien.length > 2 ? 'geheim' : 'kuer' } : { zeig: i + 1 })}>{letzte ? 'Zur Kür' : 'Nächstes Team'}</Btn>}>
    <div class="g-draft-pitch"><p class="gro">{s.titel}: Warum ausgerechnet ihr?</p>{mit && <UhrAnzeige u={u} klein />}</div>
    <Mannschaft g={g} s={s} i={i} klasse="g-draft-rein" />
  </Screen>;
}

function Wahlzettel({ g, s, aus, gewaehlt, onPick }: { g: G; s: S; aus?: string; gewaehlt: number | null; onPick: (i: number) => void }) {
  const k = karten(s);
  return <div class="g-draft-zettel">{s.parteien.map((p, i) => aus && p.leute.includes(aus) ? null : <button type="button" key={i} data-t="partei" data-i={i} aria-pressed={gewaehlt === i} style={{ '--t': p.farbe } as any} onClick={() => { g.sfx('klick'); onPick(i); }}>
    <strong class="h">{p.name}</strong><span>{s.picks[i].map(x => k[x].n).join(' · ')}</span></button>)}</div>;
}

/** Sieger bekommen 3 Punkte, bei geheimer Kür zählt jede Stimme einen Punkt dazu. */
function werten(g: G<S, Auftrag>, sieger: number[], stimmen: number[]) {
  const s = g.state;
  g.set({ sieger, stimmen, phase: 'ergebnis' });
  s.parteien.forEach((p, i) => g.punkt(p.leute, (sieger.includes(i) ? 3 : 0) + (stimmen[i] ?? 0)));
}

function Offen({ g }: { g: G<S, Auftrag> }) {
  const [w, setW] = useState<number | null>(null);
  return <Screen titel="Die Kür" fuss={<Btn t="kueren" disabled={w == null} onClick={() => werten(g, [w!], [])}>Sieger küren</Btn>}>
    <Frage>Welches Team gewinnt? Einigt euch.</Frage>
    <Wahlzettel g={g} s={g.state} gewaehlt={w} onPick={setW} />
  </Screen>;
}
function Stimme({ g, wer, fertig }: { g: G<S, Auftrag>; wer: string; fertig: (i: number) => void }) {
  const [w, setW] = useState<number | null>(null);
  return <Screen titel={`${g.name(wer)} stimmt ab`} fuss={<Btn t="stimme" disabled={w == null} onClick={() => fertig(w!)}>Stimme abgeben</Btn>}>
    <p class="gro">{g.state.titel}: Wer hat das beste Team? Dein eigenes fehlt.</p>
    <Wahlzettel g={g} s={g.state} aus={wer} gewaehlt={w} onPick={setW} />
  </Screen>;
}

function Ergebnis({ g }: { g: G<S, Auftrag> }) {
  const s = g.state, geheim = s.stimmen.length > 0;
  useEffect(() => { g.sfx('trommel'); const t = setTimeout(() => { g.sfx('tusch'); g.buzz([60, 40, 120]); }, 1400); return () => clearTimeout(t); }, []);
  return <Screen ton="farbe" klasse="g-draft-ende" titel={s.sieger.length > 1 ? 'Gleichstand, geteilter Sieg' : 'Gekauft und gewonnen'} fuss={<WeiterKnopf g={g} />}>
    <div class="g-draft-regen" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ left: (i * 37) % 97 + '%', animationDelay: (i % 9) * .17 + 's', animationDuration: 1.7 + (i % 5) * .28 + 's', '--d': (i % 2 ? 1 : -1) * (90 + i * 11 % 200) + 'deg' } as any}>$</i>)}</div>
    {s.sieger.map(i => <Mannschaft key={i} g={g} s={s} i={i} klasse="g-draft-sieger" />)}
    {geheim && <ul class="g-draft-stimmen">{s.parteien.map((p, i) => ({ p, i, n: s.stimmen[i] })).sort((a, b) => b.n - a.n).map(x => <li key={x.i}><span>{x.p.name}</span><b class="ziff">{x.n}</b><small>{x.n === 1 ? 'Stimme' : 'Stimmen'}</small></li>)}</ul>}
    <Rundenpunkte g={g} />
  </Screen>;
}

const spiel: GameModule<S, Auftrag> = {
  settings: [
    { key: 'variante', label: 'Markt', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Freier Markt' }, { wert: 1, label: 'Wer zuerst kommt' }] },
    { key: 'teams', label: 'Teams', hilfe: 'Automatisch heißt: ab 7 Leuten in Teams. Bei „Wer zuerst kommt“ höchstens 6 Teams.', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Automatisch' }, { wert: 1, label: 'Jeder für sich' }, { wert: 2, label: 'Zu zweit' }, { wert: 3, label: 'Zu dritt' }, { wert: 4, label: 'Zu viert' }] },
    { key: 'kuer', label: 'Kür', hilfe: 'Bei nur zwei Teams entscheidet ihr immer gemeinsam.', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Gemeinsam antippen' }, { wert: 1, label: 'Geheim reihum' }] },
    { ...timer(30, 0, 120, 10, 'timer', 'Zeit zum Vorstellen'), null: 'aus' }, runden(3), ziel(),
  ],
  regeln: ['Jeder hat 20 $ und holt sich genau 4 Leute für den Auftrag.', 'Freier Markt: Alle wählen nacheinander und geheim. Wer zuerst kommt: offen, jede Figur gibt es nur einmal.', 'Danach stellt jede Partei ihr Team vor und erklärt, warum es klappt.', 'Zum Schluss wird der Sieger gekürt: 3 Punkte. Bei geheimer Wahl bringt jede Stimme 1 Punkt dazu.'],
  pakete,
  eigene: { felder: [{ key: 't', label: 'Auftrag', platzhalter: 'Euer Team für …' }], bauen: f => f.t?.trim() ? { titel: f.t.trim(), markt: '' } : null, zeigen: t => t.titel },
  start(g) {
    const [a] = g.draw(1), offen = g.settings.variante === 1, n = g.players.length, anzahl = anzahlParteien(n, g.settings.teams, offen);
    const alle = g.shuffle(g.players);
    const parteien: Partei[] = anzahl >= n ? alle.map((p, i) => ({ name: p.name, farbe: TEAMS[i % TEAMS.length][1], leute: [p.id] }))
      : Array.from({ length: anzahl }, (_, i) => ({ name: 'Team ' + TEAMS[i][0], farbe: TEAMS[i][1], leute: alle.filter((_, j) => j % anzahl === i).map(p => p.id) }));
    const s: S = { phase: 'teams', titel: a.v.titel, markt: MAERKTE[a.v.markt] ? a.v.markt : g.pick(Object.keys(MAERKTE)), offen, parteien, picks: parteien.map(() => []), zeig: 0, stimmen: [], sieger: [] };
    if (parteien.every(solo)) s.phase = ersteRunde(s);
    return s;
  },
  View({ g }) {
    const s = g.state;
    if (s.phase === 'teams') return <Screen ton="farbe" titel={`Runde ${g.runde}`} fuss={<Btn t="zum-markt" onClick={() => g.set({ phase: ersteRunde(s) })}>Zum Markt</Btn>}>
      <Frage>{s.titel}</Frage>
      <ul class="g-draft-teams">{s.parteien.map(p => <li key={p.name} style={{ '--t': p.farbe } as any}><strong class="h">{p.name}</strong><span>{leute(g, p)}</span></li>)}</ul>
      <Art id="draft" klasse="g-draft-art" />
    </Screen>;
    if (s.phase === 'markt') return <Reihum<number[]> g={g} k="markt" art="draft" titel="Einkauf" hinweis={`Auftrag: ${s.titel}`} players={s.parteien.map((p, i) => ({ id: String(i), name: p.name }))}
      onFertig={w => g.set({ picks: s.parteien.map((_, i) => w[i] ?? []), phase: 'zeigen' })}
      fragen={(p, fertig) => <Einkauf g={g} s={s} partei={s.parteien[+p.id]} fertig={fertig} />} />;
    if (s.phase === 'snake') return <Schlange g={g} />;
    if (s.phase === 'zeigen') return <Zeigen key={s.zeig} g={g} />;
    if (s.phase === 'kuer') return <Offen g={g} />;
    if (s.phase === 'geheim') return <Reihum<number> g={g} k="stimmen" art="draft" titel="Kür"
      onFertig={w => { const z = s.parteien.map((_, i) => Object.values(w).filter(x => x === i).length), m = Math.max(...z); werten(g, z.flatMap((x, i) => x === m ? [i] : []), z); }}
      fragen={(p, fertig) => <Stimme g={g} wer={p.id} fertig={fertig} />} />;
    return <Ergebnis g={g} />;
  },
};
export default spiel;
