#!/usr/bin/env bun
/**
 * read-text.ts — the author's side of a long text whose words come already
 * drafted (scripts/carry-readings.ts): a part to read, and the author's
 * corrections taken back in.
 *
 *   bun scripts/read-text.ts show <id> <part> […] [--short | --first]
 *   bun scripts/read-text.ts check <id> <file>     what is wrong with the corrections, nothing written
 *   bun scripts/read-text.ts apply <id> <file> […] → overrides/<file's name>.yaml, corrections.yaml
 *
 * What is shown, all in IAST:
 *   ## 10-1-5
 *   te muhūrtāttato gatvā śrāntavāhā pipāsitāḥ
 *   1 te = te|tad|1p.m|they
 *   2 muhūrtāttato = muhūrtāt|muhūrta|5s.m|after a moment + tataḥ|tatas|ind|then
 * each pada as form|lemma|analysis|gloss. An analysis is a case (1–7, 8 for the
 * vocative) with s, d, p and .m .f .n; or a tense with person and number
 * (lit.3s) and P or A; or ind; or - for a compound member; then its suffixes
 * (kta, śatṛ, ktvā, ṇic, san …) and karmaṇi or bhāve for a passive.
 *
 * With --short, what need not be read is left out:
 *   3 kṛpaḥ 1s.m Kṛpa + tataḥ (tatas) ind then
 *   4 śrānta- tired + vāhāḥ 1p.m horses
 * the lemma stands in parentheses only where the form does not show it, a compound
 * member ends in a hyphen, and the numbers left out are indeclinables read as usual
 * (ca, eva, tu …) and speakers' lines.
 *
 * With --first, for a first reading, the words are left out too that the texts already read
 * have twenty times and always with one reading; the second reader sees them.
 *
 * What the author writes, one line for each word that is wrong, and nothing
 * for a word that is right:
 *   10-1-5 4 = śrānta|śrānta|-|tired + vāhāḥ|vāha|1p.m|horses        the whole word again
 *   10-1-5 4 = śrānta-|tired + vāhāḥ                                 the same, shorter: a pada given by its
 *                                                                    form alone, or form|gloss, has the lemma
 *                                                                    and analysis it has most often elsewhere
 *   10-1-5 4.2 vāhāḥ|vāha|1p.m|horses                                one pada of it
 *   10-1-5 4.2 g horses                                              only its gloss
 *   10-1-5 4.2 a 2p.m                                                only its analysis
 *   10-1-7 4 => bhīmena = bhīmena|bhīma|3s.m|by Bhīma                the edition's misprint, put right (`=>!` where more than three letters change)
 *   10-1-5 4 n A note on what the word means here.                   a note for the reader
 */
import * as fs from 'fs';
import * as path from 'path';
import { stringify } from 'yaml';
import { TEXTS_DIR, carriedPath, type CarriedFile, readText, readSourceText, readCorrections, correctText, readOverrides, partsOf, wordsOf, wordKeys, linesOf, T, GANAS, SANADI, type Section } from './lib/texts';
import { resolveText } from './build-texts';
import { tr } from './analyze-text';

