/**
 * How far does the path carry a reader into a whole text?
 *
 *   bun scripts/audit-path.ts            every text we hold
 *   bun scripts/audit-path.ts ramayana --to "The sandals"   what is known at the end of that stage
 *   bun scripts/audit-path.ts ramayana   one text, by part, with its commonest unseen words
 *
 * For each text it counts, over running words (a compound's members apart):
 *   seen      the path has shown the word, by the rule check-path.ts uses
 *   4+        in four readings or more
 *   guess     unseen, but a preverb the path has on a root the path has
 *   name      unseen, and Monier-Williams gives it first or second as a name
 *   form      the path has shown this ending: the stem's last letter, gender,
 *             case and number; or the लकार, person, number and पद; or the कृत्
 * and over verses, how many have every word seen, or all but one, or 90%.
 * Then how many more words, taken commonest first, bring the text to 90 and 95%.
 *
 * It measures seeing, not knowing: a word seen once may be forgotten. The
 * analysis of the texts is vidyut's, with our corrections, and has its errors.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { parse } from 'yaml';
import { meets, spell } from './lib/path-words';

// `--to "The sandals"`: as the reader stands at the end of that stage
const at = process.argv.indexOf('--to'), to = at > 0 ? process.argv.splice(at, 2)[1] : null;
// `--words 300`: the commonest unseen words, with their counts in the Rāmāyaṇa, the Mahābhārata and the Bhāgavata
const wa = process.argv.indexOf('--words'), words = wa > 0 ? Number(process.argv.splice(wa, 2)[1]) : 0;
const only = process.argv[2];
const json = (p: string) => JSON.parse(fs.readFileSync(p, 'utf-8'));
const corpus = new Map((json('static/data/readings.json').sequence as any[]).map((r) => [r.id, r]));
const stages = parse(fs.readFileSync('content/path.yaml', 'utf-8')).stages as any[];
if (to) { const i = stages.findIndex((s) => s.title === to); if (i < 0) throw new Error(`no stage called ${to}`); stages.length = i + 1; }

// each distinct word of the path, with the readings that have it
type Known = { w: any; ids: Set<string> };
const known = new Map<string, Known>();
const forms = new Map<string, Set<string>>();
const cells = new Set<string>();
const roots = new Set<string>();
const LAK = ['लट्', 'लङ्', 'लोट्', 'विधिलिङ्', 'लिट्', 'लुङ्', 'लृट्', 'लुट्', 'लृङ्', 'आशीर्लिङ्'];
const KRT = ['क्त्वा', 'ल्यप्', 'तुमुन्', 'क्तवतु', 'क्त', 'शतृ', 'शानच्', 'तव्य', 'अनीयर्', 'यत्', 'ण्यत्'];
const VIB = ['प्रथमा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'सम्बोधन'];
const VAC = ['एकवचन', 'द्विवचन', 'बहुवचन'];
const LIN = ['पुंलिङ्ग', 'स्त्रीलिङ्ग', 'नपुंसकलिङ्ग'];
const PUR = ['प्रथमपुरुष', 'मध्यमपुरुष', 'उत्तमपुरुष'];
const last = (l: string) => { const c = l[l.length - 1]; return /[क-ह]/.test(c) ? 'अ' : c === '्' ? l.slice(-2) : c; };
/** What ending does this word show? null for an indeclinable. */
const cell = (lemma: string, terms: string[]): string | null => {
  const f = (xs: string[]) => xs.find((x) => terms.includes(x));
  const lak = f(LAK);
  // vidyut's own entry sometimes lacks the person (अस्ति): nothing to judge
  if (lak && !f(PUR)) return null;
  if (lak) return [lak, f(PUR), f(VAC), f(['परस्मैपद', 'आत्मनेपद'])].join(' ');
  const krt = f(KRT);
  if (krt && ['क्त्वा', 'ल्यप्', 'तुमुन्'].includes(krt)) return 'कृत्';
  const vib = f(VIB);
  if (!vib) return null;
  // a participle declines as its own stem: शतृ as गच्छत्, the rest in अ, आ
  const stem = krt === 'शतृ' ? 'त्' : krt === 'क्तवतु' ? 'वत्' : krt ? (terms.includes('स्त्रीलिङ्ग') ? 'ा' : 'अ') : last(lemma);
  const pron = ['अस्मद्', 'युष्मद्'].includes(lemma);
  // an adjective in अ is feminine in आ
  const s = stem === 'अ' && terms.includes('स्त्रीलिङ्ग') ? 'ा' : stem;
  return [s, pron ? '' : f(LIN), vib, f(VAC)].join(' ');
};
let pathWords = 0;
for (const s of stages) for (const e of s.readings) {
  const r = corpus.get(e.id);
  if (!r) throw new Error(`${e.id}: run bun run build:readings`);
  for (const w of r.words) {
    pathWords++;
    const terms = (w.notes ?? []).map((n: any) => n.term ?? n.cite).filter(Boolean);
    const all = [...terms, ...Object.values(w.derived ?? {})] as string[];
    if (!w.lemma) continue;
    const k = w.lemma + '|' + terms.filter((t: string) => !VIB.includes(t) && !VAC.includes(t)).sort().join(',');
    if (!known.has(k)) known.set(k, { w, ids: new Set() });
    known.get(k)!.ids.add(e.id);
    const form = spell(w.form);
    if (!forms.has(form)) forms.set(form, new Set());
    forms.get(form)!.add(e.id);
    const c = cell(w.lemma, all);
    if (c) cells.add(c);
    if (all.some((t) => LAK.includes(t) || KRT.includes(t))) roots.add(w.lemma);
  }
}
const K = [...known.values()];
const PRE = /^(?:प्रति|परि|अभि|अधि|अपि|अनु|अव|अप|उप|उद्|उत्|उन्|उच्|उज्|निर्|निस्|निः|नि|दुस्|दुर्|वि|व्य|व्या|सम्|सं|सु|प्र|प्रा|पर्य|अभ्य|अन्व|न्य|आ)+/;
const guessable = (l: string) => [...roots].some((r) => l.length > r.length && l.endsWith(r) && PRE.test(l) && l.slice(0, -r.length).replace(PRE, '') === '');

