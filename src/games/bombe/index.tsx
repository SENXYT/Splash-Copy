import { useEffect } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, schwierigkeit, ziel } from '../../core/settings';
import { useHalt, useUhr } from '../../core/sitzung';
import { Btn, Fit, Frage, Namen, Rundenpunkte, Schnipsel, Screen, WeiterKnopf } from '../../ui/kit';
import { pakete, type Kat } from './inhalt';
import './stil.css';

interface S {
  phase: 'bereit' | 'tickt' | 'wer' | 'knall';
  nr: number; kat: string; paket: string; halter: string; lunte: number; opfer: string;
  striche: Record<string, number>; leben: Record<string, number>;
}
const mitLeben = (g: G<S, Kat>) => g.settings.leben > 0;
const dabei = (g: G<S, Kat>) => g.players.filter(p => !mitLeben(g) || g.state.leben[p.id] > 0);
/** Neue Bombe: Kategorie ziehen und eine Lunte zwischen min und max würfeln */
function neueBombe(g: G<S, Kat>) {
  const [k] = g.draw(1), von = g.settings.min, bis = Math.max(von, g.settings.max);
  return { phase: 'bereit' as const, kat: k.v.k, paket: k.paket, lunte: von + Math.random() * (bis - von), opfer: '' };
}
/** Strich für das Opfer, +1 für alle anderen, die noch mitspielen. Bleibt bei Leben nur einer übrig: +3. */
function knall(g: G<S, Kat>, opfer: string) {
  const s = g.state, andere = dabei(g).map(p => p.id).filter(i => i !== opfer);
  const leben = mitLeben(g) ? { ...s.leben, [opfer]: s.leben[opfer] - 1 } : s.leben;
  g.set({ phase: 'knall', opfer, leben, striche: { ...s.striche, [opfer]: (s.striche[opfer] ?? 0) + 1 } });
  g.punkt(andere, 1);
  if (mitLeben(g)) { const rest = g.players.filter(p => leben[p.id] > 0); if (rest.length === 1) g.punkt(rest[0].id, 3); }
}

function Bombe({ ruhig }: { ruhig?: boolean }) {
  return <svg class={'g-bombe-kugel' + (ruhig ? '' : ' wackelt')} viewBox="0 0 200 200" aria-hidden="true">
    <path d="M122 62c6-28 28-34 46-24" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="square" />
    <path class="g-bombe-funke" fill="var(--rot)" d="m170 10 6 18 18-6-10 17 17 10-20 3 3 20-14-14-13 15 1-21-20-2 17-11-11-16 19 6z" />
    <path fill="#17110f" d="m98 46 34 11-7 24-36-10z" /><circle cx="92" cy="122" r="70" fill="#17110f" />
    <path fill="#f4e9d2" d="M42 110c4-22 20-36 38-40 4 8-2 13-11 17-11 6-14 14-15 24-5 5-13 2-12-1z" />
    <path fill="#ff4b2b" d="M56 134h72v12H56z" opacity=".9" />
  </svg>;
}