const first = process.argv.includes('--first'), short_ = first || process.argv.includes('--short');
const [cmd, id, ...rest] = process.argv.slice(2).filter((a) => a !== '--short' && a !== '--first');
if (!['show', 'check', 'apply'].includes(cmd) || !id || !rest.length) { console.error('usage: bun scripts/read-text.ts show <id> <part>… | check <id> <file> | apply <id> <file>…'); process.exit(1); }
const iast = (s: string) => tr(s, 'devanagari', 'iast').replace(/ṁ/g, 'ṃ').replace(/’/g, "'");
// in pieces, cut between a and a second vowel: whole, सुरऋषि would lose its अ and come out सुरृषि
const dev = (s: string) => s.trim().replace(/ṁ/g, 'ṃ').replace(/[’']/g, "'").split(/(?<=a)(?=[ṛṝeo])/).map((x) => tr(x, 'iast', 'devanagari')).join('').replace(/['’]/g, 'ऽ');

// ── the notation ─────────────────────────────────────────────────────────────
const CASE = T.विभक्ति, NUM = { s: 'एकवचन', d: 'द्विवचन', p: 'बहुवचन' } as const, GEN = { m: 'पुंलिङ्ग', f: 'स्त्रीलिङ्ग', n: 'नपुंसकलिङ्ग' } as const;
const PER = { 3: 'प्रथमपुरुष', 2: 'मध्यमपुरुष', 1: 'उत्तमपुरुष' } as const;
const LA: Record<string, string> = { laṭ: 'लट्', laṅ: 'लङ्', liṭ: 'लिट्', luṭ: 'लुट्', lṛṭ: 'लृट्', lṛṅ: 'लृङ्', loṭ: 'लोट्', vidhiliṅ: 'विधिलिङ्', āśīrliṅ: 'आशीर्लिङ्', luṅ: 'लुङ्' };
const PLAIN: Record<string, string> = { lat: 'laṭ', lan: 'laṅ', lit: 'liṭ', lut: 'luṭ', lrt: 'lṛṭ', lrn: 'lṛṅ', lot: 'loṭ', vidhi: 'vidhiliṅ', vidhilin: 'vidhiliṅ', asir: 'āśīrliṅ', asirlin: 'āśīrliṅ', lun: 'luṅ' };
const KRT = ['क्त', 'क्तवतु', 'शतृ', 'शानच्', 'चानश्', 'क्त्वा', 'ल्यप्', 'तुमुन्', 'णमुल्', 'क्वसु', 'कानच्', 'तव्य', 'तव्यत्', 'अनीयर्', 'यत्', 'ण्यत्', 'क्यप्', 'क्विप्', 'क्विन्', 'क्वरप्', 'अच्', 'अप्', 'घञ्', 'क', 'ड', 'डु', 'ट', 'खल्', 'खच्', 'खश्', 'णिनि', 'तृच्', 'तृन्', 'ण्वुल्', 'ल्युट्', 'ल्यु', 'क्तिन्', 'क्तिच्', 'इष्णुच्', 'उ', 'अ', 'अङ्', 'श', 'घ', 'युच्', 'आम्', 'वुन्', 'ष्ट्रन्', 'क्नु', 'इत्र', 'च्वि', 'कि', 'र', 'उण्'];
const flip = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([a, b]) => [b, a]));
const numS = flip(NUM), genS = flip(GEN), perS = flip(PER as any), laS = flip(LA);

function brief(a: string, member?: boolean): string {
  if (member) return '-';
  const w = a.split(' '), out: string[] = [];
  const c = w.find((x) => (CASE as readonly string[]).includes(x)), n = w.find((x) => numS[x]), g = w.find((x) => genS[x]);
  const l = w.find((x) => laS[x]), p = w.find((x) => perS[x]);
  if (p) out.push(`${laS[l!] ?? l}.${perS[p]}${numS[n!] ?? ''}`);
  else if (c) out.push(`${CASE.indexOf(c as any) + 1}${numS[n!] ?? ''}${g ? '.' + genS[g] : ''}`);
  else if (w.includes('अव्यय')) out.push('ind');
  for (const x of w) {
    if (x === c || x === n || x === g || x === p || (p && x === l) || x === 'अव्यय') continue;
    out.push(x === 'परस्मैपद' ? 'P' : x === 'आत्मनेपद' ? 'A' : laS[x] ?? iast(x));
  }
  return out.join(' ');
}
function full(s: string): { a?: string; member?: boolean; bad?: string } {
  if (s.trim() === '-') return { member: true };
  const out: string[] = [];
  let kind = '';
  for (const w of s.trim().split(/\s+/).filter(Boolean)) {
    let m: RegExpMatchArray | null;
    if ((m = w.match(/^([1-8])([sdp])(?:\.([mfn]))?$/))) { kind = 'n'; out.push(CASE[+m[1] - 1], (NUM as any)[m[2]], ...(m[3] ? [(GEN as any)[m[3]]] : [])); }
    else if ((m = w.match(/^([^.\s]+)\.([123])([sdp])$/)) && LA[PLAIN[m[1]] ?? m[1]]) { kind = 'v'; out.push(LA[PLAIN[m[1]] ?? m[1]], (PER as any)[m[2]], (NUM as any)[m[3]]); }
    else if (w === 'ind') { kind = 'i'; out.push('अव्यय'); }
    else if (w === 'P') out.push('परस्मैपद'); else if (w === 'A' || w === 'Ā') out.push('आत्मनेपद');
    else if (LA[w]) out.push(LA[w]);
    else {
      const d = dev(w);
      if (![...KRT, ...GANAS, ...SANADI, 'कर्मणि', 'भावे', 'उभयपद'].includes(d)) return { bad: `"${w}" is no term of an analysis` };
      out.push(d);
    }
  }
  return kind ? { a: out.join(' ') } : { bad: `"${s}" names no case, tense or ind` };
}
const pad = (p: any) => `${iast(p.form).replace(/-$/, '')}|${iast(p.lemma)}|${brief(p.a, p.member)}|${p.gloss ?? ''}`;

