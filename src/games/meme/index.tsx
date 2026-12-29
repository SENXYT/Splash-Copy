import { useEffect, useRef, useState } from 'preact/hooks';
import type { G, GameModule, Player } from '../../core/types';
import { runden, ziel } from '../../core/settings';
import { Btn, cx, Fit, Frage, Reihum, Rundenpunkte, Screen, WeiterKnopf } from '../../ui/kit';
import { pakete, type Anstoss } from './inhalt';
import { ersatz, SZENEN_IDS, szeneSvg } from './szenen';
import * as bilder from './bilder';
import './stil.css';

interface Spruch { p: string; t: string }
interface S {
  phase: 'bilder' | 'laden' | 'schreiben' | 'zeigen' | 'wahl' | 'ergebnis';
  bild: string; gezeigt: string[]; anstoss: string; schreiber: string[]; rest: string[];
  texte: Spruch[]; stimmen: number[] | null; sieger: number[];
}

/* ---------- Bild mit Spruch ---------- */
const speicher = new Map<string, string | null>();
function MemeBild({ id, text, klein }: { id: string; text?: string; klein?: boolean }) {
  const foto = id.startsWith('foto:'), [data, setData] = useState<string | null | undefined>(() => speicher.get(id));
  useEffect(() => {
    if (!foto) return; let weg = false;
    void bilder.holen(id).then(d => { speicher.set(id, d); if (!weg) setData(d); });
    return () => { weg = true; };
  }, [id]);
  // Fehlt das Foto (gelöscht, Speicher geleert), springt eine mitgelieferte Szene ein
  const szene = !foto ? id : data === null ? ersatz(id) : null;
  return <div class={cx('g-meme-bild', klein && 'klein')} data-t="bild" data-bild={szene ?? id}>
    {szene ? <div class="g-meme-flaeche" dangerouslySetInnerHTML={{ __html: szeneSvg(szene) }} />
      : <div class="g-meme-flaeche">{data && <img src={data} alt="Eigenes Foto" />}</div>}
    {!!text && <p class={cx('h g-meme-spruch', text.length > 40 && 'lang')} data-t="spruch">{text}</p>}
  </div>;
}

/** Nächstes Bild: erst eigene Fotos, dann die Szenen, nichts doppelt, bis alles einmal dran war. */
async function neuesBild(g: G<S, Anstoss>) {
  const eigene = (await bilder.alle()).map(f => f.id), gezeigt = g.state.gezeigt, alle = [...eigene, ...SZENEN_IDS];
  let frei = eigene.filter(i => !gezeigt.includes(i));
  if (!frei.length) frei = SZENEN_IDS.filter(i => !gezeigt.includes(i));
  const neuAn = !frei.length;
  const bild = g.pick(neuAn ? alle.filter(i => i !== gezeigt.at(-1)) : frei);
  g.set({ bild, gezeigt: neuAn ? [bild] : [...gezeigt, bild], phase: 'schreiben' });
}

/* ---------- Eigene Fotos verwalten ---------- */
function Fotos({ g }: { g: G<S, Anstoss> }) {
  const [liste, setListe] = useState<bilder.Foto[] | null>(null), [laedt, setLaedt] = useState(false), [fehler, setFehler] = useState(''), los = useRef(false), datei = useRef<HTMLInputElement>(null);
  const lesen = () => bilder.alle().then(setListe);
  useEffect(() => { void lesen(); }, []);
  const dazu = async (dateien: File[]) => {
    setLaedt(true); setFehler(''); let schief = 0;
    for (const d of dateien) try { await bilder.speichern(d); } catch { schief++; }
    if (schief) setFehler(schief === 1 ? 'Ein Bild ließ sich nicht speichern.' : `${schief} Bilder ließen sich nicht speichern.`);
    await lesen(); setLaedt(false);
  };
  const n = liste?.length ?? 0;
  return <Screen klasse="g-meme" titel="Eure Bilder" fuss={<>
    <Btn art="neben" t="foto-dazu" disabled={laedt} onClick={() => datei.current?.click()}>{laedt ? 'Lädt' : 'Fotos hinzufügen'}</Btn>
    <Btn t="los-meme" disabled={laedt || !liste} onClick={() => { if (los.current) return; los.current = true; void neuesBild(g); }}>Los geht’s</Btn></>}>
    <input ref={datei} type="file" accept="image/*" multiple hidden data-t="dateien" onChange={e => { const x = e.currentTarget, f = [...(x.files ?? [])]; x.value = ''; if (f.length) void dazu(f); }} />
    <Fit max={110}>Eigene Fotos?</Fit>
    <p class="gro">{n ? `${n} ${n === 1 ? 'eigenes Foto kommt' : 'eigene Fotos kommen'} zuerst dran, danach ${SZENEN_IDS.length} gezeichnete Szenen.` : `Ohne Fotos spielt ihr mit ${SZENEN_IDS.length} gezeichneten Szenen.`}</p>
    <p class="g-meme-hinweis">Fotos bleiben auf diesem Gerät. Nehmt nur Bilder, mit denen alle Abgebildeten einverstanden sind.</p>
    {fehler && <p role="alert" class="gro">{fehler}</p>}
    {n > 0 && <ul class="g-meme-fotos">{liste!.map((f, i) => <li key={f.id} data-t="foto"><img src={f.data} alt={`Foto ${i + 1}`} />
      <button type="button" data-t="foto-weg" aria-label={`Foto ${i + 1} löschen`} onClick={() => { speicher.delete(f.id); void bilder.loeschen(f.id).then(lesen); }}>Löschen</button></li>)}</ul>}
  </Screen>;
}
function Laden({ g }: { g: G<S, Anstoss> }) {
  useEffect(() => { void neuesBild(g); }, []);
  return <Screen klasse="g-meme" mitte titel={`Runde ${g.runde}`}><Fit max={120}>Bild kommt</Fit></Screen>;
}

