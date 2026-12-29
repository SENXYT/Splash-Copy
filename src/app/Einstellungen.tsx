import { useState } from 'preact/hooks';
import { ersetzen, save, useDB, type DB } from '../core/store';
import { beenden } from '../core/sitzung';
import { sfx, vibrieren } from '../core/ton';
import { Seite } from './Seite';
import { Sicher } from './Spieler';
import './seiten.css';

const SCHALTER: [keyof DB['opt'], string, string][] = [
  ['ton', 'Ton', 'Buzzer, Tusch und Ticken'],
  ['vibration', 'Vibration', 'Kurzes Rütteln, wenn das Gerät es kann'],
  ['gross', 'Große Schrift', 'Alles eine Nummer größer'],
  ['wach', 'Bildschirm an lassen', 'Während eines Spiels wird nicht abgedunkelt'],
  ['stimme', 'Werwolf-Stimme', 'Die Spielleitung spricht. Sonst liest niemand vor.'],
];

export function Einstellungen() {
  const db = useDB(), [meldung, setM] = useState('');
  return <Seite titel="Einstellungen">
    <div class="zwei">
      <div class="es-pult">{SCHALTER.map(([k, name, hilfe]) => <button type="button" key={k} role="switch" aria-checked={db.opt[k]} data-t={'schalter-' + k}
        onClick={() => { save(d => { d.opt[k] = !d.opt[k]; }); sfx('klick'); if (k === 'vibration') vibrieren(60); }}>
        <span><b class="h">{name}</b><small>{hilfe}</small></span><em class="ziff">{db.opt[k] ? 'An' : 'Aus'}</em>
      </button>)}</div>
      <div>
        <section class="block"><h2 class="h">Aufräumen</h2>
          <button type="button" class="btn still breit" data-t="vergessen" onClick={() => { save(d => { d.benutzt = {}; }); setM('Erledigt. Alle Fragen und Wörter gelten wieder als neu.'); }}>Gespielte Inhalte vergessen</button>
          <Sicher t="alles-weg" klasse="btn still breit es-rot" ja="Ja, alles löschen" frage="Spieler, Gruppen, Rangliste, Tippspiel, eigene Inhalte, Einstellungen und das laufende Spiel: alles weg. Wirklich?" onJa={() => { beenden(); (ersetzen({}), indexedDB?.deleteDatabase('splashh-bilder')); setM('Alles gelöscht. Splashh ist wieder wie neu.'); }}>Alles löschen</Sicher>
          {meldung && <p class="sp-ok" role="status" data-t="meldung">{meldung}</p>}
        </section>
        <section class="block es-ueber"><h2 class="h">Über</h2>
          <p class="gro">Splashh ist kostenlos, ohne Werbung, ohne Konto. Deine Daten bleiben nur auf diesem Gerät.</p>
          <p>Die Werwolf-Stimme ist künstlich erzeugt (Qwen3-TTS, Apache 2.0).</p>
          <p>Schriften: Anybody, Familjen Grotesk, Jersey 10 (SIL Open Font License).</p>
        </section>
      </div>
    </div>
  </Seite>;
}
