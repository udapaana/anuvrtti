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
  for (const k of s.teaches ?? [])
    if (!new RegExp(`['"]?${k}['"]?\\s*:`).test(table)) bad.push(`stage ${i + 1}: "${k}" is not a kind of question`);
  for (const e of s.readings) {
    count++;
    const r = byId.get(e.id);
    if (!r) { bad.push(`${e.id}: not in readings.json — run bun run build:readings`); continue; }
    if (!e.for) bad.push(`${e.id}: no "for" line`);
    const en = String(r.vyakhya_en ?? '').trim();
    if (!en) bad.push(`${e.id}: no English explanation`);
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
// The texts name a verb with its preverb (प्रस्था), the readings name the root
// and note the preverb; and the texts take a compound apart, where a reading
// keeps it whole. So a verb is seen with the same preverb, and a member in any
// compound that begins or ends with it.
const PREVERB: Record<string, string[]> = {
  प्र: ['प्र'], आङ्: ['आ'], सम्: ['सं', 'सम्'], नि: ['नि'], निस्: ['निस्', 'निर्', 'निः'], अप: ['अप'], वि: ['वि', 'व्य'],
  अभि: ['अभि'], अनु: ['अनु', 'अन्व'], प्रति: ['प्रति'], उप: ['उप'], उद्: ['उद्', 'उत्'], अधि: ['अधि'], अव: ['अव'], परि: ['परि']
};
const vowelSign: Record<string, string> = { 'ि': 'इ', 'ी': 'ई' };
// the texts and the readings sometimes file one word under two headwords
const ALIAS: Record<string, string> = { एनद्: 'एतद्', शीघ्र: 'शीघ्रम्', क्षिप्र: 'क्षिप्रम्', मन्द: 'मन्दम्', मधुर: 'मधुरम्', मृत: 'मृ', प्राप्: 'आप्', परीक्ष्: 'ईक्ष्', अवेक्ष्: 'ईक्ष्', उत्था: 'स्था', प्रे: 'इ', परिष्वञ्ज्: 'स्वञ्ज्' };
const meets = (w: any, lemma: string): boolean => {
  if (w.lemma === lemma || w.lemma === (ALIAS[lemma] ?? lemma)) return true;
  if (!w.lemma) return false;
  if (lemma === 'चित्') return w.lemma === 'किम्' && /[चिञ्श्]चित्$/.test(w.form);
  const terms = (w.notes ?? []).map((n: any) => n.term ?? n.cite);
  if (['तत्पुरुष', 'कर्मधारय', 'बहुव्रीहि', 'समास'].some((t) => terms.includes(t)))
    return lemma.length > 1 && (w.lemma.startsWith(lemma) || w.lemma.endsWith(lemma));
  for (const t of terms) for (const p of PREVERB[t] ?? []) {
    if (!lemma.startsWith(p)) continue;
    const rest = lemma.slice(p.length);
    if (rest === w.lemma || rest.replace(/^ष्ठा/, 'स्था') === w.lemma || (vowelSign[rest[0]] ?? '') + rest.slice(1) === w.lemma) return true;
  }
  return false;
};
// `new` names the few words a short tale may bring (every other must be seen);
// a long passage in verse gives `met` instead, the least share of its running
// words, in percent, that the path must have taught.
const lines: string[] = [];
const on: any[] = [];
for (const st of stages) {
  on.push(...st.readings.map((e: any) => byId.get(e.id)).filter(Boolean));
  if (!st.tale) continue;
  const { text, part, from, to, title } = st.tale;
  const sections = JSON.parse(fs.readFileSync(path.join(ROOT, `static/data/texts/${text}/${part}.json`), 'utf-8')).sections as any[];
  const a = sections.findIndex((s) => s.id === from), b = sections.findIndex((s) => s.id === to);
  if (a < 0 || b < a) { bad.push(`${title}: no sections ${from} to ${to} in ${text} ${part}`); continue; }
  const running = sections.slice(a, b + 1).flatMap((s) => s.words.flatMap((w: any) => w.padas.map((p: any) => p.lemma))).filter(Boolean) as string[];
  // or the reading has the very form, however the text files it (आरोप्य under आरोपि)
  const forms = new Map<string, Set<string>>();
  for (const s of sections.slice(a, b + 1)) for (const w of s.words) for (const p of w.padas) if (p.lemma) forms.set(p.lemma, (forms.get(p.lemma) ?? new Set()).add(p.form));
  const times = new Map([...new Set(running)].map((l) => [l, on.filter((r) => (r.words ?? []).some((w: any) => meets(w, l) || forms.get(l)!.has(w.form))).length]));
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
