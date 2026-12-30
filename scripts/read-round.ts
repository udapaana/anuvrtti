#!/usr/bin/env bun
/**
 * read-round.ts — everything in a round of reading the Mahābhārata but the reading.
 *
 *   bun scripts/read-round.ts status
 *   bun scripts/read-round.ts next <dir> [--batches 2] [--words 4000]   lays out what is to be read next, with the readers' briefs
 *                                                         --more: besides those a reader has in hand
 *   bun scripts/read-round.ts owed <dir> [--batches 1]    lays out chapters read twice before Nīlakaṇṭha's notes came in,
 *                                                         for a reading with them (reading 4 in rounds.tsv)
 *   bun scripts/read-round.ts take <dir> <batch>          takes a reader's lines in, counts them, commits and pushes;
 *                                                         after a first reading, lays out the second
 *   bun scripts/read-round.ts sample <dir> <id> [n]       draws n verses (45) of a finished text at random, for a blind reader
 *   bun scripts/read-round.ts slips <dir> <id>            the glosses that may stand on the wrong pada, and other faults that recur
 *
 * `--text vetala` with status or next: that text and not the parvans. Its readers have the edition's
 * own cutting of the compounds beside the draft, where the parvans' have Nīlakaṇṭha.
 *
 * The parvans go in order and their parts in order. A batch is read twice: `next`
 * gives the first reading, and once that is taken in the second. content/texts/<id>/rounds.tsv
 * keeps the count, read.yaml the parts read. `--no-push` commits only.
 * See .claude/skills/read-mahabharata/SKILL.md.
 */
import * as fs from 'fs';
import * as path from 'path';
import { execFileSync, spawnSync } from 'child_process';
import { parse } from 'yaml';
import { ROOT, TEXTS_DIR, readText, partsOf, wordsOf, draftParts } from './lib/texts';
import { resolveText } from './build-texts';
import { notes } from './nilakantha';

const PARVANS: [string, string][] = [['adi', 'Ādi'], ['sabha', 'Sabhā'], ['vana', 'Vana'], ['virata', 'Virāṭa'], ['udyoga', 'Udyoga'], ['bhisma', 'Bhīṣma'], ['drona', 'Droṇa'], ['karna', 'Karṇa'], ['shalya', 'Śalya'], ['sauptika', 'Sauptika'], ['stri', 'Strī'], ['shanti', 'Śānti'], ['anushasana', 'Anuśāsana'], ['ashvamedhika', 'Āśvamedhika'], ['ashramavasika', 'Āśramavāsika'], ['mausala', 'Mausala'], ['mahaprasthanika', 'Mahāprasthānika'], ['svargarohana', 'Svargārohaṇa']];
const argv = process.argv.slice(2);
const opt = (k: string) => { const i = argv.indexOf(k); return i < 0 ? undefined : argv.splice(i, 2)[1]; };
const TEXT = opt('--text');
const LIMIT = Number(opt('--words') ?? 4000), BATCHES = Number(opt('--batches') ?? 2), push = !argv.includes('--no-push'), more = argv.includes('--more');
const [cmd, dirArg, batchArg, countArg] = argv.filter((a) => !a.startsWith('--'));
const usage = () => { console.error('usage: bun scripts/read-round.ts status | next <dir> [--batches n] [--words n] | owed <dir> [--batches n] | sample <dir> <id> [n] | slips <dir> <id> | take <dir> <batch> [--no-push]'); process.exit(1); };
if (!['status', 'next', 'owed', 'sample', 'slips', 'take'].includes(cmd) || (cmd !== 'status' && !dirArg) || (['take', 'sample', 'slips'].includes(cmd) && !batchArg)) usage();
const idOf = (i: number) => (TEXT ? TEXT : `mahabharata-${String(i + 1).padStart(2, '0')}-${PARVANS[i][0]}`);
if (TEXT) PARVANS.splice(0, PARVANS.length, [TEXT, TEXT]);
/** what the readers of a text that is not a parvan are told of it */
const OTHER: Record<string, { what: string; cuts: (part: string) => string }> = {
  vetala: {
    what: 'the Vetāla’s tales in Somadeva’s Kathāsaritsāgara (the text input by Elena Artesani)',
    cuts: (part) => { const p = partsOf(readText('vetala')).find((x) => x.id === part)!; const ids = new Set(p.sections.map((s) => s.id)); return run('bun', 'scripts/vetala-text.ts', '--cuts', p.sections[0].id.split('.')[0]).split('\n').filter((l) => ids.has(l.split('\t')[0])).join('\n'); }
  }
};
const what = (s: State) => (OTHER[s.id] ? OTHER[s.id].what : `the ${s.name}parvan of the Mahābhārata (Kumbhakonam edition)`);
const CUTS = (s: State) => `The edition's own cutting of each verse, its compounds parted by hyphens, is in ${s.draft.replace('.draft.', '.notes.')}. Read it beside the draft. It is a scholar's work and nearly always right, so a draft that cuts a compound elsewhere is most likely wrong; but it leaves sandhi between words as printed, cuts names and set words further than a reader needs (nṛ-pa is one word, nṛpa), and says nothing of case or sense.`;
const run = (...a: string[]) => execFileSync(a[0], a.slice(1), { cwd: ROOT, encoding: 'utf-8', maxBuffer: 1 << 28 });

