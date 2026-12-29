#!/usr/bin/env bun
/**
 * align.ts — cut a commentary's OCR into one slice per part.
 *
 *   bun scripts/translate/align.ts <text id> <ocr file> [--lines <from>-<to>] [--start <part>=<line> ...]
 *
 * --lines: the text's own lines of a scan that holds more than this text (one
 * parvan of the Mahābhārata's); nothing outside them is looked at.
 *
 * The drafter of a chapter reads the commentary on that chapter, not the
 * whole book: a 10 MB OCR does not fit, and a wrong chapter's gloss is worse
 * than none. This finds where each part begins in the OCR and writes
 * work/translate/<id>/slices/<part>.txt.
 *
 * How. Both sides are reduced to Devanagari letters (no digits, dandas or
 * spaces) and compared as sets of character 3-grams, which survive the OCR's
 * garbling far better than words do (about one word in ten is wrong in the
 * Bhāgavata's). Each OCR line is taken with the next non-empty one as a
 * window. A part's first six sections — prose included, by its first 160
 * letters — are each matched to their best window; the part starts at the
 * earliest line of the largest cluster of those matches, the cluster being the
 * matches within 60 lines of one another. A stray match elsewhere in the book,
 * which a short verse or a common line easily makes, is outvoted.
 *
 * A slice runs from three lines before its part's start to 25 lines past the
 * next part's start, because the commentary on a chapter's last verses is
 * printed below them, often on the next page.
 *
 * Check the report. A part whose start is not after the previous part's, or
 * whose best score is low, was probably misplaced: find its first verse in the
 * OCR by hand (grep for a distinctive word) and pass --start <part>=<line>,
 * the line number counting from 1. align.json records every start and score.
 */
import * as fs from 'fs';
import * as path from 'path';
import { readParts, workDir } from './lib';

const [id, ocrFile] = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && !['--start', '--lines'].includes(all[i - 1]));
if (!id || !ocrFile) { console.error('usage: bun scripts/translate/align.ts <text id> <ocr file> [--start <part>=<line> ...]'); process.exit(1); }
const manual = new Map<string, number>();
process.argv.forEach((a, i) => {
  if (a !== '--start') return;
  const [p, n] = String(process.argv[i + 1]).split('=');
  if (!p || !/^\d+$/.test(n ?? '')) throw new Error(`--start ${process.argv[i + 1]}: want <part>=<line>`);
  manual.set(p, Number(n) - 1);
});

const letters = (s: string) => s.replace(/[^\u0900-\u0963\u0970-\u097F]/g, '');
const grams = (s: string): Set<string> => {
  const g = new Set<string>();
  for (let i = 0; i + 3 <= s.length; i++) g.add(s.slice(i, i + 3));
  return g;
};

// ── the OCR, as windows of two non-empty lines ─────────────────────────────
const lines = fs.readFileSync(ocrFile, 'utf-8').split('\n');
const range = process.argv.includes('--lines') ? /^(\d+)-(\d+)$/.exec(process.argv[process.argv.indexOf('--lines') + 1] ?? '') : null;
if (process.argv.includes('--lines') && !range) throw new Error('--lines: want <from>-<to>');
const [from, to] = range ? [Number(range[1]) - 1, Number(range[2])] : [0, lines.length];
const norm = lines.map((l, i) => (i >= from && i < to ? letters(l) : ''));
const index = new Map<string, number[]>();
for (let i = 0; i < lines.length; i++) {
  if (!norm[i]) continue;
  let j = i + 1;
  while (j < lines.length && !norm[j]) j++;
  for (const g of grams(norm[i] + (norm[j] ?? ''))) {
    const l = index.get(g);
    if (l) l.push(i); else index.set(g, [i]);
  }
}
const windows = norm.filter(Boolean).length;
const COMMON = windows / 20; // a 3-gram in one window in twenty tells nothing

function best(anchor: string): { line: number; score: number } {
  const usable = [...grams(letters(anchor))].filter((g) => (index.get(g)?.length ?? 0) < COMMON);
  if (usable.length < 6) return { line: -1, score: 0 };
  const hits = new Map<number, number>();
  for (const g of usable) for (const w of index.get(g) ?? []) hits.set(w, (hits.get(w) ?? 0) + 1);
  let line = -1, top = 0;
  for (const [w, n] of hits) if (n > top) { top = n; line = w; }
  return { line, score: top / usable.length };
}

// ── each part's start ──────────────────────────────────────────────────────
const parts = readParts(id);
const SPAN = 60, MIN = 0.3;
const found = parts.map((p) => {
  const anchors = p.sections
    .filter((s) => !/\.0$/.test(s.id) && !/उवाच\s*[।॥]*\s*$/.test(s.sanskrit) && letters(s.sanskrit).length >= 12)
    .slice(0, 6)
    .map((s) => ({ id: s.id, ...best(s.kind === 'prose' ? s.sanskrit.slice(0, 160) : s.sanskrit) }));
  const good = anchors.filter((a) => a.score >= MIN);
  let cluster: typeof good = [];
  for (const a of good) {
    const near = good.filter((b) => Math.abs(b.line - a.line) <= SPAN);
    if (near.length > cluster.length) cluster = near;
  }
  const start = manual.get(p.id) ?? (cluster.length ? Math.min(...cluster.map((a) => a.line)) : -1);
  const score = cluster.length ? Math.max(...cluster.map((a) => a.score)) : 0;
  return { part: p.id, start, score: +score.toFixed(2), votes: cluster.length, of: anchors.length, manual: manual.has(p.id) };
});

// ── slices, and the report ─────────────────────────────────────────────────
const dir = path.join(workDir(id), 'slices');
fs.mkdirSync(dir, { recursive: true });
const doubts: string[] = [];
let prev = -1;
found.forEach((f, i) => {
  if (f.start < 0) { doubts.push(`${f.part}: not found — pass --start`); return; }
  if (!f.manual && f.start <= prev) doubts.push(`${f.part}: starts at line ${f.start + 1}, not after the previous part (${prev + 1})`);
  else if (!f.manual && (f.votes < 3 || f.score < 0.5)) doubts.push(`${f.part}: weak — ${f.votes}/${f.of} anchors agree, best score ${f.score}`);
  prev = Math.max(prev, f.start);
  const next = found.slice(i + 1).find((g) => g.start > f.start);
  const end = next ? Math.min(to, next.start + 25) : to;
  fs.writeFileSync(path.join(dir, `${f.part}.txt`), lines.slice(Math.max(0, f.start - 3), end).join('\n') + '\n');
  (f as any).end = end;
});
fs.writeFileSync(path.join(workDir(id), 'align.json'),
  JSON.stringify(found.map((f) => ({ ...f, start: f.start + 1, end: (f as any).end })), null, 1) + '\n');
console.log(`${found.length - doubts.length}/${found.length} parts placed with confidence → ${path.relative(process.cwd(), dir)}/`);
for (const d of doubts) console.log(`  ? ${d}`);
