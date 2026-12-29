import { useEffect } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, schwierigkeit, timer, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Art, Btn, Fit, Namen, Reihum, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf } from '../../ui/kit';
import { pakete, type Wort } from './inhalt';
import './stil.css';

interface S {
  phase: 'karten' | 'reden' | 'wer' | 'verdacht' | 'ansage' | 'daneben' | 'treffer' | 'aufloesung';
  wort: string; paket: string; imp: string[]; dran: number;
  /** enttarnte Imposter */ gefunden: string[]; /** dürfen in dieser Runde nicht mehr buzzern */ gesperrt: string[];
  wer?: string; ziel?: string; ende?: 'gefunden' | 'zeit' | 'keiner' | 'wort' | 'verplappert';
}
type P = { g: G<S, Wort> };

const offen = (g: G<S, Wort>) => g.state.imp.filter(i => !g.state.gefunden.includes(i));
const darf = (g: G<S, Wort>, s = g.state) => g.players.filter(p => !s.gesperrt.includes(p.id) && !s.gefunden.includes(p.id));
/** Runde ohne vollständige Enttarnung zu Ende: freie Imposter kassieren 3 */
function imposterGewinnt(g: G<S, Wort>, ende: 'zeit' | 'keiner') {
  const frei = offen(g); g.set({ phase: 'aufloesung', ende }); g.punkt(frei, 3);
}

