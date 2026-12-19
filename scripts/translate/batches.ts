#!/usr/bin/env bun
/**
 * batches.ts — the parts still to translate, grouped for the workflow.
 *
 *   bun scripts/translate/batches.ts <text id> [--size 150] [--max 5] [--ways 6]
 *
 * Groups consecutive parts into batches of about --size sections and at most
 * --max parts (a long part is a batch alone), skipping any part that already
 * has out/<part>.yaml, and deals the batches into --ways lists, one per
 * workflow run. Prints JSON: [[["1.1","1.2"], …], …] — pass one list as a
 * workflow's `batches`.
 */
import * as fs from 'fs';
import * as path from 'path';
import { readParts, workDir, arg } from './lib';

const id = process.argv[2];
if (!id || id.startsWith('--')) { console.error('usage: bun scripts/translate/batches.ts <text id> [--size N] [--max N] [--ways N]'); process.exit(1); }
const size = Number(arg('--size') ?? 150), max = Number(arg('--max') ?? 5), ways = Number(arg('--ways') ?? 6);
const todo = readParts(id).filter((p) => !fs.existsSync(path.join(workDir(id), 'out', `${p.id}.yaml`)));
const batches: string[][] = [];
let cur: string[] = [], n = 0;
for (const p of todo) {
  if (cur.length && (n + p.sections.length > size || cur.length >= max)) { batches.push(cur); cur = []; n = 0; }
  cur.push(p.id); n += p.sections.length;
}
if (cur.length) batches.push(cur);
// contiguous runs, so each workflow walks one stretch of the text
const per = Math.ceil(batches.length / ways);
const lists = Array.from({ length: Math.min(ways, batches.length) }, (_, i) => batches.slice(i * per, (i + 1) * per)).filter((l) => l.length);
console.error(`${todo.length} parts to do, ${batches.length} batches, ${lists.length} workflows`);
console.log(JSON.stringify(lists));
