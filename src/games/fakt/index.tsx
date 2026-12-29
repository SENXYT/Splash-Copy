import { useEffect } from 'preact/hooks';
import type { G, GameModule } from '../../core/types';
import { runden, schwierigkeit, timer, ziel } from '../../core/settings';
import { useUhr } from '../../core/sitzung';
import { Art, Btn, Fit, Frage, Namen, Reihum, Rundenpunkte, Screen, UhrAnzeige, WeiterKnopf } from '../../ui/kit';
import { pakete, type Satz } from './inhalt';
import './stil.css';

/** offen: frage → countdown → daumen → aufloesung → punkte. geheim: tippen → aufloesung */
interface S {
  phase: 'frage' | 'countdown' | 'daumen' | 'tippen' | 'aufloesung' | 'punkte';
  satz: Satz; paket: string; geheim: boolean;
  tipps: Record<string, { f: boolean; d: boolean }>; richtig: string[];
  /** wer den Joker schon verbraucht hat (gilt fürs ganze Spiel) */
  joker: string[];
}
type Gg = G<S, Satz>;

function Behauptung({ g }: { g: Gg }) {
  return <div class="g-fakt-satz"><span class="etikett">{g.state.paket}</span><Frage>{g.state.satz.s}</Frage></div>;
}
function Start({ g }: { g: Gg }) {
  return <Screen ton="farbe" mitte titel={`Runde ${g.runde}`} fuss={<Btn t="countdown" onClick={() => g.set({ phase: 'countdown' })}>Countdown starten</Btn>}>
    <Behauptung g={g} />
    <p class="gro">Lies laut vor. Nach dem Countdown zeigen alle: Daumen hoch für Fakt, Daumen runter für Fake.</p>
    <Art id="fakt" klasse="g-fakt-deko" />
  </Screen>;
}
function Countdown({ g }: { g: Gg }) {
  const u = useUhr(g, 'daumen', g.settings.timer, { auto: true, onEnde: () => { g.sfx('tusch'); g.buzz(80); g.set({ phase: 'daumen' }); } });
  return <Screen ton="farbe" mitte titel="Daumen bereit"><Behauptung g={g} /><UhrAnzeige u={u} /></Screen>;
}
function Daumen({ g }: { g: Gg }) {
  return <Screen ton="farbe" mitte titel="Jetzt" fuss={<Btn t="aufloesen" onClick={() => g.set({ phase: 'aufloesung' })}>Auflösen</Btn>}>
    <Behauptung g={g} /><div class="g-fakt-jetzt"><Fit max={130}>Daumen!</Fit></div>
  </Screen>;
}
function Tippen({ g }: { g: Gg }) {
  const s = g.state;
  return <Reihum<{ f: boolean; d: boolean }> g={g} k="tipp" art="fakt" titel={`Runde ${g.runde}`} hinweis="Dein Tipp bleibt geheim."
    onFertig={w => {
      const ok = g.players.filter(p => w[p.id]?.f === s.satz.w).map(p => p.id);
      g.punkt(ok.filter(i => !w[i].d), 1); g.punkt(ok.filter(i => w[i].d), 2);
      g.set({ tipps: w, richtig: ok, joker: [...s.joker, ...g.players.filter(p => w[p.id]?.d).map(p => p.id)], phase: 'aufloesung' });
    }}
    fragen={(p, fertig) => <Tipp g={g} frei={!!g.settings.joker && !s.joker.includes(p.id)} fertig={fertig} />} />;
}
function Tipp({ g, frei, fertig }: { g: Gg; frei: boolean; fertig: (v: { f: boolean; d: boolean }) => void }) {
  const d = g.ui('doppelt', '') === String(g.ui('tipp', 0));
  const ab = (f: boolean) => { g.setUi('doppelt', ''); fertig({ f, d: frei && d }); };
  return <Screen ton="farbe" mitte titel="Fakt oder Fake?" fuss={<><Btn t="tipp-fakt" onClick={() => ab(true)}>Fakt</Btn><Btn art="neben" t="tipp-fake" onClick={() => ab(false)}>Fake</Btn></>}>
    <Behauptung g={g} />
    {frei && <button type="button" class="g-fakt-joker" data-t="joker" aria-pressed={d} onClick={() => { g.sfx('klick'); g.setUi('doppelt', d ? '' : String(g.ui('tipp', 0))); }}>
      <b class="ziff">×2</b><span>{d ? 'Joker liegt: Richtig zählt doppelt.' : 'Joker setzen (nur einmal im Spiel)'}</span></button>}
  </Screen>;
}

