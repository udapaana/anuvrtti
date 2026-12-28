#!/usr/bin/env bun
/**
 * merge.ts — the drafters' per-part files, joined into the translation.
 *
 *   bun scripts/translate/merge.ts <text id> [--partial] [--only 1.,3.] [--out <file>]
 *
 * Reads work/translate/<id>/out/<part>.yaml (a mapping, section id → {text,
 * note?}) in the text's own order and writes content/texts/<id>/translation.ours.yaml.
 * With --only, just the parts whose ids begin so (the books that are finished).
 * The header — the comment that says how the translation was made, and the
 * `source:` block the reader credits — comes from work/translate/<id>/header.yaml,
 * or, failing that, from the translation already in content/.
 *
 * It refuses, and writes nothing, when a part's file will not parse, names a
 * section the part does not have, gives one twice, or leaves an entry without
 * text — or, unless --partial, when any section has no entry. Every value is
 * written as a JSON string, so a colon or a quote in the English cannot change
 * what the YAML means.
 */
import * as fs from 'fs';
import * as path from 'path';
import { parse as parseYaml, parseDocument } from 'yaml';
import { readParts, workDir, arg, ROOT } from './lib';

const id = process.argv[2];
if (!id || id.startsWith('--')) { console.error('usage: bun scripts/translate/merge.ts <text id> [--partial] [--only 1.,3.] [--out <file>]'); process.exit(1); }
const only = arg('--only')?.split(',');
const partial = !!only || process.argv.includes('--partial');
const home = path.join(ROOT, 'content/texts', id, 'translation.ours.yaml');
const target = arg('--out') ?? home;
const work = workDir(id);

// ── the header ─────────────────────────────────────────────────────────────
const headerFile = path.join(work, 'header.yaml');
let header: string;
if (fs.existsSync(headerFile)) header = fs.readFileSync(headerFile, 'utf-8');
else if (fs.existsSync(home)) {
  // everything before the first section's key
  const old = fs.readFileSync(home, 'utf-8').split('\n');
  const first = old.findIndex((l, i) => i > 0 && /^\S/.test(l) && !l.startsWith('#') && !/^source:/.test(l) && !/^\s/.test(l));
  header = old.slice(0, first < 0 ? old.length : first).join('\n') + '\n';
} else { console.error(`no header: write ${path.relative(ROOT, headerFile)}`); process.exit(1); }
const h: any = parseYaml(header) ?? {};
if (!h.source?.translator || !h.source?.credit) { console.error('the header wants a source: block with translator, basis and credit'); process.exit(1); }
header = header.replace(/\n*$/, '\n');

// ── the parts ──────────────────────────────────────────────────────────────
const faults: string[] = [];
const out: string[] = [header];
const key = (sid: string) => (parseDocument(`${sid}: x`).toJS() as any)?.[sid] === 'x' && !/^[-?:,\[\]{}#&*!|>'"%@`]/.test(sid) ? sid : JSON.stringify(sid);
let done = 0, notes = 0, missing = 0;
for (const p of readParts(id)) {
  const f = path.join(work, 'out', `${p.id}.yaml`);
  if (!fs.existsSync(f) || (only && !only.some((x) => p.id.startsWith(x)))) { missing += p.sections.length; if (!partial) faults.push(`${p.id}: no out/${p.id}.yaml`); continue; }
  let m: any;
  try {
    const doc = parseDocument(fs.readFileSync(f, 'utf-8'), { uniqueKeys: true });
    if (doc.errors.length) throw new Error(doc.errors[0].message);
    m = doc.toJS({ maxAliasCount: 0 }) ?? {};
  } catch (e: any) { faults.push(`${p.id}: ${e.message.split('\n')[0]}`); continue; }
  const own = new Set(p.sections.map((s) => s.id));
  for (const k of Object.keys(m)) if (!own.has(k)) faults.push(`${p.id}: ${k} is not a section of this part`);
  for (const s of p.sections) {
    const e = m[s.id];
    if (!e) { missing++; if (!partial) faults.push(`${p.id}: ${s.id} has no entry`); continue; }
    if (typeof e.text !== 'string' || !e.text.trim()) { faults.push(`${p.id}: ${s.id} has no text`); continue; }
    out.push(`${key(s.id)}:\n  text: ${JSON.stringify(e.text.trim())}\n`);
    if (typeof e.note === 'string' && e.note.trim()) { out.push(`  note: ${JSON.stringify(e.note.trim())}\n`); notes++; }
    done++;
  }
}
if (faults.length) {
  console.error(`${faults.length} faults; nothing written:`);
  for (const x of faults.slice(0, 40)) console.error(`  ✗ ${x}`);
  process.exit(1);
}
fs.writeFileSync(target, out.join(''));
console.log(`${done} sections, ${notes} notes${missing ? `, ${missing} still to do` : ''} → ${path.relative(ROOT, target)}`);
