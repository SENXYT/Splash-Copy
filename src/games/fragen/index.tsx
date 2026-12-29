import type { G, GameModule } from '../../core/types';
import { runden } from '../../core/settings';
import { Art, Btn, Fit, Frage as Satz, Screen } from '../../ui/kit';
import { pakete, type Frage } from './inhalt';
import './stil.css';

interface S { f: string; a: string; d: number; paket: string; reihe: string[]; wer: string; nr: number }
const TIEFEN = ['albern', 'persönlich', 'tief'];

/** Welche Tiefe die nächste Karte haben soll, 0 = egal */
export const tiefe = (modus: number, runde: number, runden: number) => modus === 1 ? 1 : modus === 2 ? 3 : modus === 3 ? 0 : Math.min(3, 1 + Math.floor((runde - 1) * 3 / Math.max(3, runden)));
function karte(g: G<S, Frage>) {
  const d = tiefe(g.settings.tiefe, g.runde, g.settings.runden);
  const [k] = g.draw(1, d ? (t, p) => t.d === d || p === 'eigene' : undefined, true);
  return { f: k.v.f, a: k.v.a, d: k.v.d, paket: k.paket };
}

/** Arcade-Zähler: die alte Zahl rollt nach oben raus, die neue rein */
function Zaehler({ n, von }: { n: number; von: number }) {
  return <div class="g-fragen-zaehler ziff" data-t="zaehler"><span key={n}>{n > 1 && <b>{String(n - 1).padStart(2, '0')}</b>}<b>{String(n).padStart(2, '0')}</b></span><small>/{von}</small></div>;
}

const spiel: GameModule<S, Frage> = {
  punkte: false,
  settings: [
    { key: 'tiefe', label: 'Tiefe', hilfe: 'Steigend beginnt albern und wird immer tiefer.', typ: 'wahl', std: 0, optionen: [{ wert: 0, label: 'Steigend' }, { wert: 1, label: 'Nur albern' }, { wert: 2, label: 'Nur tief' }, { wert: 3, label: 'Gemischt' }] },
    { ...runden(10, 100), label: 'Fragen' },
  ],
  regeln: ['Eine Karte, eine Frage. Wer genannt ist, antwortet zuerst, dann der Rest, wer mag.', 'Mit „Nachhaken“ kommt eine Anschlussfrage.', 'Passt eine Frage nicht, überspringt sie einfach.', 'Es gibt keine Punkte. Hört zu.'],
  pakete,
  eigene: {
    felder: [{ key: 'f', label: 'Frage' }, { key: 'a', label: 'Anschlussfrage', optional: true }, { key: 'd', label: 'Tiefe von 1 (albern) bis 3 (tief)', typ: 'zahl', optional: true }],
    bauen: f => f.f?.trim() ? { f: f.f.trim(), a: f.a?.trim() || 'Und warum?', d: (Math.min(3, Math.max(1, Math.round(Number(f.d) || 2)))) as 1 | 2 | 3 } : null,
    zeigen: t => t.f,
  },
  start(g) {
    const reihe: string[] = g.state?.reihe ?? g.shuffle(g.players).map(p => p.id);
    return { ...karte(g), reihe, wer: reihe[(g.runde - 1) % reihe.length], nr: 0 };
  },
  View({ g }) {
    const s = g.state, nach = g.ui('nach', false);
    return <Screen ton="farbe" titel={s.paket} fuss={<>
      <Btn t="naechste" onClick={() => g.weiter()}>{g.istLetzte() ? 'Schluss für heute' : 'Nächste Frage'}</Btn>
      <Btn art="still" t="ueberspringen" onClick={() => { g.set({ ...karte(g), nr: s.nr + 1 }); g.setUi('nach', false); }}>Überspringen</Btn></>}>
      <div class="g-fragen-kopf">
        <Zaehler n={g.runde} von={g.settings.runden} />
        <div class="g-fragen-pegel" data-t="pegel" data-d={s.d} aria-label={`Tiefe: ${TIEFEN[s.d - 1]}`}>{TIEFEN.map((t, i) => <i key={t + s.nr + '-' + g.runde} class={i < s.d ? 'an' : ''} />)}<span>{TIEFEN[s.d - 1]}</span></div>
      </div>
      <div><span class="nur">Es beginnt</span><Fit max={96}>{g.name(s.wer)}</Fit></div>
      <div class="g-fragen-karte" key={g.runde + '-' + s.nr} data-t="karte">
        <Satz>{s.f}</Satz>
        {nach ? <p class="g-fragen-nach" data-t="anschluss">{s.a}</p> : <button type="button" class="g-fragen-haken" data-t="nachhaken" onClick={() => { g.sfx('aufdecken'); g.setUi('nach', true); }}>Nachhaken</button>}
        <Art id="fragen" />
      </div>
    </Screen>;
  },
};
export default spiel;