/** Auflösung: Ein Fisch mit angeklebtem Bart. Bei Fake fällt der Bart, bei Fakt sitzt er bombenfest. */
function Fisch({ wahr }: { wahr: boolean }) {
  return <svg class={'g-fakt-fisch ' + (wahr ? 'echt' : 'falsch')} viewBox="0 0 240 190" aria-hidden="true">
    <path fill="#ff8a1f" d="M20 86c26-70 122-84 164-24l48-36c10 34 10 88 0 122l-48-36C142 172 46 156 20 86z" />
    <path fill="#17110f" opacity=".18" d="M20 86c34 44 110 56 164 26-44 60-134 48-164-26z" />
    <path fill="#ffd21f" d="M92 36c12-26 42-38 64-32-8 14-8 30-4 46z" />
    <circle cx="70" cy="70" r="18" fill="#f4e9d2" /><circle class="g-fakt-pupille" cx="66" cy="72" r="8" fill="#17110f" />
    <path class="g-fakt-braue" d="M50 44l38-4" stroke="#17110f" stroke-width="7" />
    <path class="g-fakt-mund" d="M34 108q20 14 42 4" stroke="#17110f" stroke-width="6" fill="none" />
    <g class="g-fakt-bart"><path d="M66 90L150 50" stroke="#17110f" stroke-width="2.5" />
      <path fill="#17110f" d="M20 98c14-18 32-16 40-6 8-10 28-12 44 4-12 4-18 2-24-2 16 24 8 62-16 90-6-14-10-14-18-6-2-14-8-18-18-14 4-14 0-20-10-22 8-12 10-24 8-40-2 2-4 0-6-4z" />
      <path d="M36 112q4 22-4 34M58 112q4 30-4 54M74 106q6 22-2 40" stroke="#f4e9d2" stroke-width="3" fill="none" opacity=".55" /></g>
  </svg>;
}
function Urteil({ g, klein }: { g: Gg; klein?: boolean }) {
  const { satz } = g.state;
  useEffect(() => { if (klein) return; g.sfx('trommel'); const t = setTimeout(() => { g.sfx(satz.w ? 'richtig' : 'falsch'); g.buzz([60, 40, 90]); }, 1100); return () => clearTimeout(t); }, []);
  return <div class={'g-fakt-buehne ' + (satz.w ? 'echt' : 'falsch') + (klein ? ' klein' : '')}>
    {!klein && <Fisch wahr={satz.w} />}
    <div class="g-fakt-urteil" data-t="urteil" data-wahr={satz.w ? 1 : 0}><Fit max={klein ? 70 : 105}>{satz.w ? 'Fakt!' : 'Fake!'}</Fit></div>
  </div>;
}
function Aufloesung({ g }: { g: Gg }) {
  const s = g.state, wahl = g.ui<string[]>('richtig', []), alle = wahl.length === g.players.length;
  const eintragen = () => { g.punkt(wahl, 1); g.set({ richtig: wahl, phase: 'punkte' }); };
  const erkl = <div class="g-fakt-erkl"><p class="g-fakt-zitat">{s.satz.s}</p><p class="gro">{s.satz.e}</p></div>;
  if (!s.geheim) return <Screen klasse="g-fakt-aus" titel="Die Wahrheit" fuss={<Btn t="eintragen" onClick={eintragen}>{wahl.length ? `Punkte für ${wahl.length} eintragen` : 'Niemand lag richtig'}</Btn>}>
    <Urteil g={g} />{erkl}
    <div class="g-fakt-wer"><h2 class="h">Wer lag richtig?</h2><button type="button" class="g-fakt-alle" data-t="alle" onClick={() => { g.sfx('klick'); g.setUi('richtig', alle ? [] : g.players.map(p => p.id)); }}>{alle ? 'Keiner' : 'Alle'}</button></div>
    <Namen players={g.players} gewaehlt={wahl} onPick={id => g.setUi('richtig', wahl.includes(id) ? wahl.filter(x => x !== id) : [...wahl, id])} />
  </Screen>;
  return <Screen klasse="g-fakt-aus" titel="Die Wahrheit" fuss={<WeiterKnopf g={g} />}>
    <Urteil g={g} />{erkl}
    <div class="g-fakt-tipps">{g.players.map(p => { const t = s.tipps[p.id], ok = s.richtig.includes(p.id); return <span key={p.id} class={ok ? 'ok' : ''}>{p.name}<b>{t?.f ? 'Fakt' : 'Fake'}{t?.d ? ' ×2' : ''}</b></span>; })}</div>
    <Rundenpunkte g={g} />
  </Screen>;
}
function Punkte({ g }: { g: Gg }) {
  const n = g.state.richtig.length;
  return <Screen titel="Stand" fuss={<WeiterKnopf g={g} />}><Urteil g={g} klein />
    <p class="gro">{n ? `${n} von ${g.players.length} lagen richtig.` : 'Diese Behauptung hat alle erwischt.'}</p><Rundenpunkte g={g} /></Screen>;
}