function Bereit({ g }: { g: G<S, Kat> }) {
  const s = g.state, namen = !!g.settings.namen;
  return <Screen ton="farbe" mitte klasse="g-bombe" titel={mitLeben(g) ? `Bombe ${s.nr}` : `Runde ${g.runde}`} fuss={<Btn t="zuenden" onClick={() => g.set({ phase: 'tickt' })}>Bombe zünden</Btn>}>
    <div class="g-bombe-kopf"><span class="nur">{namen ? 'Die Bombe bekommt' : 'Gib das Gerät an'}</span><Fit max={150}>{g.name(s.halter)}</Fit></div>
    <Bombe ruhig />
    <p class="gro">Nach dem Zünden kommt die Kategorie. Nenn einen Begriff und gib sofort weiter.</p>
    {mitLeben(g) && <Leben g={g} />}
  </Screen>;
}
function Leben({ g }: { g: G<S, Kat> }) {
  return <ul class={'g-bombe-leben' + (g.players.length > 8 ? ' viele' : '')} data-t="leben">{g.players.map(p => <li key={p.id} class={g.state.leben[p.id] > 0 ? '' : 'raus'}><span>{p.name}</span><b aria-label={`${g.state.leben[p.id]} Leben`}>{Array.from({ length: g.settings.leben }, (_, i) => <i key={i} class={i < g.state.leben[p.id] ? 'an' : ''} />)}</b></li>)}</ul>;
}
/** Ticken in zufälligen Schüben. Absichtlich völlig unabhängig von der Restzeit. */
function useTicken(g: G<S, Kat>, aus: boolean) {
  useEffect(() => {
    if (aus) return; let t: ReturnType<typeof setTimeout>, schub = 0, takt = 800;
    const tick = () => {
      g.sfx('tick');
      if (schub > 0) schub--; else if (Math.random() < .14) { schub = 3 + Math.floor(Math.random() * 10); takt = 190 + Math.random() * 180; } else takt = 620 + Math.random() * 380;
      t = setTimeout(tick, takt);
    };
    t = setTimeout(tick, 300); return () => clearTimeout(t);
  }, [aus]);
}
function Tickt({ g }: { g: G<S, Kat> }) {
  const s = g.state, halt = useHalt(), namen = !!g.settings.namen;
  // Die Uhr wird bewusst nirgends angezeigt
  useUhr(g, 'lunte-' + s.nr, s.lunte, { auto: true, tick: false, onEnde: () => { if (g.state.phase !== 'tickt') return; if (namen) knall(g, g.state.halter); else g.set({ phase: 'wer' }); } });
  useTicken(g, halt);
  const weiter = () => { const l = dabei(g), i = l.findIndex(p => p.id === g.state.halter); g.set({ halter: l[(i + 1) % l.length].id }); g.buzz(25); };
  return <Screen ton="farbe" mitte klasse="g-bombe g-bombe-heiss" titel={s.paket} fuss={namen ? <Btn t="bombe-weiter" klasse="g-bombe-riese" onClick={weiter}>Weiter!</Btn> : undefined}>
    <div data-t="kategorie"><Frage>{s.kat}</Frage></div>
    <Bombe />
    {namen ? <div class="g-bombe-kopf" data-t="halter"><span class="nur">Jetzt dran</span><Fit key={s.halter} max={96}>{g.name(s.halter)}</Fit></div>
      : <p class="gro">Sag einen Begriff und reich die Bombe weiter.</p>}
  </Screen>;
}
function Wer({ g }: { g: G<S, Kat> }) {
  useEffect(() => { g.sfx('boom'); g.buzz([220, 80, 420]); }, []);
  return <Screen klasse="g-bombe" titel="Bumm">
    <Fit max={120}>Wer hatte sie?</Fit>
    <Namen players={dabei(g)} onPick={id => { if (g.state.phase === 'wer') knall(g, id); }} />
  </Screen>;
}
/** Explosion: Rasterstern kracht auf, Fetzen fliegen */
function Stern() {
  const zacken = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2, r = i % 2 ? 62 : [99, 88, 95, 80][(i / 2) % 4]; return `${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r).toFixed(1)}`; }).join(' ');
  return <svg class="g-bombe-stern" viewBox="0 0 200 200" aria-hidden="true">
    <defs><pattern id="g-bombe-raster" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#ff4b2b" /><circle cx="4" cy="4" r="2.4" fill="#ffd21f" /></pattern></defs>
    <polygon points={zacken} fill="url(#g-bombe-raster)" stroke="#17110f" stroke-width="3" />
  </svg>;
}
function Striche({ n }: { n: number }) {
  const gruppen = Math.ceil(n / 5);
  return <span class="g-bombe-striche" aria-label={`${n} Striche`}>{Array.from({ length: gruppen }, (_, g) => { const m = Math.min(5, n - g * 5); return <svg key={g} viewBox="0 0 50 40">{Array.from({ length: Math.min(4, m) }, (_, i) => <path key={i} d={`M${8 + i * 10} 4l-2 32`} />)}{m === 5 && <path d="M1 30 47 8" />}</svg>; })}</span>;
}
function Knall({ g }: { g: G<S, Kat> }) {
  const s = g.state, leben = mitLeben(g), rest = dabei(g), schluss = leben && rest.length <= 1;
  useEffect(() => { if (!g.settings.namen) return; g.sfx('boom'); g.buzz([220, 80, 420]); }, []);
  const nochmal = () => {
    const l = g.players, i = l.findIndex(p => p.id === s.opfer), halter = [...l.slice(i), ...l.slice(0, i)].find(p => s.leben[p.id] > 0)!.id;
    g.set({ ...neueBombe(g), nr: s.nr + 1, halter });
  };
  const nurDiese = { ...g, players: g.players, rundenPunkte: Object.fromEntries(rest.filter(p => p.id !== s.opfer).map(p => [p.id, schluss ? 4 : 1])) } as G;
  return <Screen ton="farbe" klasse="g-bombe g-bombe-aus" titel="Bumm" fuss={!leben ? <WeiterKnopf g={g} ruhe={1500} /> : schluss ? <Btn t="naechste" ruhe={1500} onClick={() => g.ende()}>Endstand</Btn> : <Btn t="naechste" ruhe={1500} onClick={nochmal}>Nächste Bombe</Btn>}>
    <div class="g-bombe-plakat"><Stern /><Schnipsel n={26} /><div class="g-bombe-name" data-t="opfer"><Fit max={130}>{g.name(s.opfer)}</Fit></div></div>
    <div class="g-bombe-bilanz"><Striche n={s.striche[s.opfer] ?? 1} />
      <p class="gro">{leben ? (s.leben[s.opfer] > 0 ? `Noch ${s.leben[s.opfer]} Leben.` : 'Kein Leben mehr. Raus!') : 'Ein Strich. Alle anderen bekommen einen Punkt.'}{schluss && ` ${g.name(rest[0].id)} bleibt übrig und bekommt 3 Extrapunkte.`}</p></div>
    {leben && <Leben g={g} />}
    <Rundenpunkte g={nurDiese} />
  </Screen>;
}