if (cmd === 'status') {
  let all = 0, done = 0;
  for (let i = 0; i < PARVANS.length; i++) {
    const id = idOf(i);
    if (!fs.existsSync(path.join(TEXTS_DIR, id, 'text.yaml'))) { console.log(`${id}: not imported`); continue; }
    const un = draftParts(id), ps = partsOf(readText(id)).map((p) => ({ id: p.id, n: p.sections.reduce((a, s) => a + wordsOf(s).length, 0) }));
    const n = ps.reduce((a, p) => a + p.n, 0), l = ps.filter((p) => un.has(p.id)), left = l.reduce((a, p) => a + p.n, 0);
    all += n; done += n - left;
    console.log(`${id}: ${n - left} of ${n} words read, ${l.length} of ${ps.length} parts left`);
  }
  console.log(`${done} words read of the ${all} imported`);
  process.exit(0);
}

const W = path.resolve(dirArg);
fs.mkdirSync(W, { recursive: true });
const stateFile = (batch: string) => path.join(W, `${batch}.json`);
type State = { id: string; name: string; batch: string; parts: string[]; words: number; pass: 1 | 2 | 3 | 4; draft: string; out: string; brief: string };

const COMMON = (s: State) => `Work alone; do not start agents. Work only from your own knowledge of Sanskrit: open no files but those named here, no translations, no web, and edit nothing in the repository.

Read ${ROOT}/docs/READING-A-TEXT.md, then lines 1 to 50 of ${ROOT}/scripts/read-text.ts (the notation). Then read every verse of ${s.draft}, in as few and as large pieces as you can.`;
const BRIEF1 = (s: State) => `You are reading ${OTHER[s.id] ? 'tales' : 'chapters'} of ${what(s)}, correcting a word-by-word analysis drafted by program. ${COMMON(s)}${OTHER[s.id] ? `