/* ---------- Schreiben ---------- */
function Schreibpult({ g, fertig }: { g: G<S, Anstoss>; fertig: (t: string) => void }) {
  const s = g.state, [v, setV] = useState(''), t = v.trim().replace(/\s+/g, ' ');
  return <Screen klasse="g-meme g-meme-pult" titel="Dein Spruch" fuss={<Btn t="text-ok" disabled={!t} onClick={() => fertig(t)}>Festkleben</Btn>}>
    <p class="g-meme-anstoss">{s.anstoss}</p>
    <MemeBild id={s.bild} text={t} />
    <textarea class="feld" rows={3} maxLength={80} value={v} placeholder="Dein Spruch" aria-label="Dein Spruch" data-t="text" autoComplete="off" onInput={e => setV(e.currentTarget.value)} />
  </Screen>;
}
function Schreiben({ g }: { g: G<S, Anstoss> }) {
  const s = g.state, leute: Player[] = s.schreiber.map(id => g.players.find(p => p.id === id)!);
  return <Reihum<string> g={g} k="texte" players={leute} art="meme" titel="Sprüche" hinweis="Schreib heimlich. Alle anderen schauen weg."
    onFertig={w => { g.set({ texte: g.shuffle(s.schreiber.map(p => ({ p, t: w[p] ?? '' }))), phase: 'zeigen' }); g.setUi('texte:w', {}); }}
    fragen={(_, fertig) => <Schreibpult g={g} fertig={fertig} />} />;
}

/* ---------- Zeigen und wählen ---------- */
function Zeigen({ g }: { g: G<S, Anstoss> }) {
  const s = g.state, i = Math.min(g.ui('zeig', 0), s.texte.length - 1), letzte = i === s.texte.length - 1;
  useEffect(() => { g.sfx('aufdecken'); }, [i]);
  return <Screen klasse="g-meme g-meme-schau" mitte titel={`Meme ${i + 1} von ${s.texte.length}`} fuss={<Btn t="weiter-meme" onClick={() => letzte ? g.set({ phase: 'wahl' }) : g.setUi('zeig', i + 1)}>{letzte ? 'Zur Abstimmung' : 'Nächstes'}</Btn>}>
    <p class="g-meme-anstoss">{s.anstoss}</p>
    <div class="g-meme-gross" key={i}><span class="h g-meme-nr">{i + 1}</span><MemeBild id={s.bild} text={s.texte[i].t} /></div>
  </Screen>;
}
function Wand({ g, an = [], aus, onPick }: { g: G<S, Anstoss>; an?: number[]; aus?: string; onPick: (i: number) => void }) {
  const s = g.state;
  return <div class="g-meme-wand">{s.texte.map((x, i) => <button type="button" key={i} data-t={'meme-' + i} aria-pressed={an.includes(i)} disabled={x.p === aus} onClick={() => { g.sfx('klick'); onPick(i); }}>
    <span class="h g-meme-nr">{i + 1}</span>{x.p === aus && <span class="etikett">Deins</span>}<MemeBild id={s.bild} text={x.t} klein />
  </button>)}</div>;
}
/** Offen: 3 Punkte für den Sieger. Geheim: 1 Punkt je Stimme. */
function werten(g: G<S, Anstoss>, sieger: number[], stimmen: number[] | null) {
  g.set({ sieger, stimmen, phase: 'ergebnis' });
  if (stimmen) g.state.texte.forEach((x, i) => g.punkt(x.p, stimmen[i])); else for (const i of sieger) g.punkt(g.state.texte[i].p, 3);
}
function Offen({ g }: { g: G<S, Anstoss> }) {
  const [w, setW] = useState<number[]>([]);
  return <Screen klasse="g-meme" titel="Welches gewinnt?" fuss={<Btn t="kueren" disabled={!w.length} onClick={() => werten(g, w, null)}>{w.length > 1 ? `${w.length} Sieger küren` : w.length ? `Nummer ${w[0] + 1} küren` : 'Sieger antippen'}</Btn>}>
    <p class="g-meme-anstoss">{g.state.anstoss}</p>
    <Wand g={g} an={w} onPick={i => setW(x => x.includes(i) ? x.filter(y => y !== i) : [...x, i])} />
  </Screen>;
}
function Geheimwahl({ g }: { g: G<S, Anstoss> }) {
  const s = g.state;
  return <Reihum<number> g={g} k="stimmen" art="meme" titel="Geheime Wahl"
    onFertig={w => { const z = s.texte.map((_, i) => Object.values(w).filter(v => v === i).length), max = Math.max(...z); werten(g, z.map((v, i) => v === max ? i : -1).filter(i => i >= 0), z); }}
    fragen={(p, fertig) => <Screen klasse="g-meme" titel="Deine Stimme"><p class="g-meme-anstoss">{s.anstoss}</p><Wand g={g} aus={p.id} onPick={fertig} /></Screen>} />;
}