/** Der dicke rote Knopf, als Schnitt von der Seite */
function Knopf() {
  return <svg viewBox="0 0 200 150" aria-hidden="true">
    <path d="M8 106h184l8 34H0z" fill="var(--k)" /><ellipse cx="100" cy="106" rx="92" ry="22" fill="var(--p)" stroke="var(--k)" stroke-width="5" />
    <g class="g-buzzer-kappe"><path d="M30 68v34c0 24 140 24 140 0V68z" fill="var(--rot)" stroke="var(--k)" stroke-width="5" />
      <path d="M30 68C30 26 60 6 100 6s70 20 70 62c0 24-140 24-140 0z" fill="var(--rot)" stroke="var(--k)" stroke-width="5" />
      <path d="M50 52c6-20 24-32 46-33" fill="none" stroke="var(--p)" stroke-width="10" stroke-linecap="round" /></g>
  </svg>;
}
function Reden({ g }: P) {
  const s = g.state, u = useUhr(g, 'reden', g.settings.timer, { auto: true, onEnde: () => { g.sfx('zeitUm'); imposterGewinnt(g, 'zeit'); } });
  const n = g.players.length, ab = (i: number) => { while (s.gefunden.includes(g.players[i % n].id)) i++; return i % n; }, platz = ab(s.dran), dran = g.players[platz];
  return <Screen ton="farbe" klasse="g-buzzer-reden" titel={`Runde ${g.runde}${s.imp.length > 1 ? ` · noch ${offen(g).length} Imposter` : ''}`}
    fuss={<Btn t="hinweis" art="neben" onClick={() => g.set({ dran: platz + 1 })}>Nächster Hinweis</Btn>}>
    <div class="g-buzzer-dran"><span class="nur">Ein Hinweis von</span><Fit max={120}>{dran.name}</Fit></div>
    <button type="button" class="g-buzzer-knopf" data-t="buzz" aria-label="Buzzern" onClick={() => { g.sfx('buzzer'); g.buzz(120); g.set({ phase: 'wer' }); }}>
      <Knopf /><span class="h">Erkannt!</span></button>
    <div class="g-buzzer-uhr"><UhrAnzeige u={u} klein /></div>
  </Screen>;
}
function Wer({ g }: P) {
  const s = g.state, aus = g.players.filter(p => s.gesperrt.includes(p.id) || s.gefunden.includes(p.id)).map(p => p.id);
  return <Screen titel="Die Uhr steht" fuss={<Btn art="still" t="fehlalarm" onClick={() => g.set({ phase: 'reden' })}>Fehlalarm, zurück</Btn>}>
    <Fit max={110}>Wer hat gehauen?</Fit>
    <Namen players={g.players} aus={aus} onPick={id => g.set({ wer: id, phase: 'verdacht' })} />
  </Screen>;
}
function Verdacht({ g }: P) {
  const s = g.state, wer = s.wer!;
  const tippe = (id: string) => {
    if (s.imp.includes(id)) {
      const gefunden = [...s.gefunden, id], alle = s.imp.every(i => gefunden.includes(i));
      g.set({ ziel: id, gefunden, phase: alle ? 'aufloesung' : 'treffer', ende: alle ? 'gefunden' : undefined });
      g.punkt(wer, 3); g.sfx('richtig');
    } else {
      g.set({ ziel: id, gesperrt: [...s.gesperrt, wer], phase: 'daneben' });
      g.punkt(wer, -g.settings.falsch); g.sfx('falsch');
    }
  };
  return <Screen titel={`${g.name(wer)} buzzert`} fuss={<Btn t="wort-ansagen" art="neben" onClick={() => g.set({ phase: 'ansage' })}>Ich weiß das Wort</Btn>}>
    <Fit max={110}>Wer blufft?</Fit>
    <Namen players={g.players} aus={[wer, ...s.gefunden]} onPick={tippe} />
  </Screen>;
}
function Ansage({ g }: P) {
  const s = g.state, wer = s.wer!, imp = s.imp.includes(wer);
  const stimmt = () => {
    if (imp) { g.set({ phase: 'aufloesung', ende: 'wort' }); g.punkt(wer, 3); g.sfx('richtig'); }
    // Wer das Wort kennt und ausplaudert, verdirbt die Runde
    else { g.set({ phase: 'aufloesung', ende: 'verplappert' }); g.punkt(wer, -g.settings.falsch); g.sfx('falsch'); }
  };
  const falsch = () => {
    g.sfx('falsch');
    if (!imp) { g.set({ gesperrt: [...s.gesperrt, wer], phase: 'daneben', ziel: undefined }); g.punkt(wer, -g.settings.falsch); return; }
    const gefunden = [...s.gefunden, wer], alle = s.imp.every(i => gefunden.includes(i));
    g.set({ gefunden, ziel: wer, phase: alle ? 'aufloesung' : 'treffer', ende: alle ? 'gefunden' : undefined });
    g.punkt(g.players.filter(p => p.id !== wer).map(p => p.id), 1);
  };
  return <Screen ton="farbe" mitte titel="Alle hören zu" fuss={<><Btn t="stimmt" onClick={stimmt}>Stimmt</Btn><Btn t="stimmt-nicht" art="neben" onClick={falsch}>Falsch</Btn></>}>
    <Fit max={150}>{g.name(wer)}</Fit>
    <p class="gro">Sag das Geheimwort jetzt laut. Die anderen entscheiden, ob es stimmt.</p>
  </Screen>;
}
function Daneben({ g }: P) {
  const s = g.state, rest = darf(g).length, minus = g.settings.falsch;
  return <Screen ton="farbe" mitte klasse="g-buzzer-daneben" titel="Falsch gebuzzert" fuss={<Btn t="weiter" onClick={() => rest ? g.set({ phase: 'reden' }) : imposterGewinnt(g, 'keiner')}>{rest ? 'Weiterspielen' : 'Auflösen'}</Btn>}>
    <Fit max={130}>{g.name(s.wer!)}</Fit>
    <span class="h g-buzzer-minus">{minus ? `−${minus}` : 'Daneben'}</span>
    <p class="gro">{minus ? 'Daneben. ' : ''}In dieser Runde wird für {g.name(s.wer!)} nicht mehr gebuzzert. {!rest && 'Damit kann niemand mehr buzzern.'}</p>
  </Screen>;
}
function Treffer({ g }: P) {
  const s = g.state, rest = darf(g).length;
  return <Screen ton="farbe" mitte titel="Enttarnt" fuss={<Btn t="weiter" onClick={() => rest ? g.set({ phase: 'reden' }) : imposterGewinnt(g, 'keiner')}>{rest ? 'Weiterjagen' : 'Auflösen'}</Btn>}>
    <Fit max={150}>{g.name(s.ziel!)}</Fit>
    <p class="gro">blufft wirklich und ist raus aus der Runde. Noch {offen(g).length === 1 ? 'ein Imposter versteckt sich' : `${offen(g).length} Imposter verstecken sich`}.</p>
  </Screen>;
}
/** Rasterscheiben, aus denen der Buzzer besteht und in die er zerspringt */
const SCHEIBEN = (() => {
  const o: { x: number; y: number; f: string }[] = [];
  for (let y = 34; y <= 164; y += 16) for (let x = 24; x <= 176; x += 16) {
    const kuppel = y <= 118 && ((x - 100) / 78) ** 2 + ((y - 118) / 90) ** 2 <= 1, sockel = y > 118 && y <= 164;
    if (kuppel || sockel) o.push({ x, y, f: kuppel ? 'var(--rot)' : y > 140 ? 'var(--k)' : 'var(--p)' });
  }
  return o;
})();
function Splitter() {
  return <svg class="g-buzzer-splitter" viewBox="0 0 200 200" aria-hidden="true">{SCHEIBEN.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={8.6} fill={c.f}
    style={{ '--x': `${Math.round((c.x - 100) * 2.6 + ((i * 37) % 31) - 15)}px`, '--y': `${Math.round((c.y - 110) * 2.4 + ((i * 53) % 41) - 20)}px` } as any} />)}</svg>;
}
function Aufloesung({ g }: P) {
  const s = g.state;
  useEffect(() => { g.sfx('trommel'); const t = setTimeout(() => { g.sfx('boom'); g.buzz([60, 40, 100]); }, 650); return () => clearTimeout(t); }, []);
  const satz = {
    gefunden: s.imp.length > 1 ? 'Alle enttarnt.' : 'Damit ist die Tarnung dahin.',
    zeit: 'Die Zeit ist um. Wer noch versteckt war, bekommt 3.',
    keiner: 'Niemand darf mehr buzzern. Wer noch versteckt war, bekommt 3.',
    wort: `${g.name(s.wer ?? '')} hat das Wort erraten.`,
    verplappert: `${g.name(s.wer ?? '')} hat das Wort verraten, kannte es aber von der eigenen Karte.`,
  }[s.ende!];
  return <Screen ton="farbe" titel={s.imp.length > 1 ? 'Die Imposter waren' : 'Der Imposter war'} fuss={<WeiterKnopf g={g} />}>
    <div class="g-buzzer-knall">
      <div class="g-buzzer-namen" data-t="imposter-namen">{s.imp.map(i => <Fit key={i} max={s.imp.length > 1 ? 80 : 170}>{g.name(i)}</Fit>)}<Art id="buzzer" /></div>
      <Splitter />
    </div>
    <p class="gro">Das Wort war <b>{s.wort}</b>. {satz}</p>
    <Rundenpunkte g={g} />
  </Screen>;
}