${CUTS(s)}` : ''}

Word numbers that are left out are words the program is sure of; a second reader checks them. Write a line for every wrong cut, case, number, gender, tense, lemma or gloss, and nothing for a word that is right. Go on to the last verse of the file: a batch with a long run of verses untouched is refused. Easily missed:
- a pada dropped from a word: together they must make up the whole;
- a plural in -ā (its visarga lost before a voiced sound) read as a feminine singular; a feminine plural in -āḥ read as a masculine; te "your" read as "they";
- a causative without its ṇic, a passive without its karmaṇi;
- a gloss from another passage, a dictionary's string of senses, or a letter of the alphabet as a lemma: there the cut is wrong;
- a word governed by saha, sārdham or sahita glossed "by" where it is "with"; te or tava beside a verb of telling or giving glossed "your" where it is "to you" (te is then 4s);
- a misprint, mended with \`=>\`, which must keep the whole printed word.

Write the shortest line that says it: \`a\` for an analysis, \`g\` for a gloss, one pada (4.2) rather than the word; and in a new cut give a pada by its form alone (ca, api, śrānta-) or as form|gloss where its usual reading is meant. Write the file ${s.out} in one or two goes, without deliberating at length over any word, then run
  cd ${ROOT} && bun scripts/read-text.ts check ${s.id} ${s.out}
and mend only the lines it names. A doubt is a line \`# doubt 1-5-4 3 …\`. Do not run apply. Reply with the one word "done".`;
const BRIEF2 = (s: State) => `You are the ${s.pass === 4 ? 'last' : s.pass === 3 ? 'third' : 'second'} reader of a word-by-word analysis of ${OTHER[s.id] ? 'tales' : 'chapters'} of ${what(s)}. ${s.pass === 4 ? 'Two readers have corrected it, without a commentary; you are the first to have Nīlakaṇṭha beside you, and what he settles is your chief work.' : s.pass === 3 ? 'Two readers have corrected it, but the first was careless, so more may remain than usual.' : 'A first reader has corrected it.'} What you find is counted: find everything that is wrong and nothing that is right. ${COMMON(s)}

Settle the last reader's doubts where you can: \`grep doubt ${s.out.replace(/-\d\.txt$/, `-${s.pass - 1}.txt`)}\`. ${OTHER[s.id] ? CUTS(s) : `Nīlakaṇṭha's notes on these chapters are in ${s.draft.replace('.draft.', '.notes.')}; read them too, chapter by chapter. They are the machine reading of a 1929 print of the northern text: much is garbled, a chapter may be missing, some of the verses stand among the notes, and his reading may not be ours. Where he plainly explains a word of our text (how a compound is cut, what a rare word means, whom an epithet names), correct the word by him; where his reading shows ours to be a misprint, mend it. Never take anything from a garbled word you had to guess. Where he settles a sense that the words alone leave open, add a note, \`1-3-58 7 n Nīlakaṇṭha: “…”\`, one short plain English sentence; a few in a chapter at most.`}

Check that a word's padas make up the whole printed word, that cases, genders and verbs fit the sentence, and that each gloss is the sense here and agrees with its analysis. Differences of style are not faults.

Write the shortest line that says it: \`a\` for an analysis, \`g\` for a gloss, one pada (4.2) rather than the word; a pada may be given by its form alone where its usual reading is meant. Write ${s.out}, then run
  cd ${ROOT} && bun scripts/read-text.ts check ${s.id} ${s.out}
and mend only the lines it names. A doubt that remains is a line \`# doubt 1-5-4 3 …\`. Do not run apply. Reply with the one word "done".`;

/** the second reader found so much that the first must have been careless: a third is wanted */
const poor = (cut: number, words: number) => cut > 0.04 * words;

