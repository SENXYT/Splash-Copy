import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { G, GameModule, Player } from '../../core/types';
import { runden, timer } from '../../core/settings';
import { useHalt, useUhr } from '../../core/sitzung';
import { useDB } from '../../core/store';
import { Art, Btn, cx, Fit, Namen, Reihum, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf } from '../../ui/kit';
import { Dorf, Herz, Mond, Rudel, Sonne, Zeichen } from './bilder';
import * as L from './logik';
import { NIEMAND, type Rolle, type Schritt, type WS } from './logik';
import { nachtklang, schweig, sprich, tempo, vorladen, type Ansage } from './stimme';
import './stil.css';

type Sp = G<WS>;
export const ROLLEN: Record<Rolle, { eins: string; viele: string; text: string }> = {
  wolf: { eins: 'Werwolf', viele: 'Werwölfe', text: 'Nachts wählt ihr ein Opfer. Tags tust du ahnungslos.' },
  seherin: { eins: 'Seherin', viele: 'Seherin', text: 'Jede Nacht siehst du die wahre Rolle einer Person.' },
  hexe: { eins: 'Hexe', viele: 'Hexe', text: 'Ein Trank rettet das Opfer, einer vergiftet. Jeder reicht genau einmal.' },
  jaeger: { eins: 'Jäger', viele: 'Jäger', text: 'Stirbst du, nimmst du mit dem letzten Schuss jemanden mit.' },
  beschuetzer: { eins: 'Beschützer', viele: 'Beschützer', text: 'Jede Nacht bewachst du eine Tür. Nie zweimal nacheinander dieselbe.' },
  amor: { eins: 'Amor', viele: 'Amor', text: 'In der ersten Nacht verliebst du zwei Leute. Stirbt eins, stirbt das andere.' },
  dorf: { eins: 'Dorfbewohner', viele: 'Dorfbewohner', text: 'Du hast nachts frei. Finde tagsüber die Wölfe.' },
};
const ORDNUNG: Rolle[] = ['wolf', 'seherin', 'hexe', 'jaeger', 'beschuetzer', 'amor', 'dorf'];
const und = (l: string[]) => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l.at(-1);

/** Zustand weiterschalten. Beim Übergang ins Ende werden im selben Zug die Punkte vergeben, also genau einmal. */
function geh(g: Sp, n: WS) {
  if (n === g.state) return;
  if (n.phase === 'ende' && g.state.phase !== 'ende') for (const [id, p] of Object.entries(L.punkte(n))) g.punkt(id, p);
  g.set(n);
}
/** Spricht die Ansagen nacheinander und liefert den Untertitel. Bei Pause Stille, danach die unterbrochene Ansage von vorn. Je Ansage eigene Komponente oder eigener key. */
function useAnsage(folge: Ansage[], nach?: () => void, pause = 0) {
  const halt = useHalt(), [text, setText] = useState(''), i = useRef(0), f = useRef(nach); f.current = nach;
  useEffect(() => {
    if (halt || i.current > folge.length) return; let weg = false, t: ReturnType<typeof setTimeout> | undefined;
    void (async () => {
      while (i.current < folge.length) { if (!await sprich(folge[i.current], x => setText(x)) || weg) return; i.current++; }
      t = setTimeout(() => { i.current++; f.current?.(); }, pause * 1000 / tempo());
    })();
    return () => { weg = true; clearTimeout(t); schweig(); };
  }, [halt]);
  return text;
}
const Untertitel = ({ children }: { children: string }) => <p class="g-werwolf-text" data-t="untertitel" aria-live="polite">{children}</p>;
const dorfVon = (s: WS, neu = 0) => <Dorf n={s.ids.length} aus={s.tot.length} neu={neu} />;

