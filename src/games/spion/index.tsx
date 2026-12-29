import { useEffect, useRef, useState } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, schwierigkeit, timer, ziel } from '../../core/settings';
import { allePakete } from '../../core/inhalte';
import { useUhr } from '../../core/sitzung';
import { Btn, Fit, Namen, Reihum, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf, cx } from '../../ui/kit';
import { pakete, type Ort } from './inhalt';
import './stil.css';

interface S {
  phase: 'karten' | 'fragen' | 'anklage' | 'raten' | 'aufloesung';
  ort: string; paket: string; rollen: Record<string, string>; spione: string[]; liste: string[]; beginnt: string;
  zeitUm?: boolean; ausgang?: 'erwischt' | 'fehlgriff' | 'geraten' | 'verraten'; angeklagt?: string; tipp?: string;
}
type P = { g: G<S, Ort> };
const LISTE = 16;
const gruppe = (g: G<S, Ort>) => g.players.filter(p => !g.state.spione.includes(p.id)).map(p => p.id);

/** Ortsliste: die gezogene Kategorie, aufgefüllt mit Ablenkern von anderswo. Sortiert, damit die Stelle nichts verrät. */
function ortsliste(g: G<S, Ort>, ort: string, paketId: string, eigene: Ort[]) {
  const art = pakete.find(p => p.id === paketId)?.items ?? eigene;
  const namen = (l: Ort[]) => l.map(o => o.o).filter(o => o !== ort);
  const liste = [ort, ...g.shuffle(namen(art)).slice(0, LISTE - 1)];
  const rest = g.shuffle(namen(pakete.filter(p => !p.saison).flatMap(p => p.items)).filter(o => !liste.includes(o)));
  return [...liste, ...rest.slice(0, LISTE - liste.length)].sort((a, b) => a.localeCompare(b, 'de'));
}
function Orte({ liste, gewaehlt, onPick }: { liste: string[]; gewaehlt?: string; onPick?: (o: string) => void }) {
  return <div class="g-spion-orte">{liste.map(o => onPick
    ? <button type="button" key={o} data-t="ort" aria-pressed={gewaehlt === o} onClick={() => onPick(o)}>{o}</button>
    : <span key={o} data-t="ort">{o}</span>)}</div>;
}
function Fragen({ g }: P) {
  const s = g.state, offen = g.ui('orte', false);
  const u = useUhr(g, 'fragen', g.settings.timer, { auto: true, onEnde: () => { g.sfx('zeitUm'); g.set({ phase: 'anklage', zeitUm: true }); } });
  if (offen) return <Screen titel="Mögliche Orte" fuss={<Btn t="orte-zu" onClick={() => g.setUi('orte', false)}>Zurück zur Runde</Btn>}>
    <div class="g-spion-uhr"><UhrAnzeige u={u} klein /></div><Orte liste={s.liste} /></Screen>;
  return <Screen ton="farbe" mitte klasse="g-spion-fragen" titel={`Runde ${g.runde}`} fuss={<>
    <Btn t="anklagen" onClick={() => g.set({ phase: 'anklage' })}>Anklagen</Btn>
    <Btn t="enttarnen" art="neben" onClick={() => g.set({ phase: 'raten' })}>Spion gibt sich zu erkennen</Btn>
    <Btn t="orte" art="still" onClick={() => g.setUi('orte', true)}>Mögliche Orte</Btn></>}>
    <div><span class="nur">Die erste Frage stellt</span><Fit max={150}>{g.name(s.beginnt)}</Fit></div>
    <p class="gro">Frag eine Person etwas über den Ort. Wer geantwortet hat, fragt weiter. {s.spione.length > 1 ? `${s.spione.length} Spione hören mit.` : 'Der Spion hört mit.'}</p>
    <UhrAnzeige u={u} />
  </Screen>;
}
function Anklage({ g }: P) {
  const s = g.state, [w, setW] = useState<string>();
  const urteil = () => {
    const ok = s.spione.includes(w!); g.set({ phase: 'aufloesung', angeklagt: w, ausgang: ok ? 'erwischt' : 'fehlgriff' });
    if (ok) g.punkt(gruppe(g), 1); else g.punkt(s.spione, 2);
  };
  return <Screen titel={s.zeitUm ? 'Zeit um. Stimmt ab' : 'Anklage'} fuss={<>
    <Btn t="urteil" disabled={!w} onClick={urteil}>{w ? `${g.name(w)} anklagen` : 'Erst wählen'}</Btn>
    {!s.zeitUm && <Btn t="zurueck" art="still" onClick={() => g.set({ phase: 'fragen' })}>Zurück</Btn>}</>}>
    <Fit max={110}>Wer spioniert?</Fit>
    <Namen players={g.players} gewaehlt={w ? [w] : []} onPick={setW} />
  </Screen>;
}
function Raten({ g }: P) {
  const s = g.state, [w, setW] = useState<string>();
  const tippe = () => {
    const ok = w === s.ort; g.set({ phase: 'aufloesung', tipp: w, ausgang: ok ? 'geraten' : 'verraten' });
    if (ok) g.punkt(s.spione, 3); else g.punkt(gruppe(g), 1);
  };
  return <Screen ton="farbe" titel="Spion, wo sind wir?" fuss={<>
    <Btn t="tippen" disabled={!w} onClick={tippe}>{w ? 'Diesen Ort tippen' : 'Erst wählen'}</Btn>
    <Btn t="zurueck" art="still" onClick={() => g.set({ phase: 'fragen' })}>Zurück</Btn></>}>
    <Orte liste={s.liste} gewaehlt={w} onPick={o => { g.sfx('klick'); setW(o); }} />
  </Screen>;
}
/** Die Lupe wandert über die Namen und bleibt beim Spion hängen */
function Lupe({ g, onDa }: P & { onDa: () => void }) {
  const s = g.state, feld = useRef<HTMLDivElement>(null), [pos, setPos] = useState<[number, number]>(), [da, setDa] = useState(false);
  useEffect(() => {
    const ziele = [...g.shuffle(g.players.filter(p => !s.spione.includes(p.id))).slice(0, 4).map(p => p.id), s.spione[0]];
    let i = 0;
    const hin = () => {
      const e = feld.current?.querySelector<HTMLElement>(`[data-wer="${ziele[i]}"]`);
      if (e) { setPos([e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight / 2]); e.scrollIntoView({ block: 'nearest' }); g.sfx('tick'); }
    };
    hin();
    const iv = setInterval(() => { i++; if (i < ziele.length) return hin(); clearInterval(iv); setDa(true); g.sfx('tusch'); g.buzz([60, 40, 100]); onDa(); }, 450);
    return () => clearInterval(iv);
  }, []);
  return <div ref={feld} class={cx('g-spion-feld', da && 'da', g.players.length > 8 && 'viele')} data-t="lupenfeld" data-da={da ? 1 : 0}>
    {g.players.map(p => <span key={p.id} data-wer={p.id} class={cx('h', da && s.spione.includes(p.id) && 'an')}>{p.name}</span>)}
    {pos && <svg class="g-spion-lupe" viewBox="0 0 120 120" aria-hidden="true" style={{ transform: `translate(${pos[0]}px,${pos[1]}px)` }}>
      <path d="m78 78 32 32" stroke="var(--k)" stroke-width="15" stroke-linecap="square" /><circle cx="50" cy="50" r="38" fill="none" stroke="var(--k)" stroke-width="11" />
      <circle cx="50" cy="50" r="38" fill="none" stroke="var(--rot)" stroke-width="3" /><path d="M28 44c3-9 9-15 18-17" fill="none" stroke="var(--k)" stroke-width="4" /></svg>}
  </div>;
}
function Aufloesung({ g }: P) {
  const s = g.state, [da, setDa] = useState(false), mehr = s.spione.length > 1;
  const satz = {
    erwischt: `${g.name(s.angeklagt ?? '')} ist enttarnt. Alle anderen bekommen 1 Punkt.`,
    fehlgriff: `Falsch angeklagt: ${g.name(s.angeklagt ?? '')} ist unschuldig. ${mehr ? 'Jeder Spion' : 'Der Spion'} bekommt 2.`,
    geraten: `Ort erraten. ${mehr ? 'Jeder Spion' : 'Der Spion'} bekommt 3.`,
    verraten: `„${s.tipp}“ war daneben. Alle anderen bekommen 1 Punkt.`,
  }[s.ausgang!];
  return <Screen ton="farbe" titel={mehr ? 'Die Spione waren' : 'Der Spion war'} fuss={<WeiterKnopf g={g} />}>
    <Lupe g={g} onDa={() => setDa(true)} />
    <div class={cx('g-spion-satz', da && 'da')}><p class="gro">Ihr wart hier:</p><Fit max={90}>{s.ort}</Fit><p class="gro">{satz}</p><Rundenpunkte g={g} /></div>
  </Screen>;
}