let nk: ReturnType<typeof notes> | null = null;
/** lay a batch out for a reader */
function lay(id: string, name: string, parts: string[], words: number, pass: 1 | 2 | 3 | 4, batch = parts[0]) {
  const lf = path.join(TEXTS_DIR, id, 'laid.txt'), laid = fs.existsSync(lf) ? fs.readFileSync(lf, 'utf-8').trim().split(' ') : [];
  const s: State = { id, name, batch, parts, words, pass, draft: path.join(W, `${batch}-${pass}.draft.txt`), out: path.join(W, `${batch}-${pass}.txt`), brief: path.join(W, `${batch}-${pass}.brief.txt`) };
  // a batch already in a reader's hands keeps its files: laying it out again only takes time
  const had: State | null = fs.existsSync(stateFile(batch)) ? JSON.parse(fs.readFileSync(stateFile(batch), 'utf-8')) : null;
  if (had?.id === id && had.pass === pass && had.parts.join() === parts.join() && fs.existsSync(s.draft) && fs.existsSync(s.brief) && (pass === 1 || fs.existsSync(s.draft.replace('.draft.', '.notes.')))) {
    console.log(`batch ${batch}: ${id}, parts ${parts[0]} to ${parts.at(-1)}, ${words} words, reading ${pass} (laid out before)`);
    return;
  }
  fs.writeFileSync(s.draft, run('bun', 'scripts/read-text.ts', 'show', id, ...parts, pass === 1 ? '--first' : '--short'));
  fs.writeFileSync(s.brief, (pass === 1 ? BRIEF1 : BRIEF2)(s) + '\n');
  if (OTHER[id]) fs.writeFileSync(s.draft.replace('.draft.', '.notes.'), parts.map((p) => `\n# ${p}\n${OTHER[id].cuts(p)}`).join('\n') + '\n');
  else if (pass > 1) { nk ??= notes(id); fs.writeFileSync(s.draft.replace('.draft.', '.notes.'), parts.map((p) => `\n# ${p}\n${(nk!.of(p) ?? ['(not found in the scan)']).join('\n')}`).join('\n')); }
  // the first reader's doubts, for a container that has lost that reader's lines
  if (pass > 1) { const o = s.out.replace(/-\d\.txt$/, `-${pass - 1}.txt`), d = path.join(TEXTS_DIR, id, 'doubts.txt'); if (!fs.existsSync(o)) fs.writeFileSync(o, fs.existsSync(d) ? fs.readFileSync(d, 'utf-8') : ''); }
  fs.writeFileSync(stateFile(batch), JSON.stringify(s));
  // carry-readings.ts leaves the draft of these parts as the reader sees it
  fs.writeFileSync(path.join(TEXTS_DIR, id, 'laid.txt'), [...new Set([...laid, ...parts])].join(' ') + '\n');
  console.log(`batch ${batch}: ${id}, parts ${parts[0]} to ${parts.at(-1)}, ${words} words, reading ${pass}\n  prompt: Follow ${s.brief} exactly.`);
}

if (cmd === 'next') {
  for (let i = 0; i < PARVANS.length; i++) {
    const id = idOf(i), name = PARVANS[i][1];
    if (!fs.existsSync(path.join(TEXTS_DIR, id, 'text.yaml'))) { console.log(`NEW PARVAN: ${id} is to be imported first (see the skill)`); process.exit(0); }
    const un = draftParts(id), left = partsOf(readText(id)).filter((p) => un.has(p.id)).map((p) => ({ id: p.id, n: p.sections.reduce((a, s) => a + wordsOf(s).length, 0) }));
    if (!left.length) continue;
    const tsv = path.join(TEXTS_DIR, id, 'rounds.tsv');
    // a batch not yet read through is finished before another is begun
    const rows = fs.existsSync(tsv) ? fs.readFileSync(tsv, 'utf-8').trim().split('\n').slice(1).map((l) => l.split('\t')) : [];
    const open = [...new Map(rows.map((r) => [r[1], r])).values()].filter((r) => r[2] === '1' || (r[2] === '2' && poor(+r[5], +r[4])));
    let n = 0;
    const taken = new Set(open.flatMap((r) => r[3].split(' ')));
    if (more) for (const f of fs.readdirSync(W).filter((f) => /^[\d.]+\.json$/.test(f))) { const s: State = JSON.parse(fs.readFileSync(path.join(W, f), 'utf-8')); if (s.id === id) s.parts.forEach((p) => taken.add(p)); }
    else for (const r of open.slice(0, BATCHES)) { lay(id, name, r[3].split(' '), +r[4], r[2] === '1' ? 2 : 3); n++; }
    const fresh = left.filter((p) => !taken.has(p.id));
    if (more && !fresh.length) continue; // the end of this parvan is in hand: go on with the next
    while (n < BATCHES && fresh.length) {
      const parts: string[] = [];
      let words = 0;
      while (fresh.length && (!parts.length || words + fresh[0].n <= LIMIT)) { const p = fresh.shift()!; parts.push(p.id); words += p.n; }
      lay(id, name, parts, words, 1); n++;
    }
    console.log(`${fresh.length} parts of ${id} left after these`);
    process.exit(0);
  }
  console.log('Every parvan is read.');
  process.exit(0);
}