/* ---------- Vor der Nacht ---------- */
const Bestand = ({ s }: { s: WS }) => <ul class="g-werwolf-bestand">{ORDNUNG.map(r => { const n = L.mit(s, r).length; return n > 0 && <li key={r}><Zeichen r={r} /><b class="ziff">{n}</b><span class="h">{n > 1 ? ROLLEN[r].viele : ROLLEN[r].eins}</span></li>; })}</ul>;
function Aufstellung({ g }: { g: Sp }) {
  const s = g.state, text = useAnsage(['rollen']);
  return <Screen ton="farbe" klasse="g-werwolf-fest" titel={g.settings.runden > 1 ? `Runde ${g.runde}` : 'Aufstellung'} fuss={<Btn t="verteilen" onClick={() => g.set({ phase: 'karten' })}>Karten verteilen</Btn>}>
    <Fit max={130}>Im Dorf</Fit><Bestand s={s} />
    {s.fehlt.length > 0 && <p class="gro">Für {und(s.fehlt.map(r => ROLLEN[r].eins))} ist das Dorf zu klein.</p>}
    {s.schon && <p class="gro">Ihr seid wenige. Deshalb stirbt in der ersten Nacht niemand.</p>}
    <Untertitel>{text}</Untertitel>
  </Screen>;
}
function Karte({ g, p }: { g: Sp; p: Player }) {
  const s = g.state, r = s.rollen[p.id], rudel = L.mit(s, 'wolf').filter(id => id !== p.id);
  return <div class="g-werwolf-karte"><Zeichen r={r} /><span class="etikett">Deine Rolle</span><Fit max={130}>{ROLLEN[r].eins}</Fit><p class="gro">{ROLLEN[r].text}</p>
    {r === 'wolf' && <p class="gro">{rudel.length ? <>Dein Rudel: <b>{und(rudel.map(g.name))}</b></> : 'Du jagst allein.'}</p>}</div>;
}
function Beginn({ g }: { g: Sp }) {
  const text = useAnsage(['start']), opt = useDB().opt;
  return <Screen ton="farbe" klasse="g-werwolf-szene" titel="Gleich wird es dunkel" fuss={<Btn t="nacht" onClick={() => g.set(L.nachtBeginn(g.state))}>Die Nacht beginnt</Btn>}>
    <Fit max={120}>Gerät in die Mitte</Fit><Untertitel>{text}</Untertitel>
    <p class="gro">{opt.ton && opt.stimme ? 'Lautstärke hoch. Nachts tippt nur, wer aufgerufen wird. Die Knöpfe sind dann stumm.' : 'Die Stimme ist aus. Eine Person muss die Ansagen vorlesen, während die anderen die Augen zuhaben.'}</p>
    {dorfVon(g.state)}
  </Screen>;
}

