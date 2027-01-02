#!/usr/bin/env bun
/**
 * carry-readings.ts — a first draft of a long text's word analysis, from the
 * texts an author has already read word by word.
 *
 *   bun scripts/carry-readings.ts <id> […]          → data/carried/<id>.json
 *   bun scripts/carry-readings.ts --eval [<part> …]  score the method: the condensed
 *        Mahābhārata read by the Rāmāyaṇa and the Bhāgavata alone, against its author
 *
 * The epics repeat themselves: six words in ten of the Mahābhārata stand,
 * spelled the same, in a text we have read. A word seen takes the reading it had
 * there, and a new one is cut into padas we have seen, by joins we have seen
 * (scripts/lib/reading-model.ts); of several readings the line decides. A line
 * that stands whole in a settled text is read as it is there.
 *
 * What it writes is a DRAFT. readOverrides (lib/texts.ts) lays it under the
 * author's overrides, each word marked `carried`, and a part stays marked as
 * unread on its page until read.yaml names it. It is made once, before the
 * authors begin, and then left: made again it could change under a word an
 * author has read and let stand.
 *
 * Reads static/data/texts/ (run build-texts first) and the texts' snapshots.
 */
import * as fs from 'fs';
import * as path from 'path';
import { ROOT, readText, readSnapshot, wordsOf, wordKeys, linesOf, partsOf, draftParts, TEXTS_DIR, decodeA, fmtA, carriedPath, type CarriedFile, type CarriedPada } from './lib/texts';
import { ReadingModel, type Pada } from './lib/reading-model';
import { loadVidyut, resolveText, pausal, VIB, VIB_D, VAC, VAC_D, LING } from './build-texts';
import { deva } from './analyze-text';
import { slp } from './lib/slp';

const evalMode = process.argv.includes('--eval');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (!evalMode && !args.length) { console.error('usage: bun scripts/carry-readings.ts <id> […] | --eval [<part> …]'); process.exit(1); }

/** The texts whose every word an author has read. */
const BUILT = path.join(ROOT, 'static/data/texts');
/** a parvan of the Mahābhārata, once every part of it is read */
const finished = (id: string) => /^mahabharata-\d/.test(id) && !args.includes(id) && !JSON.parse(fs.readFileSync(path.join(BUILT, id, 'index.json'), 'utf-8')).parts.some((p: { draft?: boolean }) => p.draft);
const SETTLED = ['ramayana', 'bhagavata', 'ramayana-condensed', 'bhagavata-condensed', 'mahabharata-condensed', ...fs.readdirSync(BUILT).filter((d) => fs.existsSync(path.join(BUILT, d, 'index.json')) && finished(d))];
type Line = { surface: string; padas: Pada[] }[];
function* builtLines(id: string, parts?: string[]): Generator<Line> {
  for (const f of fs.readdirSync(path.join(BUILT, id)).sort()) {
    if (f === 'index.json' || (parts?.length && !parts.includes(f.replace('.json', '')))) continue;
    for (const s of JSON.parse(fs.readFileSync(path.join(BUILT, id, f), 'utf-8')).sections)
      for (const l of s.lines as number[][]) yield l.map((i) => s.words[i]);
  }
}

