#!/usr/bin/env bun
/**
 * check-english.ts — the part of docs/ENGLISH.md that a script can test: the
 * spelling, a doubled word, a curly quotation mark, "goes like" of a word,
 * "gives" without "us" between two words, and a few phrases that only the
 * order or the case of the Sanskrit brings into English.
 *
 * It reads all the English of the readings (translations, headings, glosses,
 * notes, explanations), the path's titles and notes, the patterns, the grammar,
 * the form accounts, the glossary, the lessons, the sūtra paths and the primer.
 * It does not read the sūtra commentary or the translations of the texts. The rest of the guide needs a second reader.
 *
 *   bun scripts/check-english.ts
 */
import * as fs from 'fs';

const D = String.raw`[\u0900-\u097f]`;
const FAULTS: [RegExp, string][] = [
  [/\b(?:honor|color|favor|splendor|neighbor|judgment|center|connexion)(?:s|ed|ing|able)?\b|\b(?:toward|learnt)\b/i, 'British spelling: honour, colour, judgement, towards, centre; and "learned"'],
  [/\b(?:recogn|memor|nasal|modern|organ|emphas|real|character|general|special)iz(?:e|ed|es|ing|ation)\b/i, 'British spelling: -ise'],
  [/(?<!\p{L})(the|a|of|to|in|is|and) \1(?!\p{L})/iu, 'a word written twice'],
  [/\b(?:do|does|did|is|are|was|were|ca|wo|would|could|should|has|have|had)n't\b|\b(?:it|that|let|here|there)'s\b|\b(?:you|we|they)'(?:ll|ve|re)\b/i, 'no contractions'],
  [/[‘’“”]/, 'a curly quotation mark or apostrophe'],
  [/(?:^|[^a-z] ?)(?:goes|go) (?:like|as) [\u0900-\u097f]/i, 'a word does not "go": "is declined like", "is conjugated like"'],
  // two words, not two sounds: each has more than one letter
  [new RegExp(String.raw`(?<![+\u0900-\u097f] )(?<!Kāle.{0,30})(?<!${D})(?!सूत्र|काशिका|गुण|णिच्|शप्)${D}{3,},? (?:gives?|gave) (?!us )${D}{3,}(?! (?:to|when|where|after|before))`, 'u'), 'one word "gives us" another'],
  [/(?<!by )\breason of\b/i, '"the reason for"'],
  [/\b(?:with|in) a great voice\b/i, '"in a loud voice"'],
];
// the literal words may stand in an explanation, which says that they are so
const LITERAL: [RegExp, string][] = [
  [/\b(?:do|done|did|does) (?:the|my|your|his|her|their) word\b(?!s)/i, '"do as I say"'],
  [/\bgone to its setting\b/i, '"had set"'],
  [/\bto the highest wonder\b/i, '"filled with the highest wonder"']
];

const src: [string, string][] = [];
const R = JSON.parse(fs.readFileSync('static/data/readings.json', 'utf-8')).sequence as any[];
for (const r of R) {
  for (const k of ['translation', 'teaches', 'vyakhya_en']) if (r[k]) src.push([`${r.id} ${k}`, String(r[k])]);
  for (const w of r.words ?? []) {
    if (w.gloss) src.push([`${r.id} ${w.form}`, String(w.gloss)]);
    for (const n of w.notes ?? []) if (n.en) src.push([`${r.id} ${w.form}`, String(n.en)]);
  }
}
const files = ['content/path.yaml', 'content/patterns.yaml', 'static/data/jargon.yaml', 'static/data/systems.toml',
  'content/formation.yaml', ...['content/grammar/*.md', 'static/content/paths/**/*.md', 'static/data/balabodhini/**/*.toml'].flatMap((g) => [...new Bun.Glob(g).scanSync('.')])];
for (const f of files) fs.readFileSync(f, 'utf-8').split('\n').forEach((l, i) => { if (!/^\s*(?:#|\/\/)/.test(l) || f.endsWith('.md')) src.push([`${f}:${i + 1}`, l]); });

let n = 0;
for (const [where, text] of src)
  for (const [re, why] of / vyakhya_en$/.test(where) ? FAULTS : [...FAULTS, ...LITERAL]) {
    const m = text.match(re);
    if (m) { n++; console.log(`  ✗ ${where}  ${why}  …${text.slice(Math.max(0, m.index! - 40), m.index! + m[0].length + 40).trim()}…`); }
  }
console.log(`english: ${n} fault(s) of those docs/ENGLISH.md says a script can find`);
if (n) process.exit(1);
