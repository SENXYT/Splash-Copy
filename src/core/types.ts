import type { ComponentType } from 'preact';

export interface Player { id: string; name: string }
export type Stimmung = 'Bluff' | 'Tempo' | 'Quiz' | 'Ehrlich' | 'Kreativ';
export type Saison = 'weihnachten' | 'silvester' | 'karneval' | 'ostern' | 'sommer' | 'halloween';

/** Einstellung, die vor dem Start angezeigt wird. Werte sind immer Zahlen (Schalter: 0/1, Wahl: Index-Wert der Option). */
export interface SettingDef {
  key: string; label: string; hilfe?: string;
  typ: 'zahl' | 'wahl' | 'schalter';
  std: number;
  min?: number; max?: number | ((spieler: number) => number); schritt?: number; einheit?: string;
  /** Text für den Wert 0, z. B. "aus" */
  null?: string;
  optionen?: { wert: number; label: string }[];
}

/** Ein Inhaltspaket = eine Kategorie, die man an- und ausschalten kann. Jeder Eintrag darf `d` (1 leicht, 2 mittel, 3 schwer) tragen. */
export interface Paket<T = any> { id: string; name: string; saison?: Saison; items: T[] }
export interface Karte<T = any> { v: T; paket: string; paketId: string }

export interface FeldDef { key: string; label: string; platzhalter?: string; typ?: 'text' | 'zahl'; optional?: boolean }

export interface GameModule<S = any, T = any> {
  settings: SettingDef[];
  /** Kurzregeln, 3 bis 6 knappe Sätze */
  regeln: string[];
  pakete?: Paket<T>[];
  /** Eigene Inhalte: Formularfelder und Umwandlung in einen Eintrag. null = ungültig */
  eigene?: { felder: FeldDef[]; bauen: (f: Record<string, string>) => T | null; zeigen: (t: T) => string };
  /** Punkte werden gezählt (Standard true) */
  punkte?: boolean;
  /** Baut den Zustand für eine neue Runde. g.runde beginnt bei 1. Muss reines JSON liefern. */
  start: (g: G<S, T>) => S;
  View: ComponentType<{ g: G<S, T> }>;
}

export type Sfx = 'tick' | 'tickHart' | 'buzzer' | 'richtig' | 'falsch' | 'aufdecken' | 'trommel' | 'tusch' | 'boom' | 'klick' | 'punkt' | 'zeitUm';

/** Alles, was ein Spiel von der App braucht. */
export interface G<S = any, T = any> {
  readonly players: Player[];
  readonly settings: Record<string, number>;
  readonly runde: number;
  readonly state: S;
  readonly scores: Record<string, number>;
  /** Punkte, die in der laufenden Runde vergeben wurden */
  readonly rundenPunkte: Record<string, number>;
  name(id: string): string;
  /** Zustand ändern: Teilobjekt oder Funktion. Wird sofort gespeichert. */
  set(p: Partial<S> | ((s: S) => Partial<S>)): void;
  /** n unverbrauchte Inhalte aus den aktiven Kategorien ziehen (merkt sich Verbrauchtes über Spiele hinweg). */
  /** weich: Der Filter ist nur ein Wunsch. Lieber etwas anderes aus den gewählten Kategorien als Passendes aus abgewählten. */
  draw(n?: number, filter?: (t: T, paketId: string) => boolean, weich?: boolean): Karte<T>[];
  punkt(id: string | string[], n: number): void;
  shuffle<X>(a: readonly X[]): X[];
  pick<X>(a: readonly X[]): X;
  sfx(s: Sfx): void;
  buzz(muster?: number | number[]): void;
  /** Nächste Runde oder, wenn Rundenzahl/Punkteziel erreicht ist, Endstand. */
  weiter(): void;
  /** true, wenn weiter() zum Endstand führt */
  istLetzte(): boolean;
  /** Sofort zum Endstand */
  ende(): void;
  /** Kleiner gespeicherter UI-Speicher der Runde (für Reihum, Schritte). */
  ui<X>(key: string, std: X): X;
  setUi(key: string, v: unknown): void;
}