/* ---------- Nacht: sehr dunkel, kein Knopf macht ein Geräusch ---------- */
const Still = ({ children, t, onClick, aus, art }: { children: ComponentChildren; t: string; onClick: () => void; aus?: boolean; art?: string }) => <button type="button" class={cx('btn g-werwolf-still', art)} data-t={t} disabled={aus} onClick={onClick}>{children}</button>;
function StilleNamen({ g, wahl, on, aus = [] }: { g: Sp; wahl: string[]; on: (id: string) => void; aus?: string[] }) {
  const l = L.lebende(g.state);
  return <div class={cx('namen', l.length > 8 && 'viele')}>{l.map((id, i) => <button type="button" key={id} data-t="name" data-id={id} aria-pressed={wahl.includes(id)} disabled={aus.includes(id)} style={{ '--w': [62, 50, 110, 75, 58, 90][i % 6] + '%' } as any} onClick={() => on(id)}><span class="h">{g.name(id)}</span></button>)}</div>;
}
const NachtSchirm = ({ g, children, fuss }: { g: Sp; children: ComponentChildren; fuss?: ComponentChildren }) => <Screen klasse="g-werwolf-nacht" titel={`Nacht ${g.state.nr}`} fuss={fuss}>{children}</Screen>;
/** Neutrale Nachtseite. Sieht für tote, fertige und tatenlose Rollen gleich aus. */
function Neutral({ g, text, einbruch }: { g: Sp; text?: string; einbruch?: boolean }) {
  return <Screen klasse={cx('g-werwolf-nacht g-werwolf-szene', einbruch && 'einbruch')} titel={`Nacht ${g.state.nr}`}>
    <div class="g-werwolf-neutral" data-t="neutral" data-teil={g.state.teil}>{text === undefined ? <p class="g-werwolf-text">Das Dorf schläft.</p> : <Untertitel>{text}</Untertitel>}</div>
    <Mond />{dorfVon(g.state)}{einbruch && <div class="g-werwolf-tagblatt" aria-hidden="true"><Sonne /></div>}
  </Screen>;
}
function Ansagen({ g, k, pause, einbruch }: { g: Sp; k: Ansage; pause: number; einbruch?: boolean }) {
  const text = useAnsage([k], () => geh(g, L.weiterTeil(g.state, Math.random)), pause);
  return <Neutral g={g} text={text} einbruch={einbruch} />;
}
/** Handlung einer Rolle. Die Uhr läuft für alle gleich, erst danach geht es weiter. */
function Handlung({ g, x }: { g: Sp; x: Schritt }) {
  const s = g.state, u = useUhr(g, `nacht-${s.nr}-${s.schritt}`, s.warte, { auto: true, tick: false });
  useEffect(() => { if (u.aus && s.fertig) geh(g, L.weiterTeil(g.state, Math.random)); }, [u.aus, s.fertig]);
  if (s.fertig) return <Neutral g={g} />;
  if (x === 'amor') return <Waehlen g={g} n={2} frage="Wen triffst du?" knopf="Verlieben" on={w => L.verlieben(g.state, w[0], w[1])} />;
  if (x === 'beschuetzer') return <Waehlen g={g} frage="Wen bewachst du?" knopf="Bewachen" aus={s.schutzAlt ? [s.schutzAlt] : []} on={w => L.schuetzen(g.state, w[0])} />;
  if (x === 'werwoelfe') return L.schonnacht(s) ? <Zettel g={g} titel="Schonnacht" text="Heute wird noch nicht gejagt. Merkt euch die Gesichter, ab der nächsten Nacht geht es los." />
    : <Waehlen g={g} frage="Wer wird das Opfer?" knopf="Dieses Opfer" on={w => L.reissen(g.state, w[0])} />;
  if (x === 'seherin') return s.gesehen ? <Zettel g={g} titel={ROLLEN[s.rollen[s.gesehen]].eins} text={`${g.name(s.gesehen)} ist ${s.rollen[s.gesehen] === 'wolf' ? 'ein Wolf' : 'kein Wolf'}.`} rolle={s.rollen[s.gesehen]} />
    : <Waehlen g={g} frage="Wen durchschaust du?" knopf="Ansehen" on={w => L.sehen(g.state, w[0])} />;
  return L.schonnacht(s) ? <Zettel g={g} titel="Schonnacht" text="Heute stirbt niemand. Deine Tränke bleiben zu." /> : <Hexe g={g} />;
}
function Waehlen({ g, frage, knopf, on, n = 1, aus }: { g: Sp; frage: string; knopf: string; on: (w: string[]) => WS; n?: number; aus?: string[] }) {
  const [w, setW] = useState<string[]>([]);
  return <NachtSchirm g={g} fuss={<Still t="tun" aus={w.length !== n} onClick={() => geh(g, on(w))}>{knopf}</Still>}>
    <p class="g-werwolf-frage" data-t="handlung">{frage}</p><StilleNamen g={g} wahl={w} aus={aus} on={id => setW(x => x.includes(id) ? x.filter(y => y !== id) : [...x, id].slice(-n))} /></NachtSchirm>;
}
const Zettel = ({ g, titel, text, rolle }: { g: Sp; titel: string; text: string; rolle?: Rolle }) => <NachtSchirm g={g} fuss={<Still t="augenzu" onClick={() => geh(g, L.augenZu(g.state))}>Augen zu</Still>}>
  <div class="g-werwolf-zettel" data-t="handlung">{rolle && <Zeichen r={rolle} />}<Fit max={110}>{titel}</Fit><p class="gro">{text}</p></div></NachtSchirm>;
