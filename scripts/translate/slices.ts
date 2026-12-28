#!/usr/bin/env bun
/**
 * slices.ts — the commentary for each part, where no line of the scan says which part it is.
 *
 *   bun scripts/translate/slices.ts <text id> [--only 3.]     work/translate/<id>/slices/<part>.txt
 *
 * align.ts follows a scan that has our chapters in our order. The epics are printed in
 * another recension, so their chapters are found by their verses (scripts/nilakantha.ts).
 * The Rāmāyaṇa has two commentaries, each under its letter.
 */
import * as fs from 'fs';
import * as path from 'path';
import { workDir, arg } from './lib';
import { notes } from '../nilakantha';

const id = process.argv[2];
if (!id || id.startsWith('--')) { console.error('usage: bun scripts/translate/slices.ts <text id> [--only <prefix>]'); process.exit(1); }
const only = arg('--only') ?? '';
const by: [string, string | undefined][] = id === 'ramayana' ? [['T.', undefined], ['G.', 'govindaraja']] : [['N.', undefined]];
const all = by.map(([sign, name]) => [sign, notes(id, name)] as const);
const dir = path.join(workDir(id), 'slices');
fs.mkdirSync(dir, { recursive: true });
let n = 0; const none: string[] = [];
for (const p of all[0][1].parts) {
  if (!p.startsWith(only)) continue;
  const out = all.map(([sign, a]) => { const l = a.of(p); if (!l) none.push(`${p} ${sign}`); return `== ${sign}\n${(l ?? ['(not found in the scan)']).join('\n')}\n`; });
  fs.writeFileSync(path.join(dir, `${p}.txt`), out.join('\n')); n++;
}
console.log(`${n} slices${none.length ? `; not found: ${none.join(', ')}` : ''}`);
