#!/usr/bin/env bun
/**
 * check-notes.ts — a word's note may not name a word its sentence lacks.
 *
 * Notes were once carried from one reading to the next with the word: यदि was
 * "answered by तदा" where the sentence had तत्, and त्वाम् was "object of
 * द्रष्टुम्" where nobody saw anything. Every automatic check passed, for each
 * note was good Sanskrit grammar about some other sentence. This one looks for
 * notes that point at a second word, and asks whether it is there.
 */
import * as fs from 'fs';

type Note = { term?: string; en?: string };
type Reading = { id: string; sentence: string; words: { form: string; lemma?: string; notes?: Note[] }[] };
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
if (bad) { console.log(`${bad} note(s) speak of a word that is not there`); process.exit(1); }
console.log(`notes: ${readings.length} readings, none points at a word its sentence lacks`);