// ── owed ─────────────────────────────────────────────────────────────────────
if (cmd === 'owed') {
  // read twice before the notes came in: Ādi to chapter 71, and the two short parvans
  const OWED: [number, number][] = [[0, 71], [9, Infinity], [10, Infinity]];
  let n = 0, left = 0;
  for (const [i, last] of OWED) {
    const id = idOf(i), tsv = path.join(TEXTS_DIR, id, 'rounds.tsv');
    const done = new Set((fs.existsSync(tsv) ? fs.readFileSync(tsv, 'utf-8').trim().split('\n').slice(1).map((l) => l.split('\t')) : []).filter((r) => r[2] === '4').flatMap((r) => r[3].split(' ')));
    for (const f of fs.readdirSync(W).filter((f) => /^owed-.*\.json$/.test(f))) { const s: State = JSON.parse(fs.readFileSync(path.join(W, f), 'utf-8')); if (s.id === id) s.parts.forEach((p) => done.add(p)); }
    const ps = partsOf(readText(id)).filter((p) => Number(p.id.split('.')[1]) <= last && !done.has(p.id)).map((p) => ({ id: p.id, n: p.sections.reduce((a, s) => a + wordsOf(s).length, 0) }));
    while (n < BATCHES && ps.length) {
      const parts: string[] = [];
      let words = 0;
      while (ps.length && (!parts.length || words + ps[0].n <= LIMIT)) { const p = ps.shift()!; parts.push(p.id); words += p.n; }
      lay(id, PARVANS[i][1], parts, words, 4, `owed-${parts[0]}`); n++;
    }
    left += ps.length;
  }
  console.log(`${left} parts still owed after these`);
  process.exit(0);
}

// ── slips ────────────────────────────────────────────────────────────────────
/** What a search finds and a reader may pass over, for the author to look at: a gloss that
 *  its own lemma never has elsewhere and a neighbour's has (śayanāt "Viṣṇu"; viṣṇuḥ "with
 *  Brahmā"); a noun with saha, sahita or vinā glossed "by"; te or tava beside "I tell" glossed "your"; mā
 *  twice over; a gender the lemma hardly ever has; every speaker's line, since the readers are not shown them. Most of the first kind are right: about one in a hundred is a slip. */