const spiel: GameModule<S, Ort> = {
  settings: [
    { key: 'spione', label: 'Spione', hilfe: 'Ab 7 Leuten auch mehrere', typ: 'zahl', std: 1, min: 1, max: n => n >= 12 ? 3 : n >= 7 ? 2 : 1 },
    { key: 'rollen', label: 'Rollen am Ort', hilfe: 'Jeder bekommt eine Aufgabe vor Ort', typ: 'schalter', std: 1 },
    timer(360, 60, 900, 60), runden(5), ziel(), schwierigkeit(),
  ],
  regeln: ['Alle sehen nacheinander ihre Karte. Darauf steht derselbe Ort, nur beim Spion nicht.', 'Stellt euch reihum Fragen zum Ort. Zu genaue Antworten helfen dem Spion.', 'Klagt jemanden an, wann ihr wollt. Richtig: alle anderen bekommen 1. Falsch: der Spion bekommt 2.', 'Der Spion darf sich jederzeit zeigen und den Ort tippen. Richtig: 3 für ihn, falsch: 1 für alle anderen.', 'Ist die Zeit um, müsst ihr abstimmen.'],
  pakete,
  eigene: {
    felder: [{ key: 'o', label: 'Ort' }, { key: 'r', label: 'Rollen, mit Komma getrennt', optional: true }],
    bauen: f => { const r = (f.r ?? '').split(',').map(x => x.trim()).filter(Boolean); return f.o?.trim() ? { o: f.o.trim(), r: r.length ? r : ['Stammgast', 'Neuling', 'Personal', 'Leitung'], d: 2 } : null; },
    zeigen: t => t.o,
  },
  start(g) {
    const [k] = g.draw(1), l = g.shuffle(g.players), spione = l.slice(0, g.settings.spione).map(p => p.id), r = g.shuffle(k.v.r);
    const rollen = Object.fromEntries(l.slice(spione.length).map((p, i) => [p.id, r[i % r.length]]));
    return { phase: 'karten', ort: k.v.o, paket: k.paket, rollen, spione, liste: ortsliste(g, k.v.o, k.paketId, k.paketId === 'eigene' ? allePakete('spion', spiel).find(p => p.id === 'eigene')?.items as Ort[] ?? [k.v] : []), beginnt: g.pick(g.players).id };
  },
  View({ g }) {
    const s = g.state;
    if (s.phase === 'karten') return <Reihum g={g} k="karten" art="spion" titel="Karten" onFertig={() => g.set({ phase: 'fragen' })} zeigen={p => s.spione.includes(p.id)
      ? <><span class="etikett">Finde den Ort heraus</span><Fit max={120}>Du bist der</Fit><Fit max={150}>Spion</Fit></>
      : <><span class="etikett">{g.settings.rollen ? `Du bist: ${s.rollen[p.id]}` : 'Ihr seid hier'}</span><Fit max={130}>{s.ort}</Fit></>} />;
    if (s.phase === 'fragen') return <Fragen g={g} />;
    if (s.phase === 'anklage') return <Anklage g={g} />;
    if (s.phase === 'raten') return <Raten g={g} />;
    return <Aufloesung g={g} />;
  },
};
export default spiel;