const t0 = performance.now();
const model = new ReadingModel();
const whole = new Map<string, Pada[][]>();
/** how often a printed word has been read, and each way it was read */
const count = new Map<string, Map<string, number>>();
/** the chapters already read of a parvan now being read: they teach the draft of the rest */
function* readLines(id: string): Generator<Line> {
  const un = draftParts(id), ids = new Set(partsOf(readText(id)).filter((p) => !un.has(p.id)).flatMap((p) => p.sections.map((s) => s.id)));
  if (ids.size) for (const s of resolveText(id, ids).sections) for (const l of s.lines as number[][]) yield l.map((i) => s.words[i] as Line[number]);
}
const lineKey = (l: { surface: string }[]) => l.map((w) => w.surface).join(' ');
// in the evaluation the condensed texts, which repeat the whole ones, would add nothing
const lines = function* (): Generator<Line> {
  for (const t of evalMode ? ['ramayana', 'bhagavata'] : SETTLED) yield* builtLines(t);
  if (!evalMode) for (const t of args) yield* readLines(t);
};
for (const l of lines()) {
  model.learn(l);
  for (const w of l) if (w.padas.length) {
    const k = w.padas.map((p) => `${p.form.replace(/-$/, '')}|${p.lemma}|${p.member ? '' : p.a}`).join('+'), m = count.get(w.surface) ?? new Map<string, number>();
    count.set(w.surface, m); m.set(k, (m.get(k) ?? 0) + 1);
  }
  if (l.length > 1 && l.every((w) => w.padas.length && w.padas.every((p) => p.source !== 'none'))) whole.set(lineKey(l), l.map((w) => w.padas));
}
const targets = evalMode ? ['mahabharata-condensed'] : args;
for (const id of targets) {
  const snap = readSnapshot(id);
  if (!snap) { console.error(`no fresh snapshot of ${id}`); process.exit(1); }
  for (const s of snap.sections) for (const w of s.words) for (const p of w.padas) {
    const form = pausal(p.slp1);
    model.offer(form, p.alts.slice(0, 4).map(decodeA).map((a) => ({ form, lemma: a.lemma_full ?? a.lemma, a: fmtA(a), source: 'vidyut' })));
  }
}
const v = await loadVidyut();
model.finish((lemma, lg) => {
  const s = slp(lemma);
  if (!/[aAiIuUftnds]$/.test(s)) return [];
  const pratipadika = /[AI]$/.test(s) && s.length > 2 ? { nyap: s } : { basic: s };
  const out: [string, string][] = [];
  VIB.forEach((vb, i) => VAC.forEach((vc, j) => {
    try { for (const x of v.deriveSubantas({ pratipadika, linga: LING[lg], vibhakti: vb, vacana: vc })) out.push([`${VIB_D[i]} ${VAC_D[j]}`, deva(x.text)]); } catch { /* no such cell */ }
  }));
  return out;
});
console.log(`${model.stats()} (${Math.round((performance.now() - t0) / 1000)} s)`);