const spiel: GameModule<S, Satz> = {
  settings: [
    { key: 'modus', label: 'So wird getippt', hilfe: 'Automatisch: bis 6 Leute geheim, ab 7 mit Daumen', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Automatisch' }, { wert: 1, label: 'Daumen' }, { wert: 2, label: 'Geheim' }] },
    { key: 'joker', label: 'Joker „doppelt“ (geheim)', typ: 'schalter', std: 1 },
    timer(3, 3, 15, 1, 'timer', 'Countdown'), runden(10, 30), ziel(), schwierigkeit(),
  ],
  regeln: ['Eine Behauptung erscheint. Stimmt sie, oder ist sie erfunden?', 'Mit Daumen: Nach dem Countdown zeigen alle gleichzeitig hoch oder runter. Danach tippt ihr an, wer richtig lag.', 'Geheim: Reihum tippt jeder für sich auf Fakt oder Fake.', 'Richtig bringt 1 Punkt. Der Joker verdoppelt ihn, aber nur einmal pro Spiel.'],
  pakete,
  eigene: {
    felder: [{ key: 's', label: 'Behauptung' }, { key: 'w', label: 'Stimmt sie? (ja oder nein)' }, { key: 'e', label: 'Kurze Erklärung', optional: true }],
    bauen: f => {
      const s = f.s?.trim(), w = f.w?.trim().toLowerCase() ?? '', ja = ['ja', 'j', 'wahr', 'fakt', 'stimmt'].includes(w);
      return s && (ja || ['nein', 'n', 'falsch', 'fake'].includes(w)) ? { s, w: ja, e: f.e?.trim() || 'Eigene Behauptung.', d: 2 } : null;
    },
    zeigen: t => t.s,
  },
  start(g) {
    const [k] = g.draw(1), m = g.settings.modus, geheim = m === 2 || (m === 0 && g.players.length <= 6);
    return { phase: geheim ? 'tippen' : 'frage', satz: k.v, paket: k.paket, geheim, tipps: {}, richtig: [], joker: g.state?.joker ?? [] };
  },
  View({ g }) {
    const p = g.state.phase;
    if (p === 'frage') return <Start g={g} />;
    if (p === 'countdown') return <Countdown g={g} />;
    if (p === 'daumen') return <Daumen g={g} />;
    if (p === 'tippen') return <Tippen g={g} />;
    if (p === 'punkte') return <Punkte g={g} />;
    return <Aufloesung g={g} />;
  },
};
export default spiel;
