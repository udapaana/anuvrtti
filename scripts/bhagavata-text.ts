#!/usr/bin/env bun
/**
 * bhagavata-text.ts — the whole Bhāgavata Purāṇa as a text:
 * content/texts/bhagavata/text.yaml, from Ambuda's GRETIL TEI
 * (sa_bhAgavatapurANa, data entry Ulrich Stiehl).
 *
 *   bun scripts/bhagavata-text.ts
 *
 * One section to a numbered verse or prose paragraph, id skandha.adhyāya.verse;
 * one part to an adhyāya. A speaker's line (व्यास उवाच), which the edition
 * numbers /0 under the verse it introduces, is a prose section of its own, id
 * <verse>.0. The edition's numbering has a few faults, each mended below by
 * name (FIXES) and counted in the header, never silently.
 */
import * as fs from 'fs';
import * as path from 'path';
import { readTei } from './lib/tei';
import { iastToDeva } from './analyze-text';

const OUT = path.join(process.cwd(), 'content/texts/bhagavata/text.yaml');
const tidy = (l: string) => l.replace(/[|/।॥]+/g, ' ').replace(/\s+/g, ' ').trim();
// the encoding's marks are not text: the prose paragraph mark `_*`, pāda marks
// $ & % (one escaped twice survives as "amp;"), a stray reference with its
// speaker number, and a half-verse number /2/
const unmark = (l: string) =>
  l.replace(/_\*/g, ' ').replace(/&?amp;/g, ' ').replace(/[$&%]/g, ' ')
    .replace(/\b[A-Za-z]+_[0-9][0-9.]*\*?(?:_\d)?(?:\/\d+)?(?:\s+\d+\b)?/g, ' ').replace(/\/\d+\//g, ' ');

type Ref = [number, number, number];
const parse = (r: string): Ref => {
  const m = r.match(/BhP_(\d+)\.(\d+)\.(\d+)/);
  if (!m) throw new Error(`bad ref ${r}`);
  return [+m[1], +m[2], +m[3]];
};
const idOf = (r: Ref) => r.join('.');

/* The edition's numbering, mended. Each entry names the block by its ref and
   the text it begins with, so a change in the source fails loudly. */
const FIXES: { ref: string; begins: string; to: string; why: string }[] = [
  ...Array.from({ length: 27 }, (_, i) => {
    const n = String(22 + i).padStart(3, '0');
    return { ref: `BhP_03.32.${n}`, begins: '', to: `3.31.${22 + i}`, why: '3.31.22–48 numbered 3.32 in the edition' };
  }),
  { ref: 'BhP_07.09.047', begins: 'etadya ādipuruṣasya', to: '7.10.47', why: 'numbered 7.9.47 amid 7.10' },
  { ref: 'BhP_09.10.020', begins: 'nedaṃ yaśo raghupateḥ', to: '9.11.20', why: 'numbered 9.10.20 amid 9.11' },
  { ref: 'BhP_08.08.003', begins: 'tan naicchan', to: '8.7.3', why: 'numbered 8.8.3 amid 8.7' },
  // two verses the edition adds ahead of 4.29.46–47, and two ahead of 4.29.76
  // and 77, under the same numbers as the verses after them
  { ref: 'BhP_04.29.046', begins: 'sarveṣām eva', to: '4.29.45+1', why: 'an added verse, numbered as 4.29.46' },
  { ref: 'BhP_04.29.047', begins: 'labdhvehānte', to: '4.29.45+2', why: 'an added verse, numbered as 4.29.47' },
  { ref: 'BhP_04.29.076', begins: 'bhaktiḥ kṛṣṇe', to: '4.29.75+1', why: 'an added verse, numbered as 4.29.76' },
  { ref: 'BhP_04.29.077', begins: 'adṛṣṭaṃ dṛṣṭavan', to: '4.29.76+1', why: 'an added verse, numbered as 4.29.77' }
];

type Sec = { id: string; kind: 'verse' | 'prose'; lines: string[]; iast: string };
const sections: Sec[] = [];
const fixed: string[] = [];
let speakers: string[] = []; // speaker lines waiting for the verse they introduce
let inThreeThirtyTwo = 0; // 3.32 begins twice: the first run is 3.31's end
const blocks = readTei('sa_bhAgavatapurANa');

for (let i = 0; i < blocks.length; i++) {
  const b = blocks[i];
  if (b.kind === 'head') continue;
  let ref = b.ref;
  let lines = b.lines;
  if (!ref) {
    const raw = lines.join(' ');
    // a speaker's line, numbered /0: "BhP_01.01.006/0 ṛṣaya ūcuḥ"
    const sp = raw.match(/^(?:_\*\s*)?BhP_[0-9.]+\/0\s+(.*?)(?:\s*\/\/.*)?$/);
    if (sp) {
      // 5.17.17 is a speaker and a prose paragraph in one block (…_1), then the verse (_2)
      if (/BhP_05\.17\.017_1/.test(raw)) { speakers.push(sp[1].replace(/\s*\/\/.*$/, '')); continue; }
      speakers.push(sp[1]);
      continue;
    }
    // a verse cut in two blocks, its number on the second: 1.2.13, 6.9.9
    const inline = raw.match(/BhP_(\d+\.\d+\.\d+)/);
    if (!inline) {
      if (!tidy(unmark(raw))) continue; // a bare paragraph mark
      const next = blocks[i + 1];
      if (next && !next.ref && /BhP_\d/.test(next.lines.join(' '))) { blocks[i + 1] = { ...next, lines: [...lines, ...next.lines] }; continue; }
      throw new Error(`unnumbered block ${i}: ${raw.slice(0, 80)}`);
    }
    ref = `BhP_${inline[1]}`;
    // a verse typed as one line, its halves split by " / " (6.9.9)
    if (lines.length === 1) lines = lines[0].split(/\s+\/(?:\d\/)?\s+/);
    b.kind = 'verse';
  }
  // 10.15.11, 10.33.3 and 5.17.17 come in halves, _1 and _2: one section
  let id: string;
  const plain = ref.replace(/\*$/, '').replace(/_\d$/, '');
  const text = lines.map((l) => tidy(unmark(l))).filter(Boolean).filter((l, k, a) => l !== a[k - 1]);
  if (plain === 'BhP_03.32.001') inThreeThirtyTwo++;
  const fix = FIXES.find((f) => f.ref === plain && (f.begins ? text.join(' ').startsWith(f.begins) : inThreeThirtyTwo === 0));
  if (fix) { id = fix.to; fixed.push(`${plain.slice(4)} → ${fix.to}: ${fix.why}`); }
  else id = idOf(parse(plain));
  const kind: 'verse' | 'prose' = b.kind === 'prose' ? 'prose' : 'verse';
  for (const sp of speakers) {
    const t = tidy(unmark(sp));
    if (t) sections.push({ id: `${id}.0${speakers.length > 1 ? `-${speakers.indexOf(sp) + 1}` : ''}`, kind: 'prose', lines: [t], iast: t });
  }
  speakers = [];
  const prev = sections.at(-1);
  // a paragraph or verse the edition breaks across blocks under one number
  if (prev && prev.id === id) {
    prev.lines.push(...text);
    prev.iast = prev.lines.join(' | ');
    continue;
  }
  sections.push({ id, kind, lines: text, iast: text.join(' | ') });
}
if (speakers.length) throw new Error(`speaker lines with no verse after them: ${speakers}`);

// every id once
const seen = new Map<string, number>();
for (const s of sections) seen.set(s.id, (seen.get(s.id) ?? 0) + 1);
const dup = [...seen].filter(([, n]) => n > 1);
if (dup.length) throw new Error(`repeated ids: ${dup.map(([k]) => k).join(' ')}`);

// parts: one per adhyāya
const ORD = ['', 'प्रथमः', 'द्वितीयः', 'तृतीयः', 'चतुर्थः', 'पञ्चमः', 'षष्ठः', 'सप्तमः', 'अष्टमः', 'नवमः', 'दशमः', 'एकादशः', 'द्वादशः'];
const DIG = (n: number) => String(n).replace(/\d/g, (d) => '०१२३४५६७८९'[+d]);
const parts: { id: string; title: string; first: string; last: string }[] = [];
for (const s of sections) {
  const [sk, ad] = s.id.split('.');
  const k = `${sk}.${ad}`;
  if (parts.at(-1)?.id === k) parts.at(-1)!.last = s.id;
  else {
    if (parts.some((p) => p.id === k)) throw new Error(`adhyāya ${k} out of order at ${s.id}`);
    parts.push({ id: k, title: `${ORD[+sk]} स्कन्धः · अध्यायः ${DIG(+ad)}`, first: s.id, last: s.id });
  }
}

const deva = (s: Sec) => s.lines.map(iastToDeva);
const words = sections.reduce((n, s) => n + deva(s).join(' ').split(/\s+/).length, 0);
const nVerse = sections.filter((s) => s.kind === 'verse').length;
const nSpeak = sections.filter((s) => /\.0(-\d)?$/.test(s.id)).length;
const y: string[] = [
  '# The Bhāgavata Purāṇa, whole.',
  '#',
  '# AUTHORED SOURCE of a whole text: generated by scripts/bhagavata-text.ts from',
  '# Ambuda\'s GRETIL text (data entry Ulrich Stiehl). Re-run the script to',
  '# regenerate; corrections to vidyut\'s analysis belong in overrides/.',
  '#',
  '# Section ids are skandha.adhyāya.verse, as the edition numbers them. A',
  '# speaker\'s line is <verse>.0 (the edition\'s /0), a verse the edition adds is',
  '# <verse before>+n. Parts are the adhyāyas.',
  '#',
  `# ${nVerse} verses, ${sections.length - nVerse - nSpeak} prose paragraphs, ${nSpeak} speakers' lines.`,
  `# The edition's numbering, mended in ${fixed.length} places (FIXES in the script):`,
  ...[...new Set(fixed.map((f) => f.replace(/^.*?: /, '')))].map((w) => `#   ${w}`),
  'id: bhagavata',
  'title: श्रीमद्भागवतम्',
  'title_en: The Bhāgavata Purāṇa',
  'work: भागवतपुराणम्',
  `place: the whole Purāṇa, twelve skandhas, ${parts.length} adhyāyas`,
  'source:',
  '  edition: "Bhāgavata Purāṇa, data entry Ulrich Stiehl, via GRETIL and Ambuda"',
  '  file: sa_bhAgavatapurANa # data/texts.json (sha256-pinned)',
  '  ref: by section id, skandha.adhyāya.verse',
  '  licence: GRETIL text, CC BY-NC-SA 4.0 (per its header)',
  'parts:',
  ...parts.flatMap((p) => [`  - id: '${p.id}'`, `    title: ${p.title}`, `    first: '${p.first}'`, `    last: '${p.last}'`]),
  'sections:'
];
for (const s of sections) {
  y.push(`  - id: '${s.id}'`, `    kind: ${s.kind}`);
  if (s.kind === 'prose') y.push(`    text: ${JSON.stringify(deva(s).join(' '))}`);
  else { y.push('    lines:'); for (const l of deva(s)) y.push(`      - ${JSON.stringify(l)}`); }
  y.push(`    iast: ${JSON.stringify(s.iast)}`);
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, y.join('\n') + '\n');
console.log(`wrote ${path.relative(process.cwd(), OUT)}: ${sections.length} sections (${nVerse} verses, ${nSpeak} speakers), ${words} words, ${parts.length} parts; ${fixed.length} ids mended`);