// a section is named by the part of its id after the text's own prefix
const src = readText(id);
const stem = src.sections[0].id.match(/^[A-Za-z]+-/)?.[0] ?? '';
const short = (sid: string) => (sid.startsWith(stem) ? sid.slice(stem.length) : sid);

/** a word's consonants, by their class: what sandhi mostly leaves alone */
const bone = (s: string) => iast(s).toLowerCase().replace(/[kgṅ]h?/g, 'k').replace(/[cj]h?/g, 'c').replace(/[ṭḍtd]h?/g, 't').replace(/[pb]h?/g, 'p').replace(/[aāiīuūṛeouyvrlḥsśṣmṃnñṇ':\u0310\u0901]/g, '').replace(/(.)\1+/g, '$1');
/** a consonant of the printed word that none of its padas brings: api lost from cāpyarthaḥ */
function lost(surface: string, forms: string[]): boolean {
  if (surface.includes('ॐ')) return false;
  const b = bone(forms.join('')).replace(/c/g, 't');
  let i = 0;
  // the छ् of भगवाञ्छापम् is the श् of शापम् (8.4.63)
  for (const c of bone(surface.replace(/ञ्छ/g, 'ञ्श')).replace(/c/g, 't').replace(/(.)\1+/g, '$1')) { i = b.indexOf(c, i) + 1; if (!i) return true; }
  return false;
}

/** the indeclinables whose reading is not in question, with the glosses they usually have */
const QUIET = new Set('ca eva api iti tu na hi vā iva atha tathā yathā tatra yatra tadā yadā tataḥ punaḥ mā iha adya evam saha vinā sadā khalu he bho aho bhoḥ kila nanu'.split(' '));
const quiet = (p: any) => !p.member && p.a === 'अव्यय' && QUIET.has(iast(p.form));
/** does the form show its lemma? */
const plainLemma = (f: string, l: string, a: string) => f === l || (/^[1-8][sdp]\.[mfn]$/.test(a) && (/a$/.test(l) ? /[mn]$/.test(a) : /[āī]$/.test(l) ? /f$/.test(a) : /[iu]$/.test(l)) && f.startsWith(l.slice(0, -1)) && f.length <= l.length + 4);
function padShort(p: any): string {
  const f = iast(p.form).replace(/-$/, ''), l = iast(p.lemma), a = brief(p.a, p.member);
  return p.member ? `${f}-${f === l ? '' : ` (${l})`} ${p.gloss ?? '?'}` : `${f}${plainLemma(f, l, a) ? '' : ` (${l})`} ${a} ${p.gloss ?? '?'}`;
}

if (cmd === 'show') {
  const sure = new Set<string>(first && fs.existsSync(carriedPath(id)) ? (JSON.parse(fs.readFileSync(carriedPath(id), 'utf-8')) as CarriedFile).sure ?? [] : []);
  const parts = partsOf(src).filter((p) => rest.includes(p.id));
  if (parts.length !== rest.length) { console.error(`${id} has no such part: ${rest.filter((x) => !parts.some((p) => p.id === x)).join(' ')}`); process.exit(1); }
  const r = resolveText(id, new Set(parts.flatMap((p) => p.sections.map((s) => s.id))), true);
  const by = new Map(r.sections.map((s) => [s.id, s]));
  for (const p of parts) {
    console.log(`# ${p.id} ${iast(p.title ?? '')}`);
    if (short_) for (const s of p.sections) {
      const ws = by.get(s.id)!.words, last = ws.at(-1)!;
      if (/^(उवाच|ऊचुः|ऊचतुः)$/.test(last.padas.at(-1)?.form ?? '') && ws.length <= 2 && ws.flatMap((w) => w.padas).slice(0, -1).every((q: any) => q.member || q.a.startsWith('प्रथमा'))) continue;
      console.log(`\n## ${short(s.id)}\n${linesOf(s).map(iast).join('\n')}`);
      ws.forEach((w, i) => { if (!w.padas.length || !w.padas.every(quiet) || lost(w.surface, w.padas.map((q) => q.form))) if (!(first && sure.has(w.surface) && w.padas.every((q: any) => q.carried))) console.log(`${i + 1} ${w.padas.map(padShort).join(' + ')}${lost(w.surface, w.padas.map((q) => q.form)) ? ' ← a pada missing?' : ''}`); });
    } else for (const s of p.sections) {
      console.log(`\n## ${short(s.id)}\n${linesOf(s).map(iast).join('\n')}`);
      by.get(s.id)!.words.forEach((w, i) => console.log(`${i + 1} ${iast(w.surface)} = ${w.padas.map(pad).join(' + ')}${lost(w.surface, w.padas.map((p) => p.form)) ? '   ← a pada missing?' : ''}`));
    }
  }
  process.exit(0);
}

// ── the author's lines ───────────────────────────────────────────────────────
type P = { form: string; lemma: string; a?: string; member?: boolean; gloss?: string };
const problems: string[] = [];
const say = (at: string, m: string) => problems.push(`${at}: ${m}`);
const ids = new Map(src.sections.map((s) => [short(s.id), s]));
const existing = readOverrides(id);

/** the reading a form has most often in this text's draft; `-` after it: as a compound member */
let usualOf: Map<string, Map<string, [number, CarriedFile['words'][string][number][number]]>> | null = null;
function usual(form: string, member: boolean) {
  if (!usualOf) {
    usualOf = new Map();
    const c: CarriedFile = fs.existsSync(carriedPath(id)) ? JSON.parse(fs.readFileSync(carriedPath(id), 'utf-8')) : { words: {}, at: {} };
    for (const specs of Object.values(c.words)) for (const spec of specs) for (const p of spec) {
      const k = p[0] + (p[2] ? '' : '-'), m = usualOf.get(k) ?? new Map(); usualOf.set(k, m);
      const sig = `${p[1]}|${p[2]}`, e = m.get(sig) ?? [0, p]; e[0]++; if (!e[1][3]) e[1] = p; m.set(sig, e);
    }
  }
  return [...(usualOf.get(form + (member ? '-' : '')) ?? new Map()).values()].sort((a, b) => b[0] - a[0])[0]?.[1];
}
function pada(at: string, t: string): P | null {
  const f = t.split('|').map((x) => x.trim());
  if (f.length < 3 && f[0]) {
    const member = f[0].endsWith('-'), form = dev(f[0].replace(/-$/, '')), u = usual(form, member);
    if (!u) { say(at, `${f[0]} is not known: give it as form|lemma|analysis|gloss`); return null; }
    const gloss = f[1] || u[3];
    if (member && !gloss) say(at, `the member ${f[0]} has no gloss`);
    return { form, lemma: u[1], ...(u[2] ? { a: String(u[2]) } : { member: true }), ...(gloss ? { gloss } : {}) };
  }
  if (f.length < 3 || f.length > 4) { say(at, `"${t}" is not form|lemma|analysis|gloss`); return null; }
  const an = full(f[2]);
  if (an.bad) { say(at, an.bad); return null; }
  if (!f[0] || !f[1]) { say(at, `"${t}" lacks its form or its lemma`); return null; }
  if (an.member && !f[3]) say(at, `the member ${f[0]} has no gloss`);
  return { form: dev(f[0].replace(/-$/, '')), lemma: dev(f[1].replace(/^√|-$/g, '')), ...(an.member ? { member: true } : { a: an.a }), ...(f[3] ? { gloss: f[3] } : {}) };
}
/** how many letters two words differ by */
function apart(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/** do the padas, run together, come near the printed word? a slip of copying is caught, not a wrong cut */
function near(at: string, surface: string, ps: P[]) {
  const a = bone(surface), b = bone(ps.map((p) => p.form).join(''));
  if (apart(a, b) > Math.max(2, ps.length)) say(at, `${ps.map((p) => iast(p.form)).join(' + ')} does not make ${iast(surface)}`);
  else if (lost(surface, ps.map((p) => p.form)) && !seenLost.has(at)) { seenLost.add(at); console.log(`  ? ${at}: is a pada missing from ${iast(surface)} = ${ps.map((p) => iast(p.form)).join(' + ')}`); }
}
const seenLost = new Set<string>();

for (const file of rest) {
  const lines = fs.readFileSync(file, 'utf-8').split('\n');
  type W = { split?: P[]; note?: string; to?: string };
  const got = new Map<string, Map<number, W>>();
  const need = new Set(lines.map((l) => l.trim().split(/\s+/)[0]).filter((x) => ids.has(x)));
  const now = new Map(need.size ? resolveText(id, new Set([...need].map((x) => ids.get(x)!.id)), true).sections.map((s) => [s.id, s]) : []);
  let n = 0;
  for (const raw of lines) {
    const l = raw.trim();
    if (!l || l.startsWith('#') || l.startsWith('```')) continue;
    const m = l.match(/^(\S+)\s+(\d+)(?:\.(\d+))?\s+(.*)$/);
    const s = m && ids.get(m[1]);
    if (!m || !s) { say(l.slice(0, 60), m ? `no section ${m[1]}` : 'not a line of the notation'); continue; }
    const at = `${m[1]} ${m[2]}${m[3] ? '.' + m[3] : ''}`, wi = +m[2] - 1;
    const w = now.get(s.id)!.words[wi];
    if (!w) { say(at, 'no such word'); continue; }
    n++;
    const sec = got.get(s.id) ?? new Map<number, W>(); got.set(s.id, sec);
    const o: W = sec.get(wi) ?? {}; sec.set(wi, o);
    const have = (): P[] => (o.split ??= w.padas.map((p) => ({ form: p.form.replace(/-$/, ''), lemma: p.lemma, ...(p.member ? { member: true } : { a: p.a }), ...(p.gloss && (p.glossBy === 'author') ? { gloss: p.gloss } : {}) })));
    let body = m[4];
    if (m[3]) {
      const ps = have(), i = +m[3] - 1;
      if (!ps[i]) { say(at, 'no such pada'); continue; }
      if (/^g\s/.test(body)) ps[i].gloss = body.slice(2).trim();
      else if (/^a\s/.test(body)) { const f = full(body.slice(2)); if (f.bad) say(at, f.bad); else { delete ps[i].a; delete ps[i].member; Object.assign(ps[i], f); } }
      else { const p = pada(at, body.replace(/^=\s*/, '')); if (p) { ps[i] = p; near(at, w.surface, ps); } }
      continue;
    }
    if (/^n\s/.test(body)) { o.note = body.slice(2).trim(); continue; }
    let surface = w.surface;
    const body0 = body;
    const c = body.match(/^=>!?\s*(\S+)\s*=\s*(.*)$/);
    if (c) {
      surface = dev(c[1]); body = `= ${c[2]}`;
      // the sandhi of the line is the print's, not the mender's: निधं → निधनं, not निधनम्
      if (/ं$/.test(w.surface)) surface = surface.replace(/म्$/, 'ं');
      if (/ो$/.test(w.surface)) surface = surface.replace(/ः$/, 'ो');
      if (surface !== w.surface) o.to = surface;
      // the mend is of the whole printed word: ह्रदैर्दिव्यैर् for ह्वदैर्दिव्यैर्विभूषितम् has lost the rest
      if (iast(surface).length < iast(w.surface).length - 3) say(at, `${c[1]} is shorter than what is printed, ${iast(w.surface)}: give the whole word`);
      // a misprint is a letter or two; `=>!` says that more is meant
      if (!body0.startsWith('=>!') && apart(w.surface, surface) > 3) say(at, `${c[1]} is too far from what is printed, ${iast(w.surface)}`);
    }
    if (!body.startsWith('=')) { say(at, `"${body.slice(0, 40)}": neither =, =>, n, g nor a`); continue; }
    const ps = body.slice(1).split(/\s\+\s/).map((x) => pada(at, x));
    if (ps.every(Boolean)) { o.split = ps as P[]; near(at, surface, o.split); if (o.split.at(-1)!.member) say(at, 'ends in a compound member'); }
  }
  // the misprints first: they change the words the overrides are keyed by
  const corr = readCorrections(id);
  const plain = readSourceText(id);
  for (const [sid, sec] of got) for (const [wi, o] of sec) if (o.to) {
    const was = plain.sections.find((x) => x.id === sid)!;
    const map = correctText(plain, corr).maps[sid]?.to;
    // a printed word may already be divided into several: the mend is then of one of them, and the others stay
    let pi = wi;
    if (map) { pi = -1; map.forEach((k, i) => { if (k !== null && k <= wi) pi = i; }); }
    const key = wordKeys(was)[pi], had = corr[sid]?.[key];
    const parts = had?.to ? had.to.trim().split(/\s+/) : [o.to];
    if (had?.to) parts[wi - map![pi]!] = o.to;
    const to = parts.join(' ');
    if (wordsOf(was)[pi].surface !== to) (corr[sid] ??= {})[key] = { to, note: parts.length > 1 && had?.note ? had.note : 'a misprint of the edition' };
  }
  const after = new Map(correctText(plain, corr).text.sections.map((s) => [s.id, s]));
  const out: Record<string, any> = {};
  for (const [sid, sec] of got) {
    const keys = wordKeys(after.get(sid) as Section);
    for (const [wi, o] of [...sec].sort((a, b) => a[0] - b[0])) if (o.split || o.note) (out[sid] ??= {})[keys[wi]] = { ...(o.split ? { split: o.split } : {}), ...(o.note ? { note: o.note } : {}) };
  }
  console.log(`${path.basename(file)}: ${n} lines, ${[...got.values()].reduce((a, s) => a + s.size, 0)} words, ${problems.length} problem(s)`);
  if (cmd === 'apply' && !problems.length) {
    const dir = path.join(TEXTS_DIR, id, 'overrides');
    fs.mkdirSync(dir, { recursive: true });
    const name = path.basename(file).replace(/\.[^.]+$/, '') + '.yaml', to = path.join(dir, name);
    // sections another file decides keep their words there: merged into it
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.yaml'));
    const { parse } = await import('yaml');
    const books = new Map<string, any>(files.map((f) => [f, parse(fs.readFileSync(path.join(dir, f), 'utf-8')) ?? {}]));
    const touched = new Set<string>();
    for (const [sid, sec] of Object.entries(out)) {
      const f = [...books].find(([, b]) => b[sid])?.[0] ?? name;
      if (!books.has(f)) books.set(f, {});
      // what was said of a misprint goes when the word is mended
      const words = new Set(wordKeys(after.get(sid) as Section));
      const old = books.get(f)[sid] ?? {};
      // word by word: a note leaves the word's analysis as it was, and an analysis its note
      const both = Object.fromEntries(Object.entries(sec).map(([k, w]) => [k, { ...(old[k] ?? {}), ...(w as object) }]));
      books.get(f)[sid] = Object.fromEntries(Object.entries({ ...old, ...both }).filter(([k]) => words.has(k))); touched.add(f);
    }
    for (const f of touched) fs.writeFileSync(path.join(dir, f), `# ${id}: the author's decisions (scripts/read-text.ts). Format: content/texts/OVERRIDES.md.\n` + stringify(books.get(f), { lineWidth: 0, collectionStyle: 'any', defaultStringType: 'PLAIN' } as any));
    if (Object.keys(corr).length) fs.writeFileSync(path.join(TEXTS_DIR, id, 'corrections.yaml'), stringify(corr, { lineWidth: 0 }));
    console.log(`  → ${path.relative(process.cwd(), to)}`);
  }
}
for (const p of problems) console.log('  ✗ ' + p);
process.exit(problems.length ? 1 : 0);
