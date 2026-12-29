import { Seite } from './Seite';
export function Eigene({ id }: { id: string }) { return <Seite titel="Eigene"><p>{id}</p></Seite>; }
