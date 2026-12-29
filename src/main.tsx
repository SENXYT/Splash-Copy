import { render } from 'preact';
import { useEffect } from 'preact/hooks';
import { App as Nativ } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import './ui/theme.css';
import './app/app.css';
import { useDB } from './core/store';
import { useSeite, zurueck } from './app/nav';
import { dienst, neuLaden } from './app/update';
import { Start } from './app/Start';
import { Aufbau } from './app/Aufbau';
import { Spiel } from './app/Spiel';
import { Spieler } from './app/Spieler';
import { Rangliste } from './app/Rangliste';
import { Tipp } from './app/Tipp';
import { Einstellungen } from './app/Einstellungen';
import { Eigene } from './app/Eigene';

function App() {
  const s = useSeite(), db = useDB();
  useEffect(() => { document.documentElement.classList.toggle('gross', db.opt.gross); }, [db.opt.gross]);
  useEffect(() => { const f = () => { if (s.s === 'start') neuLaden(); }; f(); addEventListener('splashh-neu', f); return () => removeEventListener('splashh-neu', f); }, [s.s]);
  switch (s.s) {
    case 'aufbau': return <Aufbau key={s.id} id={s.id} />;
    case 'spiel': return <Spiel />;
    case 'spieler': return <Spieler />;
    case 'rangliste': return <Rangliste />;
    case 'tipp': return <Tipp />;
    case 'einstellungen': return <Einstellungen />;
    case 'eigene': return <Eigene id={s.id} />;
    default: return <Start />;
  }
}
if (Capacitor.isNativePlatform()) void Nativ.addListener('backButton', () => { if (!zurueck()) void Nativ.exitApp(); });
else history.pushState({ n: 1 }, '');
dienst();
render(<App />, document.getElementById('app')!);