if (cmd === 'slips') {
  // the parvans read teach what a lemma's glosses usually are
  const all = PARVANS.map((_, i) => idOf(i)).filter((x) => fs.existsSync(path.join(TEXTS_DIR, x, 'text.yaml')) && !draftParts(x).size);
  const STOP = new Set('the a an of to by with from in on for at and or his her its their this that he she it they who which not be is was were one as my your our me you him them us having being been i o'.split(' '));
  const ws = (g: string) => [...new Set((g.toLowerCase().match(/[\p{L}\p{M}']+/gu) ?? []).filter((w) => !STOP.has(w)).map((w) => w.replace(/(ing|ed|es|s|'s)$/, '')))];
  type P = { at: string; form: string; lemma: string; a: string; gloss: string };
  const verses = (id: string) => resolveText(id).sections.map((s) => s.words.flatMap((w, i) => w.padas.map((p, k): P => ({ at: `${s.id} ${i + 1}.${k + 1}`, form: p.form, lemma: p.lemma, a: p.member ? '-' : p.a, gloss: p.gloss }))));
  const mine = verses(batchArg), seen = new Map<string, Map<string, number>>();
  for (const v of [mine, ...all.filter((x) => x !== batchArg).map(verses)]) for (const ps of v) for (const p of ps) { const m = seen.get(p.lemma) ?? new Map(); seen.set(p.lemma, m); for (const w of ws(p.gloss)) m.set(w, (m.get(w) ?? 0) + 1); }
  const n = (l: string, w: string) => seen.get(l)?.get(w) ?? 0, out: Record<string, string[]> = { 'a gloss that may be a neighbour’s': [], 'saha, sahita or vinā, and “by”': [], 'telling, and “your”': [], 'mā mā': [], 'gender against the lemma’s rule': [], 'speakers, whom the readers are not shown': [] };
  const say = (p: P) => `${p.at} ${p.form} “${p.gloss}”`;
  const [slip, by, your, ma, gen, spk] = Object.values(out);
  for (const ps of mine) ps.forEach((p, i) => {
    const w = ws(p.gloss);
    if (w.length && !w.some((x) => n(p.lemma, x) > 1)) for (const q of [ps[i + 1], ps[i - 1]]) if (q) {
      const own = new Set(ws(q.gloss)), hit = w.filter((x) => n(q.lemma, x) - (own.has(x) ? 1 : 0) >= 1);
      if (hit.length && hit.length >= Math.max(1, Math.floor(w.length / 2)) && !(own.has(hit[0]) && hit.length === 1 && w.length > 1)) { slip.push(`${say(p)} | beside ${q.form} “${q.gloss}”`); break; }
    }
    if (['सह', 'सार्धम्', 'साकम्', 'विना'].includes(p.lemma) || (p.lemma === 'सहित' && ps[i - 1]?.a !== '-')) for (const q of ps.slice(Math.max(0, i - 4), i + 5)) if (/तृतीया/.test(q.a) && /^by /.test(q.gloss)) by.push(say(q));
    if (['ते', 'तव', 'वः'].includes(p.form) && /^your\b/.test(p.gloss)) for (const q of ps.slice(Math.max(0, i - 4), i + 5)) if (/^(वच्|ब्रू|कथ्|कथय्|शंस्|कीर्त्|आख्या|आचक्ष्|प्रवच्|अभिधा)$/.test(q.lemma) && /उत्तम/.test(q.a)) your.push(`${say(p)} | ${q.form}`);
    if (p.form === 'मा' && ps[i + 1]?.form === 'मा' && p.gloss === ps[i + 1].gloss) ma.push(say(p));
  });
  // a noun that is masculine twenty times and neuter once is wrong the once, or the ending says otherwise
  const G = (a: string) => a.match(/(पुंलिङ्ग|नपुंसकलिङ्ग)/)?.[1], alone = (ps: P[], i: number) => ps[i].a !== '-' && !/(क्त|शतृ|शानच्|तव्य|अनीयर्|यत्)/.test(ps[i].a) && ps[i - 1]?.a !== '-';
  const genders = new Map<string, Record<string, number>>();
  for (const v of [mine, ...all.filter((x) => x !== batchArg).map(verses)]) for (const ps of v) ps.forEach((p, i) => { const g = alone(ps, i) && G(p.a); if (g) { const m = genders.get(p.lemma) ?? {}; genders.set(p.lemma, m); m[g] = (m[g] ?? 0) + 1; } });
  for (const ps of mine) ps.forEach((p, i) => { const g = alone(ps, i) && G(p.a), m = genders.get(p.lemma); if (g && m && Object.entries(m).some(([h, c]) => h !== g && c >= 8 && c >= 8 * m[g])) gen.push(`${say(p)} ${p.a}`); });
  // each speaker's line once: the drafts of these are nobody's reading
  const lines = new Map<string, string>();
  for (const s of resolveText(batchArg).sections) if (/x$/.test(s.id) && s.words.length < 5) { const k = s.words.map((w) => w.padas.map((p) => `${p.form}|${p.lemma}|${p.member ? '-' : p.a}|${p.gloss}`).join(' + ')).join(' / '); if (!lines.has(k)) lines.set(k, s.id); }
  spk.push(...[...lines].map(([k, at]) => `${at} ${k}`).sort((a, b) => a.split(' ')[1] < b.split(' ')[1] ? -1 : 1));
  for (const [k, l] of Object.entries(out)) console.log(`== ${k} (${l.length})\n${[...new Set(l)].join('\n')}`);
  process.exit(0);
}

