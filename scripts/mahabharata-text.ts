#!/usr/bin/env bun
/**
 * mahabharata-text.ts — a parvan of the whole Mahābhārata as a text:
 * content/texts/mahabharata-<nn>-<parvan>/text.yaml, from SARIT's TEI of the
 * Kumbhakonam edition (sa_mahAbhArata-kumbhakonam-sarit).
 *
 *   bun scripts/mahabharata-text.ts sauptika [<parvan> …]
 *   bun scripts/mahabharata-text.ts --report        every parvan, nothing written
 *
 * WHY A TEXT TO A PARVAN. The poem is some 98,700 verses, five times the
 * Rāmāyaṇa. One text would make every script read all of it to touch a line,
 * and nothing could be shown until all of it was ready.
 *
 * Section ids are the edition's xml:ids (sauptika-10-1-24), the same ids
 * mahabharata-condensed uses, so the condensed text is a filter on this one. An
 * id the TEI gives twice takes "#2". A speaker's line is a section of its own,
 * with the id the TEI gives it (…-26x), or else that of its verse with ".0"; where it
 * stands amid a verse, the rest of the verse takes "b". Parts
 * are the adhyāyas; a part's title takes the edition's own summary (topic).
 *
 * The edition's typesetting is taken off, as in mbh-condensed-text.ts: daṇḍas,
 * quotation marks, brackets, verse numbers. A word broken at a pada's end
 * (सहस्रै- / रन्वागतं) is joined. Two verses run into one <lg>, the second's
 * label standing in the line ("2-32-10a"), are parted there.
 */
import * as fs from 'fs';
import * as path from 'path';
import { sourceFile } from './lib/tei';

/** parvan → [number, title, the TEI's id prefix] */
const PARVA: Record<string, [number, string, string, string]> = {
  adi: [1, 'आदिपर्व', 'adi', 'Ādi'], sabha: [2, 'सभापर्व', 'sabha', 'Sabhā'], vana: [3, 'वनपर्व', 'vana', 'Vana'],
  virata: [4, 'विराटपर्व', 'virata', 'Virāṭa'], udyoga: [5, 'उद्योगपर्व', 'udyoga', 'Udyoga'], bhisma: [6, 'भीष्मपर्व', 'bhisma', 'Bhīṣma'],
  drona: [7, 'द्रोणपर्व', 'drona', 'Droṇa'], karna: [8, 'कर्णपर्व', 'karna', 'Karṇa'], shalya: [9, 'शल्यपर्व', 'shalya', 'Śalya'],
  sauptika: [10, 'सौप्तिकपर्व', 'sauptika', 'Sauptika'], stri: [11, 'स्त्रीपर्व', 'strI', 'Strī'], shanti: [12, 'शान्तिपर्व', 'shanti', 'Śānti'],
  anushasana: [13, 'अनुशासनपर्व', 'anuzAsana', 'Anuśāsana'], ashvamedhika: [14, 'आश्वमेधिकपर्व', 'Azvamedhika', 'Āśvamedhika'],
  ashramavasika: [15, 'आश्रमवासिकपर्व', 'AzramavAsika', 'Āśramavāsika'], mausala: [16, 'मौसलपर्व', 'mausala', 'Mausala'],
  mahaprasthanika: [17, 'महाप्रस्थानिकपर्व', 'mahAprasthAnika', 'Mahāprasthānika'], svargarohana: [18, 'स्वर्गारोहणपर्व', 'svargArohana', 'Svargārohaṇa']
};
const DIG = (n: number) => String(n).replace(/\d/g, (d) => '०१२३४५६७८९'[+d]);

const report = process.argv.includes('--report');
const want = report ? Object.keys(PARVA) : process.argv.slice(2);
for (const p of want) if (!PARVA[p]) { console.error(`no parvan "${p}": ${Object.keys(PARVA).join(' ')}`); process.exit(1); }
if (!want.length) { console.error('name a parvan, or --report'); process.exit(1); }