function Hexe({ g }: { g: Sp }) {
  const s = g.state, [heilen, setH] = useState(false), [wahl, setW] = useState(false), [gift, setG] = useState<string | null>(null);
  if (wahl) return <NachtSchirm g={g} fuss={<><Still t="gift-ok" aus={!gift} onClick={() => setW(false)}>Gift geben</Still><Still t="gift-weg" art="leise" onClick={() => { setG(null); setW(false); }}>Doch nicht</Still></>}>
    <p class="g-werwolf-frage" data-t="handlung">Wer bekommt das Gift?</p><StilleNamen g={g} wahl={gift ? [gift] : []} on={setG} /></NachtSchirm>;
  return <NachtSchirm g={g} fuss={<Still t="tun" onClick={() => geh(g, L.hexen(g.state, { heilen, gift }))}>{heilen || gift ? 'So sei es' : 'Nichts tun'}</Still>}>
    <div class="g-werwolf-zettel" data-t="handlung">{s.heil && s.opfer ? <><p class="gro">Die Wölfe waren bei</p><Fit max={110}>{g.name(s.opfer)}</Fit></> : <p class="gro">Der Heiltrank ist leer. Wen es heute trifft, erfährst du erst am Morgen.</p>}</div>
    <div class="g-werwolf-traenke">
      <button type="button" data-t="heilen" disabled={!s.heil} aria-pressed={heilen} onClick={() => setH(x => !x)}><Zeichen r="hexe" /><span><b class="h">Heilen</b><small>{!s.heil ? 'Verbraucht' : heilen ? 'Wird gerettet' : 'Rettet das Opfer'}</small></span></button>
      <button type="button" data-t="vergiften" disabled={!s.gift} aria-pressed={!!gift} onClick={() => setW(true)}><Zeichen r="hexe" /><span><b class="h">Vergiften</b><small>{!s.gift ? 'Verbraucht' : gift ? `Für ${g.name(gift)}` : 'Tötet jemanden'}</small></span></button>
    </div></NachtSchirm>;
}
function LiebesRunde({ g }: { g: Sp }) {
  const s = g.state, weiter = () => geh(g, L.weiterTeil(g.state, Math.random));
  if (s.teil === 'auf') return <LiebesAnsage g={g} weiter={weiter} />;
  if (s.teil === 'zu') return <Screen ton="farbe" klasse="g-werwolf-szene" titel={`Nacht ${s.nr}`} fuss={<Btn t="weiterschlafen" onClick={weiter}>Weiter schlafen</Btn>}><Fit max={120}>Gerät in die Mitte</Fit><p class="gro">Behaltet für euch, was auf eurer Karte stand. Gleich schlafen alle wieder ein.</p>{dorfVon(s)}</Screen>;
  return <Reihum g={g} k="liebe" art="werwolf" titel="Amors Pfeile" onFertig={weiter} zeigen={p => {
    const mit = s.liebe.includes(p.id) ? s.liebe.find(x => x !== p.id)! : null;
    return <div class="g-werwolf-karte"><Herz /><span class="etikett">{mit ? 'Getroffen' : 'Verfehlt'}</span>{mit ? <><p class="gro">Du bist verliebt in</p><Fit max={130}>{g.name(mit)}</Fit><p class="gro">Stirbt eine Person von euch, stirbt die andere mit.</p></> : <p class="gro">Amors Pfeil ging an dir vorbei. Schau trotzdem, als wäre nichts.</p>}</div>;
  }} />;
}
function LiebesAnsage({ g, weiter }: { g: Sp; weiter: () => void }) {
  const text = useAnsage(['liebende']);
  return <Screen ton="farbe" klasse="g-werwolf-szene" titel={`Nacht ${g.state.nr}`} fuss={<Btn t="herumgeben" onClick={weiter}>Gerät herumgeben</Btn>}><Fit max={120}>Alle wach</Fit><Untertitel>{text}</Untertitel>{dorfVon(g.state)}</Screen>;
}
/** Schirm nach Pause oder Neustart. Verrät weder Rolle noch Stand. */
const Sperre = ({ g, on }: { g: Sp; on: () => void }) => <Screen klasse="g-werwolf-nacht g-werwolf-szene" titel={`Nacht ${g.state.nr}`} fuss={<Still t="nacht-weiter" onClick={on}>Alle Augen sind zu</Still>}>
  <div class="g-werwolf-neutral" data-t="sperre"><Fit max={100}>Weiter in der Nacht</Fit><p class="gro">Gerät in die Mitte, alle Augen zu. Die letzte Ansage kommt gleich noch einmal.</p></div><Mond />{dorfVon(g.state)}</Screen>;