type T = { v: number; n: number; seen: number; four: number; guess: number; name: number; cells: number; cellSeen: number; all: number; one: number; ninety: number; miss: Map<string, number>; cellMiss: Map<string, number> };
const zero = (): T => ({ v: 0, n: 0, seen: 0, four: 0, guess: 0, name: 0, cells: 0, cellSeen: 0, all: 0, one: 0, ninety: 0, miss: new Map(), cellMiss: new Map() });
const times = new Map<string, number>();
const seenTimes = (lemma: string, form: string) => {
  let n = times.get(lemma);
  if (n === undefined) {
    const ids = new Set<string>();
    for (const k of K) if (meets(k.w, lemma)) k.ids.forEach((i) => ids.add(i));
    times.set(lemma, (n = ids.size));
  }
  return Math.max(n, forms.get(spell(form))?.size ?? 0);
};
const guessed = new Map<string, boolean>(), gloss = new Map<string, string>();
const measure = (sections: any[], t: T) => {
  for (const s of sections) {
    t.v++;
    let n = 0, miss = 0;
    for (const w of s.words) for (const p of w.padas) {
      if (!p.lemma) continue;
      n++; t.n++;
      const k = seenTimes(p.lemma, p.form);
      if (k) t.seen++; else {
        miss++;
        t.miss.set(p.lemma, (t.miss.get(p.lemma) ?? 0) + 1);
        if (!gloss.has(p.lemma) && p.gloss) gloss.set(p.lemma, p.gloss);
        if (!guessed.has(p.lemma)) guessed.set(p.lemma, guessable(p.lemma));
        if (guessed.get(p.lemma)) t.guess++;
        else if ((p.mw?.senses ?? []).slice(0, 2).some((x: string) => /^\s*(N\. of|Name of)/i.test(x))) t.name++;
      }
      if (k >= 4) t.four++;
      const c = (p.terms ?? []).includes('समास') ? null : cell(p.lemma, p.terms ?? []);
      if (c) { t.cells++; if (cells.has(c)) t.cellSeen++; else t.cellMiss.set(c, (t.cellMiss.get(c) ?? 0) + 1); }
    }
    if (!n) continue;
    if (!miss) t.all++;
    if (miss <= 1) t.one++;
    if (miss / n <= 0.1) t.ninety++;
  }
};
const pc = (a: number, b: number) => (b ? ((100 * a) / b).toFixed(0) : '–').padStart(4) + '%';
const need = (t: T, target: number) => {
  let have = t.seen, k = 0;
  for (const c of [...t.miss.values()].sort((a, b) => b - a)) { if (have / t.n >= target) break; have += c; k++; }
  return String(k).padStart(6);
};
const row = (name: string, t: T) => console.log(`${name.padEnd(24)}${String(t.v).padStart(6)}${String(t.n).padStart(8)} ${pc(t.seen, t.n)}${pc(t.four, t.n)}${pc(t.guess, t.n)}${pc(t.name, t.n)}${pc(t.cellSeen, t.cells)}  ${pc(t.all, t.v)}${pc(t.one, t.v)}${pc(t.ninety, t.v)}  ${need(t, 0.9)}${need(t, 0.95)}`);

