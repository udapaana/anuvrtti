#!/usr/bin/env bun
/**
 * verses.ts — one file of Sanskrit per part, for the drafters to translate.
 *
 *   bun scripts/translate/verses.ts <text id>
 *
 * Writes work/translate/<id>/verses/<part>.txt, a line per section:
 * `<section id>  <Sanskrit>`, a verse's pādas joined by " / ". Speakers' lines
 * (…​.0) are included: they are sections, and want a translation too. Also
 * writes parts.json — each part's id, title and section count — which the
 * batching in the workflow reads.
 */
import * as fs from 'fs';
import * as path from 'path';
import { readParts, workDir } from './lib';

const id = process.argv[2];
if (!id) { console.error('usage: bun scripts/translate/verses.ts <text id>'); process.exit(1); }
const parts = readParts(id);
const dir = path.join(workDir(id), 'verses');
fs.mkdirSync(dir, { recursive: true });
for (const p of parts)
  fs.writeFileSync(path.join(dir, `${p.id}.txt`), p.sections.map((s) => `${s.id}  ${s.sanskrit}`).join('\n') + '\n');
fs.writeFileSync(path.join(workDir(id), 'parts.json'),
  JSON.stringify(parts.map((p) => ({ id: p.id, title: p.title, sections: p.sections.length })), null, 1) + '\n');
const n = parts.reduce((a, p) => a + p.sections.length, 0);
console.log(`${parts.length} parts, ${n} sections → ${path.relative(process.cwd(), dir)}/`);