const geheim = (s: WS) => s.phase === 'nacht' && L.schrittVon(s) !== 'liebende';
function Nacht({ g }: { g: Sp }) {
  const s = g.state, x = L.schrittVon(s), key = `${s.nr}-${s.schritt}-${s.teil}`, halt = useHalt();
  useEffect(() => { void nachtklang(!halt); return () => { void nachtklang(false); }; }, [halt]);
  if (x === 'liebende') return <LiebesRunde g={g} />;
  if (x === 'einschlafen') return <Ansagen key={key} g={g} k="einschlafen" pause={3} einbruch={s.schritt === 0} />;
  if (s.teil === 'tun') return <Handlung key={key} g={g} x={x} />;
  return <Ansagen key={key} g={g} k={`${x}-${s.teil}` as Ansage} pause={s.teil === 'zu' ? 2.5 : 0} />;
}

/* ---------- Tag ---------- */
function Tote({ g }: { g: Sp }) {
  const s = g.state, viel = s.neu.length > 2;
  return <div class="g-werwolf-tote" data-t="tote">{s.neu.map(({ id, kummer }) => <div key={id}><Fit max={viel ? 70 : s.neu.length > 1 ? 100 : 160}>{g.name(id)}</Fit>
    {(g.settings.aufdecken || kummer) && <span class="etikett">{g.settings.aufdecken ? ROLLEN[s.rollen[id]].eins : ''}{g.settings.aufdecken && kummer ? ', ' : ''}{kummer ? 'aus Liebeskummer' : ''}</span>}</div>)}</div>;
}
const nachTod = (g: Sp) => geh(g, L.nachTod(g.state));
const weiterText = (s: WS) => L.jaegerDran(s) ? 'Der letzte Schuss' : L.sieg(s) ? 'Zum Ausgang' : s.danach === 'tag' ? 'Zur Diskussion' : 'Die Nacht beginnt';
function Morgen({ g }: { g: Sp }) {
  const s = g.state, n = s.neu.length, text = useAnsage(['aufwachen', n ? n > 1 ? 'morgen-tote' : 'morgen-tot' : 'morgen-ruhig']);
  return <Screen ton="papier" klasse="g-werwolf-szene g-werwolf-morgen" titel={`Tag ${s.nr}`} fuss={<Btn t="weiter" onClick={() => nachTod(g)}>{weiterText(s)}</Btn>}>
    {n ? <><span class="nur">{n > 1 ? 'Diese Nacht nicht überlebt haben' : 'Diese Nacht nicht überlebt hat'}</span><Tote g={g} /></> : <Fit max={150}>Alle leben</Fit>}
    <Untertitel>{text}</Untertitel><Sonne />{dorfVon(s, n)}<div class="g-werwolf-nachtblatt" aria-hidden="true"><Mond /></div>
  </Screen>;
}
function Jaeger({ g }: { g: Sp }) {
  const s = g.state, text = useAnsage(['jaeger']), [w, setW] = useState<string | null>(null), wer = L.mit(s, 'jaeger')[0];
  return <Screen ton="farbe" klasse="g-werwolf-fest" titel="Der letzte Schuss" fuss={<><Btn t="schuss" disabled={!w} onClick={() => { g.sfx('boom'); g.buzz(80); geh(g, L.schiessen(g.state, w)); }}>Schießen</Btn><Btn art="neben" t="daneben" onClick={() => { g.sfx('boom'); geh(g, L.schiessen(g.state, null)); }}>In die Luft</Btn></>}>
    <div class="g-werwolf-ziel"><Zeichen r="jaeger" /><div><span class="nur">Der Jäger war</span><Fit max={100}>{g.name(wer)}</Fit></div></div><Untertitel>{text}</Untertitel>
    <Namen players={leben(g)} gewaehlt={w ? [w] : []} onPick={setW} /></Screen>;
}
const leben = (g: Sp) => g.players.filter(p => L.lebt(g.state, p.id));
const Schuss = ({ g }: { g: Sp }) => <Screen ton="farbe" klasse="g-werwolf-szene" titel="Der letzte Schuss" fuss={<Btn t="weiter" onClick={() => nachTod(g)}>{weiterText(g.state)}</Btn>}><span class="nur">Der Schuss traf</span><Tote g={g} />{dorfVon(g.state, g.state.neu.length)}</Screen>;
function Diskussion({ g }: { g: Sp }) {
  const s = g.state, mit = g.settings.timer > 0, zurWahl = () => { if (g.state.phase === 'diskussion') g.set({ phase: 'wahl' }); };
  const text = useAnsage(['diskussion']), u = useUhr(g, `reden-${s.nr}`, g.settings.timer || 60, { auto: mit, onEnde: () => { g.sfx('zeitUm'); zurWahl(); } });
  return <Screen ton="farbe" klasse="g-werwolf-szene" titel={`Tag ${s.nr}`} fuss={<Btn t="abstimmen" onClick={zurWahl}>Abstimmen</Btn>}>
    {mit ? <UhrAnzeige u={u} /> : <Fit max={150}>Redet</Fit>}<Untertitel>{text}</Untertitel>
    <p class="gro">{L.lebende(s).length} von {s.ids.length} leben noch. Wer tot ist, schweigt.</p>{dorfVon(s)}</Screen>;
}
const niemand: Player = { id: NIEMAND, name: 'Niemand' };
function Wahl({ g }: { g: Sp }) {
  const s = g.state, text = useAnsage([s.stich ? 'stichwahl' : 'abstimmung']), [w, setW] = useState<string[]>([]), [los, setLos] = useState(false);
  const l = [...leben(g), niemand].filter(p => !s.stich || s.stich.includes(p.id)), k = `wahl-${s.nr}${s.stich ? '-stich' : ''}`, titel = s.stich ? 'Stichwahl' : 'Abstimmung';
  if (g.settings.geheim) {
    const fertig = (v: Record<string, string>) => { const z = L.zaehlen(v); geh(g, L.entscheiden(g.state, z.vorn, z.zahl)); };
    if (los || g.ui(k, 0) > 0) return <Reihum<string> g={g} k={k} players={leben(g)} art="werwolf" titel={titel} hinweis="Alle anderen schauen weg. Deine Stimme bleibt geheim." onFertig={fertig} fragen={(p, ab) => <Stimmzettel g={g} l={l} p={p} ab={ab} />} />;
    return <Screen ton="farbe" klasse="g-werwolf-szene" titel={`Tag ${s.nr}`} fuss={<Btn t="wahl-los" onClick={() => setLos(true)}>Geheim abstimmen</Btn>}><Fit max={130}>{titel}</Fit><Untertitel>{text}</Untertitel>
      {s.stich && <p class="gro">Zur Wahl stehen {und(l.map(p => p.name))}.</p>}{dorfVon(s)}</Screen>;
  }
  return <Screen ton="dunkel" klasse="g-werwolf-fest" titel={`Tag ${s.nr}`} fuss={<Btn t="urteil" disabled={!w.length} onClick={() => geh(g, L.entscheiden(g.state, w))}>{w.length > 1 ? s.stich ? 'Keine Einigung' : 'Stichwahl' : w[0] === NIEMAND ? 'Niemand geht' : 'Urteil fällen'}</Btn>}>
    <Fit max={100}>{s.stich ? 'Stichwahl' : 'Wer muss gehen?'}</Fit><Untertitel>{text}</Untertitel>
    <p>Tippt an, wer die meisten Stimmen hat. Bei Gleichstand alle Gleichen.</p>
    <Namen players={l} gewaehlt={w} onPick={id => setW(x => x.includes(id) ? x.filter(y => y !== id) : [...x, id])} /></Screen>;
}
function Stimmzettel({ g, l, p, ab }: { g: Sp; l: Player[]; p: Player; ab: (id: string) => void }) {
  const [w, setW] = useState<string | null>(null);
  return <Screen titel={`Tag ${g.state.nr}`} fuss={<Btn t="stimme" disabled={!w} onClick={() => ab(w!)}>Stimme abgeben</Btn>}><p class="gro">{p.name}, wer muss gehen?</p><Namen players={l} gewaehlt={w ? [w] : []} onPick={setW} /></Screen>;
}
function Urteil({ g }: { g: Sp }) {
  const s = g.state, n = s.neu.length, text = useAnsage([n ? 'urteil' : 'kein-urteil']), z = s.stimmen && Object.entries(s.stimmen).sort((a, b) => b[1] - a[1]);
  return <Screen klasse="g-werwolf-szene" titel={`Tag ${s.nr}`} fuss={<Btn t="weiter" onClick={() => nachTod(g)}>{weiterText(s)}</Btn>}>
    {n ? <><span class="nur">Das Dorf verstößt</span><Tote g={g} /></> : <Fit max={150}>Niemand geht</Fit>}<Untertitel>{text}</Untertitel>
    {z && <p>Stimmen: {z.map(([id, x]) => `${id === NIEMAND ? 'Niemand' : g.name(id)} ${x}`).join(', ')}</p>}{dorfVon(s, n)}</Screen>;
}