console.log(`the path: ${stages.length} stages, ${stages.reduce((a, s) => a + s.readings.length, 0)} readings, ${pathWords} running words, ${new Set(K.map((k) => k.w.lemma)).size} words, ${cells.size} endings\n`);
console.log(`${''.padEnd(24)}${'verses'.padStart(6)}${'words'.padStart(8)}  seen   4+guess name form   all  -1   90%    to90  to95`);
const totals = new Map<string, T>();
for (const text of fs.readdirSync('static/data/texts').sort()) {
  const dir = path.join('static/data/texts', text);
  if (!fs.statSync(dir).isDirectory() || (only && text !== only)) continue;
  const total = zero();
  const groups = new Map<string, T>();
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'index.json')) {
    const sections = json(path.join(dir, f)).sections as any[];
    measure(sections, total);
    if (only) { const g = f.replace('.json', '').split('.')[0]; if (!groups.has(g)) groups.set(g, zero()); measure(sections, groups.get(g)!); }
  }
  row(text, total);
  totals.set(text, total);
  if (only) {
    for (const [g, t] of [...groups].sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true }))) row('  ' + g, t);
    const top = (m: Map<string, number>, n: number) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([l, c]) => `${l} ${c}`).join(', ');
    console.log(`\nunseen words, commonest first: ${top(total.miss, 120)}`);
    console.log(`\nunseen endings, commonest first: ${top(total.cellMiss, 30)}`);
  }
}
if (!only) {
  // the commonest unseen words, the three great works weighed alike
  const weight = new Map<string, number>();
  const works = [['ramayana'], [...totals.keys()].filter((x) => /^mahabharata-\d/.test(x)), ['bhagavata']];
  const counts = new Map<string, number[]>();
  works.forEach((texts, i) => {
    const size = texts.reduce((a, x) => a + (totals.get(x)?.n ?? 0), 0);
    for (const x of texts) for (const [l, c] of totals.get(x)?.miss ?? []) {
      weight.set(l, (weight.get(l) ?? 0) + c / size);
      if (!counts.has(l)) counts.set(l, [0, 0, 0]);
      counts.get(l)![i] += c;
    }
  });
  const top = [...weight].sort((a, b) => b[1] - a[1]).map(([l]) => l);
  console.log('\nseen, if the commonest unseen words of the three great works were added:');
  for (const k of [100, 500, 1000, 2000]) {
    const add = top.slice(0, k);
    console.log(`  +${String(k).padEnd(6)}${[...totals].filter(([n]) => !n.endsWith('condensed') || n.startsWith('maha')).map(([n, t]) => `${n} ${pc(t.seen + add.reduce((s, l) => s + (t.miss.get(l) ?? 0), 0), t.n).trim()}`).join('  ')}`);
  }
  if (words) for (const l of top.slice(0, words)) console.log([l, ...counts.get(l)!, guessed.get(l) ? 'guess' : '', gloss.get(l) ?? ''].join('\t'));
  else console.log(`\nthe first hundred: ${top.slice(0, 100).join(' ')}`);
}
