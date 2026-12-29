import { Component, type ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { GameModule } from '../core/types';
import { metaVon } from '../games/meta';
import { ladeSpiel } from '../games';
import { anhalten, beenden, fortsetzen, makeG, nochmal, rangliste, S, sichern, useHalt, useSitzung, verlassen } from '../core/sitzung';
import { wach } from '../core/wach';
import { audio, sfx } from '../core/ton';
import { Art, Btn, Fit, Rundenpunkte, Schnipsel, Screen } from '../ui/kit';
import { sperre, zurStart } from './nav';
import { Regelblatt } from './Regelblatt';

class Netz extends Component<{ children: ComponentChildren }, { e: boolean }> {
  state = { e: false }; static getDerivedStateFromError() { return { e: true }; }
  componentDidCatch(e: unknown) { console.error(e); }
  render() { return this.state.e ? <div class="decke"><h2 class="h gr">Da ist was gerissen</h2><p>Diese Runde lässt sich nicht weiterspielen. Deine Spieler und die Rangliste sind sicher.</p><Btn t="abbruch" onClick={() => { beenden(); zurStart(); }}>Zur Startseite</Btn></div> : this.props.children; }
}
function Ende({ m }: { m: GameModule }) {
  const l = rangliste(S!), sieger = l.filter(x => x.platz === 1), g = makeG(m), mitPunkten = m.punkte !== false && l.some(x => x.p !== 0);
  useEffect(() => { sfx('tusch'); }, []);
  return <Screen klasse="ende" ton="farbe" titel="Endstand" fuss={<><Btn t="nochmal" onClick={() => nochmal(m)}>Nochmal</Btn><Btn art="neben" t="fertig" onClick={() => { beenden(); zurStart(); }}>Anderes Spiel</Btn></>}>
    <Schnipsel n={40} />
    {mitPunkten ? <><div class="sieger"><span class="nur">{sieger.length > 1 ? 'Es gewinnen' : 'Es gewinnt'}</span>{sieger.length <= 3 ? sieger.map(x => <Fit key={x.id} max={170}>{x.name}</Fit>) : <Fit max={130}>{`${sieger.length} zugleich`}</Fit>}</div><Rundenpunkte g={{ ...g, scores: S!.scores, players: S!.players, rundenPunkte: {} } as any} /></>
      : <div class="sieger"><Fit max={190}>Das war’s</Fit><Art id={S!.gameId} /></div>}
  </Screen>;
}
export function Spiel() {
  const s = useSitzung(), halt = useHalt(), [mod, setMod] = useState<GameModule | null>(null), [menue, setMenue] = useState(false), [regeln, setRegeln] = useState(false); const offen = useRef(false); offen.current = regeln;
  useEffect(() => { let weg = false; const x = S ?? fortsetzen(); if (!x) { zurStart(); return; } ladeSpiel(x.gameId).then(m => { if (!weg) setMod(m); }, () => { S && verlassen(); zurStart(); }); void wach(true); return () => { weg = true; void wach(false); anhalten(false); if (S) verlassen(); }; }, []);
  useEffect(() => {
    const v = () => { if (document.hidden && S?.phase === 'spiel') { anhalten(true); setMenue(true); } }, p = () => sichern();
    document.addEventListener('visibilitychange', v); addEventListener('pagehide', p);
    sperre.f = () => { if (!S || S.phase === 'ende') { beenden(); zurStart(); return true; } if (offen.current) { setRegeln(false); return true; } anhalten(true); setMenue(true); return true; };
    return () => { document.removeEventListener('visibilitychange', v); removeEventListener('pagehide', p); sperre.f = null; };
  }, []);
  const g = useMemo(() => mod && makeG(mod), [mod]);
  if (!s || !mod || !g || s.state == null) return null;
  const m = metaVon(s.gameId), V = mod.View;
  return <div class="spiel" data-game={s.gameId} data-runde={s.runde} data-phase={s.phase} style={{ '--c': m.c, '--ci': m.i, '--cr': m.r, ...(m.c === '#17110f' ? { '--hb': '#ff4b2b', '--hi': '#17110f' } : m.c === '#f4e9d2' ? { '--nb': '#ffd21f' } : {}), height: '100%' } as any}><Netz>
    {s.phase === 'ende' ? <Ende m={mod} /> : <div class="feld-innen" style={{ height: '100%' }} inert={menue}><V key={s.runde + ':' + s.am} g={g} /></div>}
    {s.phase === 'spiel' && !menue && <button type="button" class="zu" aria-label="Pause" data-t="pause" onClick={() => { anhalten(true); setMenue(true); }}><svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 3h5v18H5zM14 3h5v18h-5z" /></svg></button>}
    {menue && <div class="decke" data-t="menue">{regeln ? <><Regelblatt m={mod} titel={m.titel} /><Btn t="regeln-zu" onClick={() => setRegeln(false)}>Zurück</Btn></> : <><Fit max={120}>Pause</Fit><Btn t="weiterspielen" onClick={() => { audio(); anhalten(false); setMenue(false); }}>Weiterspielen</Btn><Btn art="neben" t="regeln" onClick={() => setRegeln(true)}>Kurzregeln</Btn><Btn art="still" t="spaeter" onClick={() => { verlassen(); zurStart(); }}>Später weiterspielen</Btn>{mod.punkte !== false && <Btn art="still" t="abrechnen" onClick={() => { anhalten(false); setMenue(false); g.ende(); }}>Jetzt abrechnen</Btn>}<Btn art="still" t="beenden" onClick={() => { beenden(); zurStart(); }}>Spiel verwerfen</Btn></>}</div>}
  </Netz></div>;
}