const spiel: GameModule<S, Wort> = {
  settings: [
    { key: 'imposter', label: 'Imposter', hilfe: 'Wie viele das Wort nicht kennen', typ: 'zahl', std: 1, min: 1, max: n => Math.max(1, Math.floor((n - 1) / 2)) },
    { key: 'falsch', label: 'Minus für falsches Buzzern', typ: 'zahl', std: 1, min: 0, max: 3 },
    timer(180, 60, 600, 30), runden(5), ziel(), schwierigkeit(),
  ],
  regeln: ['Alle sehen nacheinander ihre Karte. Darauf steht dasselbe Wort, nur der Imposter geht leer aus.', 'Reihum gibt jeder einen Hinweis. Wer den Imposter erkannt hat, haut sofort auf den Buzzer.', 'Richtig gebuzzert bringt 3 Punkte. Falsch gebuzzert kostet, und du darfst in der Runde nicht mehr.', 'Der Imposter darf mitbuzzern oder das Wort laut raten. Stimmt es, bekommt er 3, sonst fliegt er auf und alle anderen bekommen 1.', 'Ist die Zeit um oder darf niemand mehr buzzern, bekommt der versteckte Imposter 3 Punkte.'],
  pakete,
  eigene: { felder: [{ key: 'w', label: 'Wort' }], bauen: f => f.w?.trim() ? { w: f.w.trim(), d: 2 } : null, zeigen: t => t.w },
  start(g) {
    const [k] = g.draw(1), imp = g.shuffle(g.players).slice(0, g.settings.imposter).map(p => p.id);
    return { phase: 'karten', wort: k.v.w, paket: k.paket, imp, dran: Math.floor(Math.random() * g.players.length), gefunden: [], gesperrt: [] };
  },
  View({ g }) {
    const s = g.state;
    if (s.phase === 'karten') return <Reihum g={g} k="karten" art="buzzer" titel="Karten" onFertig={() => g.set({ phase: 'reden' })} zeigen={p => s.imp.includes(p.id)
      ? <><span class="etikett">Kein Wort für dich</span><Fit max={120}>Du bist</Fit><Fit max={150}>Imposter</Fit></>
      : <><span class="etikett">{s.paket}</span><Fit max={150}>{s.wort}</Fit></>} />;
    if (s.phase === 'reden') return <Reden g={g} />;
    if (s.phase === 'wer') return <Wer g={g} />;
    if (s.phase === 'verdacht') return <Verdacht g={g} />;
    if (s.phase === 'ansage') return <Ansage g={g} />;
    if (s.phase === 'daneben') return <Daneben g={g} />;
    if (s.phase === 'treffer') return <Treffer g={g} />;
    return <Aufloesung g={g} />;
  },
};
export default spiel;