const spiel: GameModule<S, Kat> = {
  settings: [
    { key: 'namen', label: 'Name anzeigen', hilfe: 'Aus: Bombe frei weiterreichen, nach dem Knall tippt ihr an, wer sie hatte.', typ: 'schalter', std: 1 },
    { key: 'min', label: 'Kürzeste Lunte', typ: 'zahl', std: 15, min: 5, max: 90, schritt: 5, einheit: 's' },
    { key: 'max', label: 'Längste Lunte', typ: 'zahl', std: 60, min: 10, max: 180, schritt: 5, einheit: 's' },
    { key: 'leben', label: 'Leben', hilfe: 'Mit Leben spielt ihr, bis nur noch einer übrig ist. Runden und Punkteziel gelten dann nicht.', typ: 'zahl', std: 0, min: 0, max: 3, schritt: 1, null: 'aus' },
    runden(5), ziel(), schwierigkeit(),
  ],
  regeln: ['Wer die Bombe hält, nennt einen Begriff zur Kategorie und gibt sie weiter. Nichts doppelt.', 'Wann sie hochgeht, weiß niemand. Auch die App verrät es nicht.', 'Wer sie beim Knall hat, bekommt einen Strich. Alle anderen bekommen einen Punkt.', 'Mit Leben scheidet aus, wer keines mehr hat. Der Letzte gewinnt 3 Extrapunkte.'],
  pakete,
  eigene: { felder: [{ key: 'k', label: 'Kategorie', platzhalter: 'Dinge, die …' }], bauen: f => f.k?.trim() ? { k: f.k.trim(), d: 2 } : null, zeigen: t => t.k },
  start(g) {
    const alt = g.state as S | null, l = g.players;
    const leben = Object.fromEntries(l.map(p => [p.id, g.settings.leben]));
    return { ...neueBombe(g), nr: 1, halter: alt?.opfer || g.pick(l).id, striche: alt?.striche ?? {}, leben };
  },
  View({ g }) {
    const p = g.state.phase;
    if (p === 'bereit') return <Bereit g={g} />;
    if (p === 'tickt') return <Tickt g={g} />;
    if (p === 'wer') return <Wer g={g} />;
    return <Knall g={g} />;
  },
};
export default spiel;