/* ---------- Auflösung ---------- */
const AUSGANG = { dorf: ['Das Dorf', 'gewinnt'], woelfe: ['Die Wölfe', 'gewinnen'], liebende: ['Die Liebe', 'gewinnt'], niemand: ['Niemand', 'bleibt übrig'] } as const;
function Ausgang({ g }: { g: Sp }) {
  const s = g.state, x = s.sieg!; useAnsage([`sieg-${x}`]);
  return <Screen ton={x === 'dorf' ? 'farbe' : 'dunkel'} klasse="g-werwolf-ausgang" titel="Die Geschichte endet" fuss={<WeiterKnopf g={g} />}>
    <div class={cx('g-werwolf-finale', x)}><Fit max={130}>{AUSGANG[x][0]}</Fit><Fit max={90}>{AUSGANG[x][1]}</Fit>
      <div class="bild">{x === 'dorf' ? <Sonne /> : <Mond />}{x === 'woelfe' && <Rudel n={L.mit(s, 'wolf').length} />}{x === 'liebende' && <Herz />}<Dorf n={s.ids.length} aus={x === 'dorf' ? 0 : x === 'liebende' ? s.ids.length - 2 : s.ids.length} neu={x === 'dorf' ? 0 : x === 'liebende' ? 0 : s.ids.length} an={x === 'dorf'} /></div></div>
    <h2 class="h g-werwolf-h2">Wer war wer?</h2>
    <ul class="g-werwolf-rollen" data-t="alle-rollen">{ORDNUNG.flatMap(r => L.mit(s, r)).map(id => <li key={id} class={cx(!L.lebt(s, id) && 'tot', s.rollen[id] === 'wolf' && 'wolf')}><Zeichen r={s.rollen[id]} /><b>{g.name(id)}</b>{s.liebe.includes(id) && <Herz />}<span>{ROLLEN[s.rollen[id]].eins}{L.lebt(s, id) ? '' : ', tot'}</span></li>)}</ul>
    <Rundenpunkte g={g} /></Screen>;
}

