/**
 * Holds content/path.yaml to the rules of docs/READER-PATH.md:
 *
 *   - every reading on the path has an English explanation, with no sūtra
 *     numbers in it and no romanized Sanskrit;
 *   - in a reading of a dozen words or more, no more than one word in five is
 *     new. A reading older than the path may be excused by `dense: true`;
 *   - every kind of question a stage unlocks is one the quiz knows.
 *
 *   - the passage a stage leads to (`tale`) has been prepared: every word seen
 *     but those `new` admits to, or, in a long passage, `met` percent of its
 *     running words. `--tale` lists the words seen fewer than four times.
 *
 * That the ids exist and are listed once is the build's own check.
 * `--list` prints the share of new words in each reading.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { parse } from 'yaml';
import { meets } from './lib/path-words';

const ROOT = process.cwd();
const file = parse(fs.readFileSync(path.join(ROOT, 'content/path.yaml'), 'utf-8'));
const stages = file.stages as any[];
const corpus = JSON.parse(fs.readFileSync(path.join(ROOT, 'static/data/readings.json'), 'utf-8')).sequence as any[];
const byId = new Map(corpus.map((r) => [r.id, r]));
const quiz = fs.readFileSync(path.join(ROOT, 'src/lib/reader/quiz.ts'), 'utf-8');
const table = quiz.slice(quiz.indexOf('TAUGHT_AT'), quiz.indexOf('};', quiz.indexOf('TAUGHT_AT')));
const list = process.argv.includes('--list');

const bad: string[] = [];
const met = new Set<string>();
let count = 0;
for (const [i, s] of stages.entries()) {
  if (!s.work && stages[i - 1]?.work) bad.push(`stage ${i + 1}, ${s.title}: no \`work\`; which story does it retell?`);
  for (const k of s.teaches ?? [])
    if (!new RegExp(`['"]?${k}['"]?\\s*:`).test(table)) bad.push(`stage ${i + 1}: "${k}" is not a kind of question`);
  for (const e of s.readings) {
    count++;
    const r = byId.get(e.id);
    if (!r) { bad.push(`${e.id}: not in readings.json — run bun run build:readings`); continue; }
    if (!e.for) bad.push(`${e.id}: no "for" line`);
    const en = String(r.vyakhya_en ?? '').trim();
    // the first ten stages teach the grammar; after them a reading may need no explanation (docs/READER-PATH.md)
    if (!en && i < 10) bad.push(`${e.id}: no English explanation`);
    if (/\d\.\d+\.\d+/.test(en)) bad.push(`${e.id}: a sūtra number in the explanation`);
    if (/[āīūṛṝḷṃṁḥṅñṭḍṇśṣ]/i.test(en)) bad.push(`${e.id}: romanized Sanskrit in the explanation; write it in Devanagari`);
    const words = r.words ?? [];
    const fresh = [...new Set<string>(words.map((w: any) => w.lemma).filter((l: string) => l && !met.has(l)))];
    const share = words.length ? fresh.length / words.length : 0;
    if (list) console.log(`${i + 1}  ${e.id}  ${String(fresh.length).padStart(3)} new of ${String(words.length).padStart(3)}  ${fresh.join(' ')}`);
    if (words.length >= 12 && share > 0.2 && !e.dense)
      bad.push(`${e.id}: ${fresh.length} new words of ${words.length} — more than one in five (${fresh.join(' ')})`);
    fresh.forEach((l) => met.add(l));
  }
}

// ---- the tale: how many readings of the path have each of its words ----
// (a word is seen by the rule of lib/path-words.ts)
// `new` names the few words a short tale may bring (every other must be seen);
// a long passage in verse gives `met` instead, the least share of its running
// words, in percent, that the path must have taught.
const lines: string[] = [];
// Where each word stands on the path: words of one lemma, with one set of
// notes, are asked once for the whole path and not once a reading for each tale.
const order = stages.flatMap((s) => s.readings.map((e: any) => byId.get(e.id))).filter(Boolean);
const kinds = new Map<string, { word: any; at: Set<number> }>();
const formAt = new Map<string, Set<number>>();
order.forEach((r, i) => {
  for (const w of r.words ?? []) {
    const kind = [w.lemma, w.lemma === 'किम्' ? w.form : '', ...(w.notes ?? []).map((n: any) => n.term ?? n.cite)].join('|');
    if (!kinds.has(kind)) kinds.set(kind, { word: w, at: new Set() });
    kinds.get(kind)!.at.add(i);
    if (!formAt.has(w.form)) formAt.set(w.form, new Set());
    formAt.get(w.form)!.add(i);
  }
});
const lemmaAt = new Map<string, Set<number>>();
const placesOf = (l: string) => {
  if (!lemmaAt.has(l)) lemmaAt.set(l, new Set([...kinds.values()].filter((k) => meets(k.word, l)).flatMap((k) => [...k.at])));
  return lemmaAt.get(l)!;
};
let on = 0;
for (const st of stages) {
  on += st.readings.filter((e: any) => byId.has(e.id)).length;
  if (!st.tale) continue;
  const { text, part, from, to, title } = st.tale;
  const sections = JSON.parse(fs.readFileSync(path.join(ROOT, `static/data/texts/${text}/${part}.json`), 'utf-8')).sections as any[];
  const a = sections.findIndex((s) => s.id === from), b = sections.findIndex((s) => s.id === to);
  if (a < 0 || b < a) { bad.push(`${title}: no sections ${from} to ${to} in ${text} ${part}`); continue; }
  const running = sections.slice(a, b + 1).flatMap((s) => s.words.flatMap((w: any) => w.padas.map((p: any) => p.lemma))).filter(Boolean) as string[];
  // or the reading has the very form, however the text files it (आरोप्य under आरोपि)
  const forms = new Map<string, Set<string>>();
  for (const s of sections.slice(a, b + 1)) for (const w of s.words) for (const p of w.padas) if (p.lemma) forms.set(p.lemma, (forms.get(p.lemma) ?? new Set()).add(p.form));
  const times = new Map([...new Set(running)].map((l) => [l, [...new Set([...placesOf(l), ...[...forms.get(l)!].flatMap((f) => [...(formAt.get(f) ?? [])])])].filter((i) => i < on).length]));
  const share = Math.floor((running.filter((l) => times.get(l)).length / running.length) * 100);
  if (st.tale.met !== undefined) {
    if (share < st.tale.met) bad.push(`${title}: the path has taught ${share}% of its words; content/path.yaml asks ${st.tale.met}%`);
  } else {
    const admitted = new Set<string>(st.tale.new ?? []);
    for (const [l, n] of times) {
      if (!n && !admitted.has(l)) bad.push(`${title}: ${l} is seen nowhere on the path`);
      if (n && admitted.has(l)) bad.push(`${title}: ${l} is listed as new, but the path has it`);
    }
  }
  const all = [...times];
  lines.push(`    ${title}: ${share}% of its ${running.length} words seen; of ${all.length} different words, ${all.filter(([, n]) => n).length} seen, ${all.filter(([, n]) => n >= 4).length} four times or more`);
  if (process.argv.includes('--tale')) {
    console.log(`${title}`);
    for (const k of [0, 1, 2, 3]) console.log(`  ${k}: ${all.filter(([, n]) => n === k).map(([l]) => l).join(' ')}`);
  }
}

if (bad.length) {
  console.error(`✗ the path: ${bad.length} fault(s)`);
  for (const b of bad) console.error('  ' + b);
  process.exit(1);
}
console.log(`✓ the path: ${stages.length} stages, ${count} readings, ${met.size} words`);
for (const l of lines) console.log(l);
