/**
 * Rerun every case in content/vidyut-issues.yaml against the pinned engine.
 *
 *   bun scripts/check-vidyut-issues.ts          one line per issue
 *   bun scripts/check-vidyut-issues.ts --quiet  the summary line only
 *
 * An issue is
 *   open     vidyut still gives a recorded wrong form
 *   fixed    every wanted form comes back and no wrong one does
 *   changed  neither: the output moved, and the entry needs a look
 * Issues without cases (feature, api) are listed, not tested.
 *
 * A case with `dhatu` is a tiṅanta, rerun with deriveTinantas: its cells are
 * person.number (3.s … 1.p), and `lakara`, `prayoga`, `pada` are vidyut's own
 * names. A case with `input` is a subanta, rerun with deriveSubantas.
 *
 * Never a failure: the issues are expected to be open. Run it after moving
 * VIDYUT_REV; a fixed issue's workaround can go, and a changed one's entry
 * needs rewriting.
 */
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { parse as parseYaml } from 'yaml';

const ROOT = path.resolve(import.meta.dir, '..');
const quiet = process.argv.includes('--quiet');

const require = createRequire(import.meta.url);
const { initSync, transliterate } = require('shlesha');
initSync({ module: fs.readFileSync(require.resolve('shlesha/shlesha_bg.wasm')) });
const deva = (s: string) => transliterate(s, 'slp1', 'devanagari') as string;

const WASM_DIR = path.join(ROOT, 'static/wasm/vidyut-prakriya/');
console.error = () => {};
const raw = await import(WASM_DIR + 'vidyut_prakriya.js');
await raw.default({ module_or_path: await Bun.file(WASM_DIR + 'vidyut_prakriya_bg.wasm').arrayBuffer() });
const vidyut = raw.Vidyut.init();

const VIB: Record<string, string> = { N: 'Prathama', A: 'Dvitiya', I: 'Trtiya', D: 'Caturthi', Ab: 'Panchami', G: 'Sasthi', L: 'Saptami', V: 'Sambodhana' };
const VAC: Record<string, string> = { s: 'Eka', d: 'Dvi', p: 'Bahu' };
const LINGA: Record<string, string> = { m: 'Pum', f: 'Stri', n: 'Napumsaka' };

type Cell = { got: string[]; want: string[] };
type Case = { input?: unknown; gender?: string; dhatu?: unknown; lakara?: string; prayoga?: string; pada?: string; cells: Record<string, Cell> };
type Issue = { id: string; kind: string; title: string; cases?: Case[] };

function derive(input: unknown, gender: string, cell: string): string[] {
  const [c, n] = cell.split('.');
  if (!VIB[c] || !VAC[n] || !LINGA[gender]) throw new Error(`bad cell ${gender} ${cell}`);
  const { log, info, debug } = console;
  console.log = console.info = console.debug = () => {}; // an upapada prints a debug line
  try {
    return [...new Set<string>(vidyut.deriveSubantas({ pratipadika: input, linga: LINGA[gender], vibhakti: VIB[c], vacana: VAC[n] }).map((p: { text: string }) => deva(p.text)))];
  } catch {
    return [];
  } finally {
    Object.assign(console, { log, info, debug });
  }
}

const PUR: Record<string, string> = { 3: 'Prathama', 2: 'Madhyama', 1: 'Uttama' };
// अभवत् beside अभवद्: one form, its final as the pada ends or before a voiced sound
const UNVOICED: Record<string, string> = { d: 't', g: 'k', q: 'w', b: 'p' };

function conj(k: Case, cell: string): string[] {
  const [p, n] = cell.split('.');
  if (!PUR[p] || !VAC[n] || !k.lakara) throw new Error(`bad tiṅanta cell ${k.lakara} ${cell}`);
  const { log, info, debug } = console;
  console.log = console.info = console.debug = () => {};
  try {
    const out = new Set<string>(vidyut.deriveTinantas({
      dhatu: k.dhatu, lakara: k.lakara, prayoga: k.prayoga ?? 'Kartari', purusha: PUR[p], vacana: VAC[n],
      pada: k.pada ?? null, skip_at_agama: false,
    }).map((x: { text: string }) => x.text));
    return [...out].filter((f) => !(UNVOICED[f.at(-1)!] && out.has(f.slice(0, -1) + UNVOICED[f.at(-1)!]))).map(deva);
  } catch {
    return [];
  } finally {
    Object.assign(console, { log, info, debug });
  }
}

const doc = parseYaml(fs.readFileSync(path.join(ROOT, 'content/vidyut-issues.yaml'), 'utf8')) as { issues: Issue[] };
const tally: Record<string, number> = { open: 0, fixed: 0, changed: 0, untested: 0 };
const lines: string[] = [];

for (const issue of doc.issues) {
  if (!issue.cases?.length) {
    tally.untested++;
    lines.push(`  · ${issue.id} (${issue.kind}): ${issue.title}`);
    continue;
  }
  let open = false, moved = false;
  const detail: string[] = [];
  for (const k of issue.cases) {
    for (const [cell, { got, want }] of Object.entries(k.cells)) {
      const out = k.dhatu ? conj(k, cell) : derive(k.input, k.gender!, cell);
      const wrong = got.filter((f) => !want.includes(f));
      const fixed = want.every((f) => out.includes(f)) && !out.some((f) => wrong.includes(f));
      const same = out.length === got.length && got.every((f) => out.includes(f));
      if (fixed) continue;
      if (same) open = true; else moved = true;
      if (!same) detail.push(`      ${cell}: now ${out.join(' / ') || '—'}, recorded ${got.join(' / ')}, want ${want.join(' / ')}`);
    }
  }
  const status = moved ? 'changed' : open ? 'open' : 'fixed';
  tally[status]++;
  const mark = { open: '✗', fixed: '✓', changed: '?' }[status];
  lines.push(`  ${mark} ${issue.id} (${issue.kind}, ${status}): ${issue.title}`, ...detail);
}

if (!quiet) console.log(lines.join('\n'));
console.log(`vidyut issues: ${tally.open} open, ${tally.fixed} fixed, ${tally.changed} changed, ${tally.untested} untested`);