/* ---------- Ergebnis ---------- */
function Ergebnis({ g }: { g: G<S, Anstoss> }) {
  const s = g.state, stimmen = (i: number) => s.stimmen ? `${s.stimmen[i]} ${s.stimmen[i] === 1 ? 'Stimme' : 'Stimmen'}` : '';
  useEffect(() => { const t = setTimeout(() => { g.sfx('boom'); g.buzz(80); }, 420); return () => clearTimeout(t); }, []);
  return <Screen ton="farbe" klasse="g-meme g-meme-aus" titel={s.sieger.length > 1 ? 'Gleichstand' : 'An die Wand damit'} fuss={<WeiterKnopf g={g} />}>
    {s.sieger.map(i => <div class="g-meme-sieger" key={i} data-t="sieger">
      <div class="g-meme-klatsch"><MemeBild id={s.bild} text={s.texte[i].t} />{[0, 1, 2, 3].map(k => <i key={k} class={'g-meme-band b' + k} />)}</div>
      <Fit max={110}>{g.name(s.texte[i].p)}</Fit>{s.stimmen && <span class="etikett">{stimmen(i)}</span>}
    </div>)}
    <Rundenpunkte g={g} />
    {s.texte.length > s.sieger.length && <ul class="g-meme-rest">{s.texte.map((x, i) => !s.sieger.includes(i) && <li key={i}><b>{g.name(x.p)}</b>{s.stimmen && <small>{stimmen(i)}</small>}<span>{x.t}</span></li>)}</ul>}
  </Screen>;
}

const spiel: GameModule<S, Anstoss> = {
  settings: [
    { key: 'schreiber', label: 'Sprüche pro Runde', hilfe: 'Ab 9 Leuten schreiben abwechselnd nur so viele', typ: 'zahl', std: 6, min: 6, max: 8 },
    { key: 'wahl', label: 'Abstimmung', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Offen' }, { wert: 1, label: 'Geheim' }] },
    runden(5), ziel(),
  ],
  regeln: ['Alle sehen dasselbe Bild und einen Anstoß.', 'Reihum schreibt jeder heimlich einen Spruch dazu. Bei großen Runden schreibt nur ein Teil, immer abwechselnd.', 'Die Memes werden ohne Namen gezeigt, dann wird abgestimmt.', 'Offen bekommt der Sieger 3 Punkte, geheim gibt jede Stimme 1 Punkt.'],
  pakete,
  eigene: { felder: [{ key: 't', label: 'Anstoß', platzhalter: 'Wenn du ...' }], bauen: f => f.t?.trim() ? { t: f.t.trim() } : null, zeigen: x => x.t },
  start(g) {
    const [k] = g.draw(1), ids = g.players.map(p => p.id), alt = g.state;
    const n = ids.length > 8 ? g.settings.schreiber : ids.length;
    // fair rotieren: wer noch nicht dran war, kommt zuerst
    let rest = (alt?.rest ?? g.shuffle(ids)).filter(i => ids.includes(i)), schreiber = rest.slice(0, n); rest = rest.slice(n);
    if (schreiber.length < n) { const neu = g.shuffle(ids.filter(i => !schreiber.includes(i))), fehlt = n - schreiber.length; rest = g.shuffle([...neu.slice(fehlt), ...schreiber]); schreiber = [...schreiber, ...neu.slice(0, fehlt)]; }
    return { phase: alt ? 'laden' : 'bilder', bild: '', gezeigt: alt?.gezeigt ?? [], anstoss: k.v.t, schreiber: g.shuffle(schreiber), rest, texte: [], stimmen: null, sieger: [] };
  },
  View({ g }) {
    const p = g.state.phase;
    if (p === 'bilder') return <Fotos g={g} />;
    if (p === 'laden') return <Laden g={g} />;
    if (p === 'schreiben') return <Schreiben g={g} />;
    if (p === 'zeigen') return <Zeigen g={g} />;
    if (p === 'wahl') return g.settings.wahl ? <Geheimwahl g={g} /> : <Offen g={g} />;
    return <Ergebnis g={g} />;
  },
};
export default spiel;
