/* node e2e/run.mjs [id ...] [--bilder ordner] [--format handy|klein|quer|tablet|tabletquer|alle] [--gross] [--n 3]
   Ohne id: alle Spiele. Vorher: npx vite build && npx vite preview --port 4173 */
import { existsSync, readdirSync } from 'node:fs';
import { spiele, stopp, FORMATE } from './lib.mjs';
const a = process.argv.slice(2), w = k => { const i = a.indexOf('--' + k); return i < 0 ? null : a.splice(i, 2)[1]; };
const bilder = w('bilder'), format = w('format') ?? 'handy', nn = w('n'), gi = a.indexOf('--gross'), gross = gi >= 0 && !!a.splice(gi, 1);
const ids = a.length ? a : readdirSync(new URL('./games', import.meta.url)).map(f => f.replace('.mjs', ''));
const jobs = []; for (const id of ids) { const m = await import(`./games/${id}.mjs`); for (const f of format === 'alle' ? Object.keys(FORMATE) : [format]) for (const l of m.default) if (!nn || +nn === l.n) jobs.push({ id, f, ...l }); }
let schlecht = 0; const lauf = async () => { let j; while ((j = jobs.shift())) { const t = Date.now(), e = await spiele(j.id, j.n, { opt: j.opt, tempo: j.tempo, format: j.f, bilder: bilder && `${bilder}/${j.f}`, gross }, j.lauf); if (e.length) schlecht++; console.log(`${e.length ? 'FEHLER' : 'ok    '} ${j.id} n=${j.n} ${j.name ?? ''} ${j.f} ${((Date.now() - t) / 1000).toFixed(1)}s${e.map(x => '\n        ' + x).join('')}`); } };
await Promise.all(Array.from({ length: +(process.env.PARALLEL ?? 2) }, lauf)); await stopp(); console.log(schlecht ? `${schlecht} fehlgeschlagen` : 'Alles grün'); process.exit(schlecht ? 1 : 0);
