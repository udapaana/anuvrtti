#!/usr/bin/env bun
/**
 * text-worklist.ts — a run of a whole text's sections, as the reader resolves
 * them now: for an author or an auditor working on that run.
 *
 *   bun scripts/text-worklist.ts <id> <first-section> <last-section>
 *   … --problems   only the check problems in the run
 *   … --suspect    only the padas that look like a wrong cut: a bare vowel as
 *                  lemma (अ, इ, उ, ऋ …), save a form of the verb इ or the particle
 *                  उ; or, unreviewed, a lemma in content/texts/suspect-lemmas.tsv
 *
 * For each section: its lines, then each word's padas as
 *   form | lemma | analysis | gloss  (source)
 * where source is vidyut (the engine's own pick, unreviewed), pick (an
 * author chose among vidyut's alternatives), author (an author supplied it),
 * or none. Then the run's problems, as bun run check reports them.
 * Reads the committed snapshot and overrides: rerun after a snapshot.
 */
import { resolveText } from './build-texts';
import { readText } from './lib/texts';

const [id, first, last] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (!id || !first || !last) { console.error('usage: bun scripts/text-worklist.ts <id> <first> <last> [--problems]'); process.exit(1); }
const onlyProblems = process.argv.includes('--problems');
const onlySuspect = process.argv.includes('--suspect');
const VOWELS = new Set(['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ॠ', 'ऌ', 'ए', 'ऐ', 'ओ', 'औ']);
const LAKARA = /लट्|लङ्|लिट्|लोट्|लृट्|लुट्|लुङ्|लृङ्|विधिलिङ्|आशीर्लिङ्|क्त|शतृ|शानच्|क्त्वा|ल्यप्|तुमुन्|क्वसु|कानच्/;
const SUSPECT = new Set(
  (() => { try { return require('fs').readFileSync('content/texts/suspect-lemmas.tsv', 'utf-8') as string; } catch { return ''; } })()
    .split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')[0].trim())
);
const suspect = (p: any) => (SUSPECT.has(p.lemma) && p.source === 'vidyut' && p.a !== 'अव्यय') || VOWELS.has(p.lemma) && !((p.lemma === 'इ' || p.lemma === 'ऋ') && LAKARA.test(p.a)) && !(p.lemma === 'उ' && p.a === 'अव्यय');

const t = readText(id);
const ids = t.sections.map((s) => s.id);
const a = ids.indexOf(first), b = ids.indexOf(last);
if (a < 0 || b < a) { console.error(`${first}–${last} is not a run of ${id}'s sections`); process.exit(1); }
const want = new Set(ids.slice(a, b + 1));
const r = resolveText(id, want);

if (onlySuspect) {
  let n = 0;
  for (const s of r.sections) {
    if (!want.has(s.id)) continue;
    for (const w of s.words) if (w.padas.some(suspect)) {
      n++;
      console.log(`  ${s.id}/${w.surface}: ${w.padas.map((p: any) => `${p.form} (${p.lemma} ${p.a})`).join(' + ')}`);
    }
  }
  console.log(`\n${n} suspect word(s) in ${first}–${last}`);
  process.exit(0);
}
if (!onlyProblems) {
  for (const s of r.sections) {
    if (!want.has(s.id)) continue;
    const src = t.sections.find((x) => x.id === s.id)!;
    console.log(`\n## ${s.id}${(src as any).scan ? '  (read from the book\'s scan)' : ''}`);
    for (const l of src.lines ?? [src.text ?? '']) console.log(`   ${l}`);
    for (const w of s.words) {
      const ps = w.padas.map((p: any) => `${p.form}${p.member ? '-' : ''} | ${p.lemma} | ${p.a} | ${p.gloss ?? '—'}  (${p.source})${p.note ? `  [note: ${p.note}]` : ''}`);
      console.log(`  ${w.surface}: ${ps.join('  ‖  ')}${(w as any).note ? `\n      [note on the word: ${(w as any).note}]` : ''}`);
    }
  }
}
// the same gate as check-texts.ts, restricted to the range: the resolver's own
// problems (an override problem reads "overrides.yaml: <section>/<word> …"),
// and every word segmented, every pada analysed and glossed
const secOf = (p: string) => p.replace(/^[^ ]*\.yaml: /, '').split('/')[0];
const probs = r.problems.filter((p) => want.has(secOf(p)));
for (const s of r.sections) {
  if (!want.has(s.id)) continue;
  for (const w of s.words) {
    if (!/[ऄ-हऽॐक़-ॡॲ-ॿ]/.test(w.surface)) continue;
    if (!w.padas.length) probs.push(`${s.id}/${w.surface} — not segmented`);
    for (const p of w.padas as any[]) {
      if (!p.lemma || (!p.a && !p.member)) probs.push(`${s.id}/${w.surface} — ${p.form} has no analysis`);
      if (!p.gloss && !p.mw) probs.push(`${s.id}/${w.surface} — ${p.form} (${p.lemma}) has neither a gloss nor an MW entry`);
    }
  }
}
console.log(`\n${probs.length} problem(s) in ${first}–${last}${probs.length ? ':' : ''}`);
for (const p of probs) console.log(`  ${p}`);