const spiel: GameModule<WS> = {
  settings: [
    { key: 'woelfe', label: 'Werwölfe', hilfe: 'Automatisch: 1 bis 6 Leute einer, dann 2, ab 12 drei, ab 17 vier', typ: 'zahl', std: 0, min: 0, max: L.maxWoelfe, null: 'auto' },
    { key: 'seherin', label: 'Seherin', hilfe: 'In kleinen Runden kommen Rollen in dieser Reihenfolge ins Dorf', typ: 'schalter', std: 1 },
    { key: 'hexe', label: 'Hexe', typ: 'schalter', std: 1 }, { key: 'jaeger', label: 'Jäger', typ: 'schalter', std: 1 },
    { key: 'beschuetzer', label: 'Beschützer', typ: 'schalter', std: 0 }, { key: 'amor', label: 'Amor', typ: 'schalter', std: 1 },
    { key: 'aufdecken', label: 'Rolle beim Tod zeigen', typ: 'schalter', std: 1 },
    { key: 'geheim', label: 'Abstimmung', hilfe: 'Offen: Alle zeigen auf drei. Geheim: Das Gerät geht herum.', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Offen' }, { wert: 1, label: 'Geheim' }] },
    { ...timer(180, 0, 600, 30, 'timer', 'Redezeit'), null: 'aus' }, runden(1, 10),
  ],
  regeln: [
    'Jeder bekommt geheim eine Rolle. Die Wölfe wissen voneinander, das Dorf weiß nichts.',
    'Nachts liegt das Gerät in der Mitte und alle schließen die Augen. Die Stimme ruft die Rollen nacheinander auf. Nur wer dran ist, schaut hin und tippt.',
    'Rollen werden auch dann aufgerufen, wenn die Person schon tot ist. So verrät die Stimme nichts.',
    'Am Tag redet ihr und verstoßt gemeinsam eine Person. Wer tot ist, schweigt.',
    'Das Dorf gewinnt, wenn kein Wolf mehr lebt. Die Wölfe gewinnen, wenn sie so viele sind wie alle anderen. Solange ein Jäger oder eine Hexe mit Gift lebt, geht es weiter.',
    'Verlieben sich Wolf und Dorf, gewinnen die beiden nur zu zweit. 3 Punkte für die Siegerseite, 1 dazu fürs Überleben.',
  ],
  start: g => L.neuesSpiel(g.players.map(p => p.id), g.settings as unknown as L.Optionen, g.shuffle),
  View({ g }) {
    const s = g.state, halt = useHalt(), [sperre, setSperre] = useState(() => geheim(s)); // Neu geöffnet mitten in der Nacht: erst Augen zu
    useLayoutEffect(() => { if (halt && geheim(g.state)) setSperre(true); }, [halt]);
    useEffect(() => { void vorladen(); }, []);
    if (geheim(s) && (sperre || halt)) return <Sperre g={g} on={() => { g.set(L.nochmalAufrufen(g.state)); setSperre(false); }} />;
    switch (s.phase) {
      case 'aufstellung': return <Aufstellung g={g} />;
      case 'karten': return <Reihum g={g} k="karten" art="werwolf" titel="Karten" onFertig={() => g.set({ phase: 'start' })} zeigen={p => <Karte g={g} p={p} />} />;
      case 'start': return <Beginn g={g} />;
      case 'nacht': return <Nacht g={g} />;
      case 'morgen': return <Morgen key={s.nr} g={g} />;
      case 'jaeger': return <Jaeger g={g} />;
      case 'schuss': return <Schuss g={g} />;
      case 'diskussion': return <Diskussion key={s.nr} g={g} />;
      case 'wahl': return <Wahl key={s.nr + (s.stich ? '-stich' : '')} g={g} />;
      case 'urteil': return <Urteil key={s.nr} g={g} />;
      default: return <Ausgang g={g} />;
    }
  },
};
export default spiel;