if (evalMode) {
  // the gerund's name was mended after some of the texts were read
  const a = (p: Pada) => (/य$/.test(p.form) ? p.a.replace('क्त्वा', 'ल्यप्') : p.a);
  const form = (p: Pada) => p.form.replace(/-$/, '');
  const full = (ps: Pada[]) => ps.map((p) => `${form(p)}|${p.lemma}|${a(p)}`).join('+');
  const cut = (ps: Pada[]) => ps.map(form).join('+');
  const score: Record<string, [number, number, number]> = {};
  for (const l of builtLines('mahabharata-condensed', args)) {
    const got = model.read(l.map((w) => w.surface));
    l.forEach((w, i) => {
      const how = got[i] ? { word: 'seen as printed', cut: 'cut by the model' }[got[i]!.how] : 'not read';
      for (const k of [how, 'all']) {
        const s = (score[k] ??= [0, 0, 0]); s[0]++;
        if (got[i] && full(got[i]!.padas) === full(w.padas)) s[1]++;
        if (got[i] && cut(got[i]!.padas) === cut(w.padas)) s[2]++;
      }
    });
  }
  for (const [k, [n, f, c]] of Object.entries(score)) console.log(`  ${k.padEnd(18)} ${String(n).padStart(6)} words: ${((100 * c) / n).toFixed(1)}% cut as the author cut them, ${((100 * f) / n).toFixed(1)}% with every analysis the same too`);
} else for (const id of args) {
  const out: CarriedFile = { words: {}, at: {} };
  // A chapter a reader has been through keeps the draft that reader saw: what was passed as
  // right stands by it. (-1: a word that had none.)
  const old: CarriedFile | null = fs.existsSync(carriedPath(id)) ? JSON.parse(fs.readFileSync(carriedPath(id), 'utf-8')) : null;
  const tsv = path.join(TEXTS_DIR, id, 'rounds.tsv'), un = draftParts(id);
  const begun = new Set(fs.existsSync(tsv) ? fs.readFileSync(tsv, 'utf-8').trim().split('\n').slice(1).flatMap((l) => l.split('\t')[3].split(' ')) : []);
  const laid = path.join(TEXTS_DIR, id, 'laid.txt');
  if (fs.existsSync(laid)) for (const p of fs.readFileSync(laid, 'utf-8').trim().split(' ')) begun.add(p);
  const kept = new Set(old ? partsOf(readText(id)).filter((p) => !un.has(p.id) || begun.has(p.id)).flatMap((p) => p.sections.map((s) => s.id)) : []);
  const index = new Map<string, Map<string, number>>();
  const how = { line: 0, word: 0, cut: 0, none: 0 };
  for (const s of readText(id).sections) {
    const ws = wordsOf(s), keys = wordKeys(s);
    linesOf(s).forEach((_, li) => {
      const at = ws.map((w, i) => (w.line === li ? i : -1)).filter((i) => i >= 0);
      const line = at.map((i) => ws[i]);
      const same = whole.get(lineKey(line));
      const got = same ? null : model.read(line.map((w) => w.surface));
      at.forEach((i, k) => {
        const put = (w: string, spec: CarriedPada[]) => {
          const sig = JSON.stringify(spec), m = index.get(w) ?? new Map<string, number>(); index.set(w, m);
          if (!m.has(sig)) { m.set(sig, m.size); (out.words[w] ??= []).push(spec); }
          const n = m.get(sig)!;
          if (n) (out.at[s.id] ??= {})[keys[i]] = n;
        };
        if (kept.has(s.id)) {
          const spec = old!.words[ws[i].surface]?.[old!.at[s.id]?.[keys[i]] ?? 0];
          if (spec) put(ws[i].surface, spec); else (out.at[s.id] ??= {})[keys[i]] = -1;
          return;
        }
        const ps = same ? same[k] : got![k]?.padas;
        how[same ? 'line' : got![k]?.how ?? 'none']++;
        if (!ps) return;
        const spec = ps.map((p): CarriedPada => {
          // an author's gloss: of this line, of this printed word, of this form, of the lemma. One that
          // explains the compound it stood in is none of the pada's own elsewhere
          const own = same ? (p.glossBy === 'author' ? p.gloss : undefined) : p.gloss;
          const gloss = (same || got![k]!.how === 'word' ? own : own?.replace(/\s*\([^)]*[\u0900-\u097f][^)]*\)/g, '').trim()) || model.glossOf(p);
          return [p.form.replace(/-$/, ''), p.lemma, p.member ? 0 : p.a, ...(gloss ? [gloss] : [])] as CarriedPada;
        });
        put(ws[i].surface, spec);
      });
    });
  }
  // a word read twenty times and always so: of these one in a hundred is wrong in a new text
  out.sure = Object.keys(out.words).filter((w) => {
    const ns = [...(count.get(w)?.entries() ?? [])].sort((a, b) => b[1] - a[1]), n = ns.reduce((a, x) => a + x[1], 0);
    return n >= 20 && ns[0][1] >= 0.97 * n && out.words[w].length === 1 && out.words[w][0].map((p) => `${p[0]}|${p[1]}|${p[2] || ''}`).join('+') === ns[0][0];
  }).sort();
  const f = carriedPath(id);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const J = JSON.stringify;
  fs.writeFileSync(f, `{\n "words": {\n${Object.keys(out.words).sort().map((w) => `  ${J(w)}: ${J(out.words[w])}`).join(',\n')}\n },\n "at": {\n${Object.entries(out.at).map(([s, x]) => `  ${J(s)}: ${J(x)}`).join(',\n')}\n },\n "sure": ${J(out.sure)}\n}\n`);
  const n = how.line + how.word + how.cut + how.none;
  console.log(`${id}: ${n} words — ${how.line} in lines we have read, ${how.word} seen as printed, ${how.cut} cut by the model, ${how.none} left to vidyut (${Math.round((performance.now() - t0) / 1000)} s)`);
}
process.exit(0);