const xml = fs.readFileSync(sourceFile('sa_mahAbhArata-kumbhakonam-sarit'), 'utf-8');
const body = xml.slice(xml.indexOf('<body'), xml.lastIndexOf('</body>')).replace(/<!--[\s\S]*?-->/g, '').replace(/<note\b[^>]*\/>/g, '').replace(/<note\b[\s\S]*?<\/note>/g, '');

/*
  The chapters: the text each <div> holds of its own. Four chapters stand inside
  another (Karṇa 1, 97 and 99, Śalya 2 hold the one after them), so the divs are
  followed by depth and a chapter's text stops where an inner one begins.
*/
const chapters: string[] = [];
{
  const stack: number[] = [];
  let at = 0;
  for (const m of body.matchAll(/<div\b[^>]*>|<\/div>/g)) {
    if (stack.length) chapters[stack.at(-1)!] += body.slice(at, m.index);
    if (m[0] === '</div>') stack.pop();
    else { chapters.push(''); stack.push(chapters.length - 1); }
    at = m.index! + m[0].length;
  }
}

const strip = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/[\s\u00a0]+/g, ' ').trim();
/** a line of the edition as saṃhitā: its typesetting off */
const clean = (s: string) =>
  strip(s)
    .replace(/([ऀ-ॿ])['’`]?-+\s+['’`]?(?=[ऀ-ॿ])/g, '$1') // a word broken at a line's end
    .replace(/-+/g, ' ')              // dashes left: a lacuna
    .replace(/\([^)]*\)/g, ' ')       // another reading, in parentheses
    
    .replace(/[()\[\]`'’‘"*।॥,;.?!+=…:|\u200c\u200d]/g, ' ')
    .replace(/[0-9०-९a-zA-Z]+/g, ' ')
    .replace(/\u093C/g, '')           // a nukta has no place in Sanskrit
    .replace(/\s+/g, ' ').trim();

type Sec = { id: string; lines: string[]; speaker?: boolean };
type Part = { id: string; title: string; secs: Sec[] };
/** chapters the TEI gives wrongly, by their verses' first ids, and what the page says of them */
const LEFT_OUT: Record<string, string> = {
  // chapter 22 again, with other misprints; the edition's own 21 is nowhere in the file
  'strI-11-21': 'chapter 21 is missing from our source',
};
let failed = false;
/** how many times over an id is given twice in the TEI, each time with words */
function dupIds(p: string): number {
  const n = new Map<string, number>();
  for (const ch of chapters) for (const g of ch.matchAll(/<lg\b[^>]*xml:id="([^"]+)"[^>]*>([\s\S]*?)<\/lg>/g))
    if (new RegExp(`^${PARVA[p][2]}B?-`).test(g[1]) && /[\u0904-\u0939]/.test(strip(g[2]))) n.set(g[1], (n.get(g[1]) ?? 0) + 1);
  return [...n.values()].reduce((a, x) => a + x - 1, 0);
}

for (const p of want) {
  const [num, title, pre, roman] = PARVA[p];
  const parts: Part[] = [];
  const seen = new Map<string, number>();
  const odd = new Map<string, number>();
  let parted = 0, topicless = 0;
  let given = 0; // the edition's verses that hold any words
  const missing: string[] = [], empty: number[] = [];
  const taken = new Set<string>();
  for (const ch of chapters) {
    const ids = [...ch.matchAll(/<lg\b[^>]*xml:id="([^"]+)"/g)].map((m) => m[1]);
    const m0 = ids[0]?.match(/^([A-Za-z]+?)(B?)-(\d+)-(\d+|end)(?:-|$)/);
    if (!m0 || m0[1] !== pre) continue;
    const gone = LEFT_OUT[m0[0].replace(/-$/, '')];
    if (gone) { missing.push(gone); continue; }
    const id = `${num}.${m0[4]}${m0[2] ? 'b' : ''}`;
    const topics = [...ch.matchAll(/<p rend="topic">([\s\S]*?)<\/p>/g)].map((m) => strip(m[1])).join(' ');
    const topic = topics.split(/॥|।|\d/)[0].replace(/[`'’*\[\]]/g, '').trim();
    if (!topic) topicless++;
    const part: Part = { id, title: m0[4] === 'end' ? 'अन्त्याः श्लोकाः' : `अध्यायः ${DIG(+m0[4])}${m0[2] ? ' (परिशिष्टम्)' : ''}${topic ? ` — ${topic}` : ''}`, secs: [] };
    if (parts.some((x) => x.id === id)) throw new Error(`${p}: adhyāya ${id} twice`);
    const add = (sid: string, lines: string[], speaker = false) => {
      lines = lines.filter((l) => /[\u0904-\u0939]/.test(l));
      if (!lines.length) return;
      const n = (seen.get(sid) ?? 0) + 1; seen.set(sid, n);
      for (const c of lines.join('')) if (!/[\u0900-\u097f ]/.test(c)) odd.set(c, (odd.get(c) ?? 0) + 1);
      part.secs.push({ id: n === 1 ? sid : `${sid}#${n}`, lines, ...(speaker ? { speaker } : {}) });
    };
    for (const g of ch.matchAll(/<lg\b[^>]*xml:id="([^"]+)"[^>]*>([\s\S]*?)<\/lg>|<p rend="text">([\s\S]*?)<\/p>/g)) {
      if (g[3] !== undefined) {
        const aid = g[3].match(/xml:id="([^"]+)"/)?.[1];
        // another telling, set as a paragraph with a label to each line: "3-107a-1a ते तं … 3-107a-1b …"
        const told = strip(g[3]).split(/(\d+-\d+[a-z]-\d+)[a-z]/);
        if (told.length > 2) {
          const by = new Map<string, string[]>();
          for (let i = 1; i < told.length; i += 2) by.set(told[i], [...(by.get(told[i]) ?? []), clean(told[i + 1])]);
          for (const [k, ls] of by) add(`${pre}${m0[2]}-${k}`, ls);
          continue;
        }
        add(aid ?? `${part.secs.at(-1)?.id ?? id}+p`, [clean(g[3])], true);
        continue;
      }
      if (/[\u0904-\u0939]/.test(strip(g[2]))) given++;
      let cur = g[1], lines: string[] = [], half = 0;
      const own = (sid: string, ls: string[], speaker = false) => { if (ls.some((l) => /[\u0904-\u0939]/.test(l))) taken.add(g[1]); add(sid, ls, speaker); };
      for (const l of g[2].matchAll(/<l\b([^>]*)>([\s\S]*?)<\/l>/g)) {
        if (/rend="speak"/.test(l[1])) {
          // a speaker's line amid the verse parts it: …-15, the speaker, …-15b
          if (lines.some(Boolean)) { own(cur + (half ? String.fromCharCode(97 + half) : ''), lines); half++; lines = []; }
          own(l[1].match(/xml:id="([^"]+)"/)?.[1] ?? `${cur}.0`, [clean(l[2])], true);
          continue;
        }
        // the next verse's label inside the line: "… ययौ । 2-32-10a`भगदत्तं …"
        const bits = strip(l[2]).split(/(\d+-\d+-\d+)[a-z]?/);
        lines.push(clean(bits[0]));
        for (let i = 1; i < bits.length; i += 2) {
          const to = `${pre}${m0[2]}-${bits[i]}`;
          if (to !== cur && to.startsWith(`${pre}${m0[2]}-${num}-${m0[4]}-`)) { own(cur + (half ? String.fromCharCode(97 + half) : ''), lines); lines = []; cur = to; half = 0; parted++; }
          lines.push(clean(bits[i + 1]));
        }
      }
      own(cur + (half ? String.fromCharCode(97 + half) : ''), lines);
    }
    // a chapter that the TEI numbers and leaves empty
    if (!part.secs.length) { empty.push(+m0[4]); continue; }
    parts.push(part);
  }
  if (empty.length) missing.push(empty.length > 1 ? `chapters ${empty.slice(0, -1).join(', ')} and ${empty.at(-1)} are missing from our source` : `chapter ${empty[0]} is missing from our source`);
  const secs = parts.flatMap((x) => x.secs);
  const verses = secs.filter((s) => !s.speaker).length;
  const words = secs.reduce((n, s) => n + s.lines.join(' ').split(' ').length, 0);
  const dups = secs.filter((s) => s.id.includes('#')).length;
  console.log(`${String(num).padStart(2)} ${p}: ${parts.length} adhyāyas, ${verses} verses, ${secs.length - verses} speakers' lines, ${words} words; ${parted} verses parted, ${dups} repeated ids, ${topicless} without a summary${odd.size ? `; ODD ${[...odd].map(([c, n]) => `${JSON.stringify(c)}×${n}`).join(' ')}` : ''}`);
  if (odd.size) failed = true;
  if (taken.size + dupIds(p) !== given) { failed = true; console.log(`   ✗ the edition has ${given} verses with words, ${taken.size} were taken`); }
  if (report) continue;

  const id = `mahabharata-${String(num).padStart(2, '0')}-${p}`;
  const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
  const y = [
    `# The Mahābhārata, ${roman}parvan, whole: the Kumbhakonam edition.`,
    '#',
    '# AUTHORED SOURCE of a whole text: generated by scripts/mahabharata-text.ts from',
    '# SARIT\'s TEI. Re-run the script to regenerate; corrections to vidyut\'s analysis',
    '# belong in overrides/, slips of the typing in corrections.yaml.',
    '#',
    '# Section ids are the TEI\'s xml:ids, which mahabharata-condensed shares.',
    '#',
    `# ${verses} verses, ${secs.length - verses} speakers' lines.`,
    `id: ${id}`,
    `title: महाभारतम् · ${title}`,
    `title_en: The Mahābhārata, ${roman}parvan`,
    'work: महाभारतम्',
    `place: the whole parvan, ${parts.filter((x) => !x.id.endsWith('.end')).length} adhyāyas (Kumbhakonam edition${missing.length ? `; ${missing.join('; ')}` : ''})`,
    'source:',
    '  edition: Mahābhārata, Kumbhakonam ed. (Southern Recension, Krishnacharya & Vyasacharya 1906-14), SARIT TEI',
    '  file: sa_mahAbhArata-kumbhakonam-sarit # data/texts.json (sha256-pinned)',
    '  ref: by section id, the SARIT xml:id',
    '  licence: SARIT TEI text, CC BY-SA 3.0 (per data/texts.json)',
    'snapshot: pooled',
    'parts:',
    ...parts.flatMap((x) => [`  - id: ${q(x.id)}`, `    title: ${q(x.title)}`, `    first: ${q(x.secs[0].id)}`, `    last: ${q(x.secs.at(-1)!.id)}`]),
    'sections:',
    ...secs.flatMap((s) => [`  - id: ${q(s.id)}`, `    kind: ${s.speaker ? 'prose' : 'verse'}`, ...(s.speaker ? [`    text: ${s.lines[0]}`] : ['    lines:', ...s.lines.map((l) => `      - ${l}`)])]),
    ''
  ];
  const dir = path.join(process.cwd(), 'content/texts', id);
  fs.mkdirSync(dir, { recursive: true });
  // a draft until its snapshot is made: textIds() does not see text.draft.yaml
  const live = path.join(dir, 'text.yaml');
  const out = fs.existsSync(live) ? live : path.join(dir, 'text.draft.yaml');
  fs.writeFileSync(out, y.join('\n'));
  console.log(`   → ${path.relative(process.cwd(), out)}`);
}
if (failed) process.exitCode = 1;
