#!/usr/bin/env bun
/**
 * check-notes.ts — a word's note may not name a word its sentence lacks.
 *
 * Notes were once carried from one reading to the next with the word: यदि was
 * "answered by तदा" where the sentence had तत्, and त्वाम् was "object of
 * द्रष्टुम्" where nobody saw anything. Every automatic check passed, for each
 * note was good Sanskrit grammar about some other sentence. This one looks for
 * notes that point at a second word, and asks whether it is there.
 *
 * It also asks that every compound on the path say how it comes apart: the reader
 * shows its विग्रह under the meaning (src/lib/reader/wordDecomp.ts).
 */
import * as fs from 'fs';
import { vigrahaOf, COMPOUND } from '../src/lib/reader/wordDecomp';

type Note = { term?: string; en?: string };
type Reading = { id: string; stage?: number; sentence: string; words: { form: string; lemma?: string; notes?: Note[] }[] };
const readings: Reading[] = JSON.parse(fs.readFileSync('static/data/readings.json', 'utf8')).sequence;

const DEVA = '([\\u0900-\\u097f]+)';
const POINTS = ['answered by', 'answers', 'object of', 'subject of', 'subject', 'agent of'].map((p) => new RegExp(`(?:^|[^a-z])${p} ${DEVA}`, 'g'));

// Vedic accents are written in a sentence and not always in a note; a final म् may be ं.
const plain = (s: string) => s.replace(/[\u0951\u0952\u1cd0-\u1cff]/g, '').replace(/म्(?=\s|$)/g, 'ं');

let bad = 0;
for (const r of readings) {
  // the padas as well as the sentence, which in the older readings is shown joined, and the roots, which a note may cite
  const text = plain([r.sentence, ...r.words.flatMap((w) => [w.form, w.lemma ?? ""])].join(' '));
  for (const w of r.words) for (const n of w.notes ?? []) for (const p of POINTS) for (const m of (n.en ?? '').matchAll(p)) {
    const named = plain(m[1].replace(/।/g, ''));
    // the stem of the word named: a note may cite it in another case, or before sandhi
    if (text.includes(named) || (named.length > 4 && text.includes(named.slice(0, -2)))) continue;
    bad++;
    console.log(`✗ ${r.id} ${w.form}: "${n.en}" — ${m[1]} is not in the sentence`);
  }
}
let apart = 0, whole = 0;
for (const r of readings) for (const w of r.words) {
  if (!(w.notes ?? []).some((n) => COMPOUND.test(n.term ?? ''))) continue;
  const v = vigrahaOf(w.notes ?? []);
  if (process.argv.includes('--vigraha')) console.log(r.id, w.form, '|', v?.parts ?? '✗', '|', v?.en ?? '');
  if (v) apart++;
  else if (r.stage) { bad++; console.log(`✗ ${r.id} ${w.form}: a compound with no विग्रह`); }
  else whole++;
}
if (bad) { console.log(`${bad} fault(s) in the notes`); process.exit(1); }
console.log(`notes: ${readings.length} readings, none points at a word its sentence lacks; ${apart} compounds with a विग्रह, ${whole} off the path without`);
