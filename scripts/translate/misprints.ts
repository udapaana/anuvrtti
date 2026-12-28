#!/usr/bin/env bun
/**
 * misprints.ts — the checkers' reports of faults in our Sanskrit, made into corrections.
 *
 *   bun scripts/translate/misprints.ts <text id> <part prefix> [--add <list>] [--skip <ids>] [--old] [--write]
 *
 * Reads work/translate/<id>/reports/*.json (workflow.js results), keeps what is certain
 * (`to` is given), matches each to a word of the text, and prints the corrections and the
 * reports it could not place. --add is a file of further lines, "id printed to" ("id a b"
 * joins two printed words; "id a b=c" joins them as c). --write puts them into
 * content/texts/<id>/corrections.yaml after those already there. Read the list first: a
 * checker can be wrong about a variant. --old lists the reports made before `printed` was
 * asked for, to be put into an --add file by hand.
 */
import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'yaml';
import { ROOT, workDir, arg } from './lib';
import { readSourceText, readCorrections, wordKeys } from '../lib/texts';

const [id, prefix] = process.argv.slice(2);
if (!id || !prefix || id.startsWith('--')) { console.error('usage: bun scripts/translate/misprints.ts <text id> <part prefix> [--add <list>] [--skip <ids>] [--write]'); process.exit(1); }
const bare = (k: string) => k.replace(/#\d+$/, '');
const sections = new Map(readSourceText(id).sections.map((s) => [s.id, s]));
const have = readCorrections(id), skip = new Set((arg('--skip') ?? '').split(','));
const out: Record<string, Record<string, { to: string; note: string }>> = {};
const lost: string[] = [];
let n = 0;

/** how many letters the one is from the other */
function far(a: string, b: string) {
  let m = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) m = m.reduce((r: number[], up, j) => [...r, j ? Math.min(up + 1, r[j - 1] + 1, m[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : i], []);
  return m[b.length];
}

function put(sid: string, printed: string[], to: string, why: string, most = 3) {
  const s = sections.get(sid);
  if (!s) return lost.push(`${sid}: no such section`);
  const keys = wordKeys(s), at = keys.map((_, i) => i).filter((i) => printed.every((p, j) => keys[i + j] && (keys[i + j] === p || bare(keys[i + j]) === p)));
  if (/\s/.test(to)) return lost.push(`${sid} ${printed.join(' ')} → ${to}: two words, and a correction is one`);
  if (at.length !== 1) return lost.push(`${sid} ${printed.join(' ')} → ${to || '?'}: ${at.length ? 'stands twice' : 'not a word of the line'} | ${keys.map(bare).join(' ')} | ${why}`);
  if (far(printed.join('').replace(/#\d+/, ''), to) > most) return lost.push(`${sid} ${printed.join(' ')} → ${to}: more than a misprint? | ${keys.map(bare).join(' ')}`);
  const o = (out[sid] ??= {}), k = keys[at[0]];
  if (have[sid]?.[k] || o[k]) return;
  if (printed.length === 1 && printed[0] === to) return;
  o[k] = { to, note: printed.length > 1 ? 'one word, printed as two' : 'a misprint of the edition' };
  printed.slice(1).forEach((_, j) => { o[keys[at[0] + j + 1]] = { to: '', note: `the end of ${to}` }; });
  n++;
}

/** a workflow's result, whatever wrapping it was saved in */
function reports(f: string): any[] {
  const s = fs.readFileSync(f, 'utf-8');
  let d: any = JSON.parse(s);
  if (!Array.isArray(d)) d = d.result ?? [];
  return typeof d === 'string' ? JSON.parse(d) : d;
}
// the list written by hand goes first, and wins
const add = arg('--add');
if (add) for (const l of fs.readFileSync(add, 'utf-8').split('\n').filter(Boolean)) {
  const [sid, a, b0 = ''] = l.split(' '), [b, whole] = b0.split('=');
  const keys = sections.has(sid) ? wordKeys(sections.get(sid)!): [];
  const two = keys.some((k, i) => k === a && keys[i + 1] && bare(keys[i + 1]) === b);
  two ? put(sid, [a, b], whole ?? a + b, '', 5) : put(sid, [a], b, '', 5);
}

const dir = path.join(workDir(id), 'reports');
for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort() : [])
  for (const b of reports(path.join(dir, f))) for (const x of b.sanskrit ?? []) {
    if (!String(x.id).startsWith(prefix) || skip.has(x.id)) continue;
    if (x.printed === undefined) { if (process.argv.includes('--old')) lost.push(`${x.id}: ${x.what}`); }
    else if (x.to) put(x.id, x.printed.trim().split(/\s+/), x.to.trim(), x.what);
  }
const y = Object.entries(out).filter(([, w]) => Object.keys(w).length).map(([sid, w]) => `${sid}:\n` + Object.entries(w).map(([k, c]) =>
  `  ${k.includes('#') ? JSON.stringify(k) : k}:\n    to: ${c.to || '""'}\n    note: ${c.note}\n`).join('')).join('');
for (const [sid, w] of Object.entries(out)) for (const [k, c] of Object.entries(w)) if (c.to) console.log(`${sid} ${k} → ${c.to}`);
console.error(`${n} corrections; ${lost.length} not placed:`);
for (const l of lost) console.error(`  ? ${l}`);
if (process.argv.includes('--write')) {
  const clash = Object.keys(out).filter((s) => have[s] && Object.keys(out[s]).length);
  if (clash.length) { console.error(`already corrected elsewhere, add by hand: ${clash.join(' ')}`); process.exit(1); }
  const f = path.join(ROOT, 'content/texts', id, 'corrections.yaml');
  fs.appendFileSync(f, y); parse(fs.readFileSync(f, 'utf-8'));
  console.error(`→ ${path.relative(ROOT, f)}`);
}