// ── sample ───────────────────────────────────────────────────────────────────
if (cmd === 'sample') {
  const id = batchArg, all = partsOf(readText(id)).map((p) => p.id);
  const verses = run('bun', 'scripts/read-text.ts', 'show', id, ...all).split(/\n(?=## )/).slice(1).map((v) => v.replace(/\n# [\s\S]*$/, '').trim());
  for (let i = verses.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [verses[i], verses[j]] = [verses[j], verses[i]]; }
  const drawn = verses.slice(0, Number(countArg ?? 45)), words = drawn.reduce((a, v) => a + v.split('\n').filter((l) => /^\d+ \S+ = /.test(l)).length, 0);
  const file = path.join(W, `sample-${id}.txt`), out = file.replace(/\.txt$/, '.out.txt'), brief = file.replace(/\.txt$/, '.brief.txt');
  fs.writeFileSync(file, drawn.join('\n\n') + '\n');
  fs.writeFileSync(brief, `You are checking a word-by-word analysis of verses drawn at random from a Sanskrit text, to measure how many of its words are wrong. Work alone, from your own knowledge of Sanskrit: open no file but the one named here, and edit nothing in the repository.

Read every verse of ${file}. Each stands in transliteration, then a line for each word: number, word = form|lemma|analysis|gloss, one for each pada. An analysis is a case (1-7, 8 the vocative) with s, d, p and .m .f .n; or a tense with person and number and P or A; or ind; or - for a compound member; then its suffixes (kta, śatṛ, ktvā, ṇic, san) and karmaṇi or bhāve for a passive.

For every word ask: do its padas make up the whole word? Do case, number, gender, tense and lemma fit the sentence? Is the gloss the sense here? Report what is wrong, not what might be put otherwise. A gloss that is good English for the word in its place is right, and so is any analysis a careful grammarian could defend.

Write ${out}, one line for a fault: the verse, the word's number, ANALYSIS or GLOSS or MISPRINT, what is wrong, what is right, and in brackets sure or unsure. If you find none, write "none". Reply with the one word "done".\n`);
  console.log(`${drawn.length} verses, ${words} words\n  prompt: Follow ${brief} exactly.\n  its findings: ${out}`);
  process.exit(0);
}

// ── take ─────────────────────────────────────────────────────────────────────
const s: State = JSON.parse(fs.readFileSync(stateFile(batchArg), 'utf-8'));
if (!fs.existsSync(s.out)) { console.error(`no reading yet: ${s.out}`); process.exit(1); }
const secs = new Set(partsOf(readText(s.id)).filter((p) => s.parts.includes(p.id)).flatMap((p) => p.sections.map((x) => x.id)));
const snap = () => new Map(resolveText(s.id, secs, true).sections.flatMap((x) => x.words.map((w, i) => [`${x.id} ${i}`, { w: w.surface, a: w.padas.map((p) => `${p.form.replace(/-$/, '')}|${p.lemma}|${p.member ? '' : p.a}`).join('+'), g: w.padas.map((p) => p.gloss).join('+') }] as const)));
// a first reader who stopped half-way says "done" like any other: thirty verses together without a line are never all right
if (s.pass === 1) {
  const had = new Set(fs.readFileSync(s.out, 'utf-8').split('\n').map((l) => l.replace(/^#\s*doubt\s+/, '').split(' ')[0]));
  const vs = [...secs].map((x) => x.replace(/^[A-Za-z]+-/, '')).filter((x) => !x.endsWith('x'));
  let from = 0;
  vs.concat('').forEach((v, i) => { if (v && !had.has(v)) return; if (i - from >= 30) { console.error(`no line for any verse from ${vs[from]} to ${vs[i - 1]} (${i - from} verses): were they read? Send the reader back to them, then take the batch again`); process.exit(1); } from = i + 1; });
}
const before = snap();
const r = spawnSync('bun', ['scripts/read-text.ts', 'apply', s.id, s.out], { cwd: ROOT, encoding: 'utf-8' });
if (r.status) { console.error(r.stdout + r.stderr); process.exit(1); }
// a second process: the overrides are read once in each
const after = new Map(JSON.parse(run('bun', '-e', `import {resolveText} from './scripts/build-texts'; const r=resolveText(${JSON.stringify(s.id)}, new Set(${JSON.stringify([...secs])}), true); console.log(JSON.stringify(r.sections.flatMap((x)=>x.words.map((w,i)=>[x.id+' '+i,{w:w.surface,a:w.padas.map((p)=>p.form.replace(/-$/,'')+'|'+p.lemma+'|'+(p.member?'':p.a)).join('+'),g:w.padas.map((p)=>p.gloss).join('+')}]))))`)) as [string, { w: string; a: string; g: string }][]);
let cut = 0, gloss = 0;
const mends: string[] = [];
for (const [k, b] of before) { const a = after.get(k)!; if (a.w !== b.w) mends.push(`${k}: ${b.w} → ${a.w}`); if (a.a !== b.a || a.w !== b.w) cut++; else if (a.g !== b.g) gloss++; }
const missing = run('bun', 'scripts/read-text.ts', 'show', s.id, ...s.parts, '--short').split('\n').filter((l) => l.includes('← a pada missing?'));
const dir = path.join(TEXTS_DIR, s.id), tsv = path.join(dir, 'rounds.tsv');
if (!fs.existsSync(tsv)) fs.writeFileSync(tsv, 'date\tbatch\treading\tparts\twords\tcut or analysis\tgloss only\n');
fs.appendFileSync(tsv, [new Date().toISOString().slice(0, 10), s.batch, s.pass, s.parts.join(' '), s.words, cut, gloss].join('\t') + '\n');
const doubts = fs.readFileSync(s.out, 'utf-8').split('\n').filter((l) => /^#\s*doubt/.test(l)), df = path.join(dir, 'doubts.txt');
if (s.pass === 1) { if (doubts.length) fs.appendFileSync(df, doubts.join('\n') + '\n'); }
else {
  // the second reader's doubts take the place of the first's
  const own = new RegExp(`^#\\s*doubt\\s+(?:${[...new Set([...secs].map((x) => x.replace(/^[A-Za-z]+-/, '')))].join('|')})\\b`);
  const kept = (fs.existsSync(df) ? fs.readFileSync(df, 'utf-8').split('\n') : []).filter((l) => l && !own.test(l));
  if (kept.length || doubts.length || fs.existsSync(df)) fs.writeFileSync(df, [...kept, ...doubts].map((l) => l + '\n').join(''));
  if (s.pass >= 3 || !poor(cut, s.words)) {
  const rf = path.join(dir, 'read.yaml'), had = (parse(fs.readFileSync(rf, 'utf-8')) ?? []) as string[];
  fs.writeFileSync(rf, `# The chapters read, each by two readers.\n${[...new Set([...had.map(String), ...s.parts])].map((p) => `- '${p}'\n`).join('')}`);
  }
}
const pc = (n: number) => `${((100 * n) / s.words).toFixed(1)}%`;
const line = `${OTHER[s.id] ? s.name : s.name + "parvan"} ${s.parts[0]} to ${s.parts.at(-1)}, reading ${s.pass}: ${cut} words corrected in cut or analysis (${pc(cut)}), ${gloss} in the gloss alone (${pc(gloss)})`;
console.log(line);
if (mends.length) console.log(`misprints mended (${mends.length}): ${mends.join('; ')}`);
if (s.pass > 1 && missing.length) console.log(`a pada may be missing still:\n${missing.join('\n')}`);
if (s.pass === 2 && poor(cut, s.words)) console.log('MANY: the first reading was poor; a third is laid out here');
const tr = path.join(W, 'trailer.txt');
run('git', 'add', path.relative(ROOT, dir));
run('git', 'commit', '-qm', `Read the ${line}${fs.existsSync(tr) ? '\n\n' + fs.readFileSync(tr, 'utf-8').trim() : ''}`);
if (push) run('git', 'push', '-q', 'origin', 'HEAD');
console.log(`committed${push ? ' and pushed' : ''} ${run('git', 'log', '-1', '--format=%h').trim()}`);
if (s.pass === 1) lay(s.id, s.name, s.parts, s.words, 2);
else if (s.pass === 2 && poor(cut, s.words)) lay(s.id, s.name, s.parts, s.words, 3);
