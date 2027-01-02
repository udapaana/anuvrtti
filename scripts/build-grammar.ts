#!/usr/bin/env bun
/**
 * build-grammar.ts — the grammar, rewritten: Kāle's book reorganised for reading.
 *
 *   bun scripts/build-grammar.ts           → static/data/grammar.json, grammar-index.json
 *   bun scripts/build-grammar.ts --check   verify only; exit 1 on a fault
 *
 * Kāle's Higher Sanskrit Grammar (1894) stays as he wrote it, at /grammar?s=<§>.
 * This is a second book over the same ground: content/grammar/<slug>.md, one
 * chapter a file, each naming in its front matter the Kāle sections it covers.
 *
 *   ---
 *   title: Consonant stems
 *   part: Nouns
 *   order: 30
 *   kale: 87-125            (ranges and single sections, comma-separated)
 *   summary: one line for the contents
 *   ---
 *
 * The body is the corpus's markup (@deva[…], @ref[§] for a Kāle section,
 * @sutra[6.4.132]) in markdown; each `## ` heading starts a section of the page.
 *
 * Tables are not typed. A fenced block
 *
 *   ```paradigm
 *   stem: राजन्            the headword, Devanagari
 *   gender: m               m | f | n
 *   gloss: king
 *   grades: true            shade the cells strong / middle / weak
 *   derive: {…}             vidyut's pratipadika, when the bare stem is not enough
 *   only: "^vid(v|u)"       keep only the alternants matching (SLP1)
 *   ```
 *
 * is derived by vidyut-prakriya, the engine the reader uses, so the table
 * cannot carry a copying slip. Where vidyut is wrong, the block gives `forms:`
 * (eight rows of three, Devanagari, "-" for none) with `from:` naming the Kāle
 * section it was checked against, and the page marks the table as typed. A
 * ```forms``` block compares several stems at a few chosen cells the same way.
 *
 * Verbs have the same pair. A ```conjugation``` block is one root in one लकार,
 * the three persons (प्रथम first) by the three numbers:
 *
 *   ```conjugation
 *   root: लभ्               the headword, Devanagari
 *   dhatu: { aupadeshika: 'qula\Ba~\z', gana: Bhvadi }
 *                           as vidyut's dhātupāṭha spells it: look the root up
 *                           in static/data/dhatu-map.json, and copy its
 *                           antargana (Kutadi, Ghatadi, …) when the entry has
 *                           one. Optional sanadi ([Ric], [san], [yaN],
 *                           [yaNluk]) and prefixes ([pra])
 *   lakara: लिट्            लट् लङ् लिट् लुट् लृट् लोट् विधिलिङ् आशीर्लिङ् लुङ् लृङ्
 *   pada: A                 P | A; omitted, every form the root takes
 *   prayoga: karmani        kartari (the default) | karmani | bhave
 *   gloss: obtain
 *   ```
 *
 * typed, where vidyut errs, with `forms:` (three rows of three) and `from:`.
 * A ```verbforms``` block compares several such rows — different roots, or
 * one root in different लकारs — at `cells: [3.s, 3.p, 1.s]` (person.number);
 * a row may be typed with `at: {3.s: …}` and the block's `from:`.
 *
 * The check: every claimed section exists, none is claimed twice, every table
 * derives in full. It reports how much of Kāle the rewrite covers.
 */
import * as fs from 'fs';
import * as path from 'path';
import { createRequire } from 'module';
import { parse as parseYaml } from 'yaml';

const ROOT = process.cwd();
const SRC = process.env.GRAMMAR_SRC ?? path.join(ROOT, 'content/grammar');
const OUT = path.join(ROOT, 'static/data/grammar.json');
const KALE = path.join(ROOT, 'static/data/dukrnkarane.json');
const WASM_DIR = path.join(ROOT, 'static/wasm/vidyut-prakriya/');
const check = process.argv.includes('--check');

const require = createRequire(import.meta.url);
const { initSync, transliterate } = require('shlesha');
initSync({ module: fs.readFileSync(require.resolve('shlesha/shlesha_bg.wasm')) });
const deva = (s: string) => transliterate(s, 'slp1', 'devanagari') as string;
// shlesha writes : between letters that would read as another (गम्ऌ is gam:x).
// vidyut's SLP1 has no such sign.
const slp = (s: string) => (transliterate(s, 'devanagari', 'slp1') as string).replace(/:/g, '');

// ── vidyut ─────────────────────────────────────────────────────────────────
console.error = () => {}; // vidyut logs a panic for every spelling it rejects
const raw = await import(WASM_DIR + 'vidyut_prakriya.js');
await raw.default({ module_or_path: await Bun.file(WASM_DIR + 'vidyut_prakriya_bg.wasm').arrayBuffer() });
const vidyut = raw.Vidyut.init();

const CASES = [
  ['N', 'Prathama', 'nom.', 'प्रथमा'], ['A', 'Dvitiya', 'acc.', 'द्वितीया'], ['I', 'Trtiya', 'ins.', 'तृतीया'],
  ['D', 'Caturthi', 'dat.', 'चतुर्थी'], ['Ab', 'Panchami', 'abl.', 'पञ्चमी'], ['G', 'Sasthi', 'gen.', 'षष्ठी'],
  ['L', 'Saptami', 'loc.', 'सप्तमी'], ['V', 'Sambodhana', 'voc.', 'सम्बोधन'],
] as const;
const NUMS = [['s', 'Eka', 'sg.', 'एकवचन'], ['d', 'Dvi', 'du.', 'द्विवचन'], ['p', 'Bahu', 'pl.', 'बहुवचन']] as const;
const LINGA: Record<string, string> = { m: 'Pum', f: 'Stri', n: 'Napumsaka' };
const GENDER: Record<string, string> = { m: 'masculine', f: 'feminine', n: 'neuter' };

/** strong (सर्वनामस्थान), middle (पद), weak (भ) — by the cell, not the form */
function grade(c: string, n: string, g: string): 's' | 'm' | 'w' {
  const bh = (['I', 'D', 'Ab'].includes(c) && n !== 's') || (c === 'L' && n === 'p');
  if (bh) return 'm';
  const direct = ['N', 'A', 'V'].includes(c);
  if (g === 'n') return direct ? (n === 'p' ? 's' : n === 's' ? 'm' : 'w') : 'w';
  return (c === 'N' || c === 'V' || (c === 'A' && n !== 'p')) ? 's' : 'w';
}

const UNVOICED: Record<string, string> = { g: 'k', q: 'w', d: 't', b: 'p' };
/** alternants, deduplicated; a pausa form that differs only by a voiced final stop goes */
function tidy(forms: string[]): string[] {
  const u = [...new Set(forms)];
  return u.filter((f) =>
    !(UNVOICED[f.at(-1)!] && u.includes(f.slice(0, -1) + UNVOICED[f.at(-1)!])) &&
    // पुंभ्याम् beside पुम्भ्याम्: one form in two spellings; keep the class nasal
    !(f.includes('M') && u.some((o) => o !== f && o.length === f.length && [...o].every((ch, i) => ch === f[i] || (f[i] === 'M' && 'NYRnm'.includes(ch))))));
}

function derive(spec: any, g: string, c: string, n: string): string[] {
  const vib = CASES.find((x) => x[0] === c)![1], vac = NUMS.find((x) => x[0] === n)![1];
  const pratipadika = spec.derive ?? { basic: slp(spec.stem) };
  let out: string[] = [];
  const log = console.log, info = console.info, dbg = console.debug;
  console.log = console.info = console.debug = () => {}; // and prints a debug line for every upapada
  try { out = vidyut.deriveSubantas({ pratipadika, linga: LINGA[g], vibhakti: vib, vacana: vac }).map((p: any) => p.text); } catch { /* none */ } finally { console.log = log; console.info = info; console.debug = dbg; }
  if (spec.only) out = out.filter((f) => new RegExp(spec.only).test(f));
  return tidy(out).map(deva);
}

const faults: string[] = [];
const cellsOf = (spec: any, where: string): string[][][] => {
  const g = spec.gender;
  if (!LINGA[g]) { faults.push(`${where}: gender "${g}" is not m, f or n`); return []; }
  if (spec.forms) {
    if (!spec.from) faults.push(`${where}: typed forms need from: (the Kāle section they were checked against)`);
    const rows: string[] = String(spec.forms).trim().split('\n');
    if (rows.length !== 8) faults.push(`${where}: forms has ${rows.length} rows, not 8`);
    return rows.map((r) => r.trim().split(/\s+/).map((x) => (x === '-' ? [] : x.split('/'))));
  }
  return CASES.map(([c]) => NUMS.map(([n]) => {
    const f = derive(spec, g, c, n);
    if (!f.length && !(spec.plural && n !== 'p')) faults.push(`${where}: vidyut gives no ${c}.${n}`);
    return f;
  }));
};

const skt = (forms: string[]) => forms.length ? forms.map((f) => `@deva[${f}]`).join(' <span class="pd-or">/</span> ') : '—';

function paradigm(spec: any, where: string): string {
  const cells = cellsOf(spec, where);
  if (!cells.length) return '';
  const g = spec.gender;
  const shade = spec.grades === true;
  const head = `<tr><th></th>${NUMS.map(([, , en, sa]) => `<th scope="col"><span class="pd-en">${en}</span><span class="pd-sa">@deva[${sa}]</span></th>`).join('')}</tr>`;
  const body = CASES.map(([c, , en, sa], i) => `<tr><th scope="row"><span class="pd-en">${en}</span><span class="pd-sa">@deva[${sa}]</span></th>${
    NUMS.map(([n], j) => {
      const hide = spec.plural && n !== 'p';
      return `<td${shade ? ` class="g-${grade(c, n, g)}"` : ''}>${hide ? '' : skt(cells[i]?.[j] ?? [])}</td>`;
    }).join('')}</tr>`).join('');
  const typed = spec.forms ? `<span class="pd-typed" title="vidyut does not derive this stem correctly yet; the forms were typed and checked against Kāle">typed from Kāle § ${spec.from}</span>` : '';
  const cap = `<caption><span class="pd-stem">@deva[${spec.stem}]</span> <span class="pd-g">${GENDER[g]}</span>${spec.gloss ? ` <span class="pd-gloss">${spec.gloss}</span>` : ''}${typed}</caption>`;
  return `<div class="pd-wrap"><table class="pd${shade ? ' pd-graded' : ''}">${cap}<thead>${head}</thead><tbody>${body}</tbody></table></div>`;
}

/** several stems at a few cells: `cells: [N.s, I.p, L.p]`, `stems:` a list of paradigm specs */
function forms(spec: any, where: string): string {
  const want: string[] = spec.cells ?? ['N.s', 'A.p', 'I.p', 'L.p'];
  const label = (k: string) => { const [c, n] = k.split('.'); return `${CASES.find((x) => x[0] === c)?.[2]} ${NUMS.find((x) => x[0] === n)?.[2]}`; };
  const rows = (spec.stems ?? []).map((s: any, i: number) => {
    const w = `${where} stem ${i + 1}`;
    if (!LINGA[s.gender]) { faults.push(`${w}: gender "${s.gender}"`); return ''; }
    // typed: `at: {N.s: प्राङ्, A.p: प्राचः}`, checked against Kāle (the block's `from:`)
    if (s.at && !spec.from) faults.push(`${w}: typed forms need from: on the block`);
    const cell = (k: string) => {
      const [c, n] = k.split('.');
      if (s.at) {
        const f = s.at[k];
        if (f === undefined) faults.push(`${w}: no typed ${k} for ${s.stem}`);
        return String(f ?? '').split('/').filter(Boolean);
      }
      const f = derive(s, s.gender, c, n);
      if (!f.length) faults.push(`${w}: vidyut gives no ${k} for ${s.stem}`);
      return f;
    };
    return `<tr><th scope="row"><span class="pd-stem">@deva[${s.stem}]</span> <span class="pd-g">${s.gender}.</span>${s.gloss ? ` <span class="pd-gloss">${s.gloss}</span>` : ''}</th>${want.map((k) => `<td>${skt(cell(k))}</td>`).join('')}</tr>`;
  }).join('');
  const typed = spec.from && (spec.stems ?? []).some((s: any) => s.at) ? `<span class="pd-typed" title="vidyut does not derive these stems correctly yet; the forms were typed and checked against Kāle">typed from Kāle § ${spec.from}</span>` : '';
  const cap = spec.caption || typed ? `<caption>${spec.caption ?? ''}${typed}</caption>` : '';
  return `<div class="pd-wrap"><table class="pd pd-forms">${cap}<thead><tr><th></th>${want.map((k) => `<th scope="col"><span class="pd-en">${label(k)}</span></th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

// ── verbs ──────────────────────────────────────────────────────────────────
const PERSONS = [['3', 'Prathama', '3rd', 'प्रथमपुरुष'], ['2', 'Madhyama', '2nd', 'मध्यमपुरुष'], ['1', 'Uttama', '1st', 'उत्तमपुरुष']] as const;
const LAKARA: Record<string, string> = {
  'लट्': 'Lat', 'लङ्': 'Lan', 'लिट्': 'Lit', 'लुट्': 'Lut', 'लृट्': 'Lrt', 'लोट्': 'Lot',
  'विधिलिङ्': 'VidhiLin', 'आशीर्लिङ्': 'AshirLin', 'लुङ्': 'Lun', 'लृङ्': 'Lrn',
};
const PADA: Record<string, string> = { P: 'Parasmaipada', A: 'Atmanepada' };
const PADA_DEV: Record<string, string> = { P: 'परस्मैपद', A: 'आत्मनेपद' };
const PRAYOGA: Record<string, string> = { kartari: 'Kartari', karmani: 'Karmani', bhave: 'Bhave' };

/** a verb spec's own check: the root, the लकार, the pada, the voice */
function verbSpec(spec: any, where: string): boolean {
  let ok = true;
  if (!spec.dhatu?.aupadeshika || !spec.dhatu?.gana) { faults.push(`${where}: dhatu wants aupadeshika and gana (SLP1, as vidyut's dhātupāṭha)`); ok = false; }
  if (!LAKARA[spec.lakara]) { faults.push(`${where}: lakara "${spec.lakara}" is not one of ${Object.keys(LAKARA).join(' ')}`); ok = false; }
  if (spec.pada !== undefined && !PADA[spec.pada]) { faults.push(`${where}: pada "${spec.pada}" is not P or A`); ok = false; }
  if (spec.prayoga !== undefined && !PRAYOGA[spec.prayoga]) { faults.push(`${where}: prayoga "${spec.prayoga}" is not kartari, karmani or bhave`); ok = false; }
  return ok;
}

function conj(spec: any, p: string, n: string): string[] {
  const pur = PERSONS.find((x) => x[0] === p)![1], vac = NUMS.find((x) => x[0] === n)![1];
  const d = spec.dhatu;
  let out: string[] = [];
  const log = console.log, info = console.info, dbg = console.debug;
  console.log = console.info = console.debug = () => {};
  try {
    out = vidyut.deriveTinantas({
      dhatu: { aupadeshika: d.aupadeshika, gana: d.gana, ...(d.antargana ? { antargana: d.antargana } : {}), sanadi: d.sanadi ?? [], prefixes: d.prefixes ?? [] },
      lakara: LAKARA[spec.lakara], prayoga: PRAYOGA[spec.prayoga ?? 'kartari'], purusha: pur, vacana: vac,
      pada: spec.pada ? PADA[spec.pada] : null, skip_at_agama: false,
    }).map((x: any) => x.text);
  } catch { /* none */ } finally { console.log = log; console.info = info; console.debug = dbg; }
  if (spec.only) out = out.filter((f) => new RegExp(spec.only).test(f));
  return tidy(out).map(deva);
}

/**
 * one root in one लकार: rows the three persons (प्रथम first, as the grammarians
 * order them), columns the three numbers. Typed `forms:` (three rows of three)
 * with `from:` where the derivation is wrong, as for a paradigm.
 */
function conjugation(spec: any, where: string): string {
  if (!verbSpec(spec, where)) return '';
  let cells: string[][][];
  if (spec.forms) {
    if (!spec.from) faults.push(`${where}: typed forms need from: (the Kāle section they were checked against)`);
    const rows: string[] = String(spec.forms).trim().split('\n');
    if (rows.length !== 3) faults.push(`${where}: forms has ${rows.length} rows, not 3`);
    cells = rows.map((r) => r.trim().split(/\s+/).map((x) => (x === '-' ? [] : x.split('/'))));
  } else {
    cells = PERSONS.map(([p]) => NUMS.map(([n]) => {
      const f = conj(spec, p, n);
      if (!f.length) faults.push(`${where}: vidyut gives no ${p}.${n}`);
      return f;
    }));
  }
  const head = `<tr><th></th>${NUMS.map(([, , en, sa]) => `<th scope="col"><span class="pd-en">${en}</span><span class="pd-sa">@deva[${sa}]</span></th>`).join('')}</tr>`;
  const body = PERSONS.map(([, , en, sa], i) => `<tr><th scope="row"><span class="pd-en">${en}</span><span class="pd-sa">@deva[${sa}]</span></th>${
    NUMS.map((_, j) => `<td>${skt(cells[i]?.[j] ?? [])}</td>`).join('')}</tr>`).join('');
  const typed = spec.forms ? `<span class="pd-typed" title="the forms were typed and checked against Kāle">typed from Kāle § ${spec.from}</span>` : '';
  const voice = spec.prayoga && spec.prayoga !== 'kartari' ? ` <span class="pd-g">${spec.prayoga === 'karmani' ? 'passive' : 'impersonal'}</span>` : '';
  const cap = `<caption><span class="pd-stem">@deva[${spec.root}]</span> <span class="pd-g">@deva[${spec.lakara}]${spec.pada ? ` @deva[${PADA_DEV[spec.pada]}]` : ''}</span>${voice}${spec.gloss ? ` <span class="pd-gloss">${spec.gloss}</span>` : ''}${typed}</caption>`;
  return `<div class="pd-wrap"><table class="pd pd-conj">${cap}<thead>${head}</thead><tbody>${body}</tbody></table></div>`;
}

/**
 * several verbs at a few cells: `cells: [3.s, 3.p, 1.s]` (person.number),
 * `rows:` a list of conjugation specs — different roots, or one root in
 * different लकारs. A row may be typed with `at: {3.s: …}` and the block's `from:`.
 */
function verbforms(spec: any, where: string): string {
  const want: string[] = spec.cells ?? ['3.s', '3.d', '3.p'];
  const label = (k: string) => { const [p, n] = k.split('.'); return `${PERSONS.find((x) => x[0] === p)?.[2]} ${NUMS.find((x) => x[0] === n)?.[2]}`; };
  const rows = (spec.rows ?? []).map((r: any, i: number) => {
    const w = `${where} row ${i + 1}`;
    if (!r.at && !verbSpec(r, w)) return '';
    if (r.at && !spec.from) faults.push(`${w}: typed forms need from: on the block`);
    const cell = (k: string) => {
      const [p, n] = k.split('.');
      if (r.at) {
        const f = r.at[k];
        if (f === undefined) faults.push(`${w}: no typed ${k} for ${r.root}`);
        return String(f ?? '').split('/').filter(Boolean);
      }
      const f = conj(r, p, n);
      if (!f.length) faults.push(`${w}: vidyut gives no ${k} for ${r.root}`);
      return f;
    };
    const tag = [r.lakara, r.pada ? PADA_DEV[r.pada] : ''].filter(Boolean).map((x) => `@deva[${x}]`).join(' ');
    return `<tr><th scope="row"><span class="pd-stem">@deva[${r.root}]</span> <span class="pd-g">${tag}</span>${r.gloss ? ` <span class="pd-gloss">${r.gloss}</span>` : ''}</th>${want.map((k) => `<td>${skt(cell(k))}</td>`).join('')}</tr>`;
  }).join('');
  const typed = spec.from && (spec.rows ?? []).some((r: any) => r.at) ? `<span class="pd-typed" title="the typed rows were checked against Kāle">typed from Kāle § ${spec.from}</span>` : '';
  const cap = spec.caption || typed ? `<caption>${spec.caption ?? ''}${typed}</caption>` : '';
  return `<div class="pd-wrap"><table class="pd pd-forms">${cap}<thead><tr><th></th>${want.map((k) => `<th scope="col"><span class="pd-en">${label(k)}</span></th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

/** the three grades, as a map of the table */
function grid(g: string): string {
  const NAME = { s: 'strong', m: 'middle', w: 'weak' } as const;
  const head = `<tr><th></th>${NUMS.map(([, , en]) => `<th scope="col"><span class="pd-en">${en}</span></th>`).join('')}</tr>`;
  const body = CASES.map(([c, , en]) => `<tr><th scope="row"><span class="pd-en">${en}</span></th>${NUMS.map(([n]) => { const k = grade(c, n, g); return `<td class="g-${k}">${NAME[k]}</td>`; }).join('')}</tr>`).join('');
  return `<div class="pd-wrap"><table class="pd pd-graded pd-grid"><caption><span class="pd-g">${GENDER[g === 'n' ? 'n' : 'm']}${g === 'n' ? '' : ' and feminine'}</span></caption><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
}

// ── the chapters ───────────────────────────────────────────────────────────
const kale = JSON.parse(fs.readFileSync(KALE, 'utf-8'));
const sections = new Set<number>(kale.rules.filter((r: any) => r.kind === 'rule' || r.kind === 'appendix').map((r: any) => r.n));
// every sūtra of the Aṣṭādhyāyī, by packed id (61101); Kāle's own list holds only those he cites
const knownSutras = new Set<string>(Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'static/data/sutrartha_english.json'), 'utf-8'))));
const cited = new Set<string>();
const claimed = new Map<number, string>();

function range(s: string, where: string): number[] {
  const out: number[] = [];
  for (const part of String(s).split(',').map((x) => x.trim()).filter(Boolean)) {
    const m = /^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(part);
    if (!m) { faults.push(`${where}: kale "${part}" is not a section or a range`); continue; }
    for (let n = +m[1]; n <= +(m[2] ?? m[1]); n++) out.push(n);
  }
  return out;
}

const slugify = (s: string) => s.toLowerCase().replace(/@deva\[[^\]]*\]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const chapters = fs.existsSync(SRC) ? fs.readdirSync(SRC).filter((f) => f.endsWith('.md')).map((f) => {
  const slug = f.replace(/\.md$/, '');
  const where = `content/grammar/${f}`;
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(fs.readFileSync(path.join(SRC, f), 'utf-8'));
  if (!m) { faults.push(`${where}: no front matter`); return null; }
  const meta: any = parseYaml(m[1]);
  for (const k of ['title', 'part', 'order', 'kale']) if (meta[k] === undefined) faults.push(`${where}: front matter wants ${k}`);
  const covers = range(meta.kale ?? '', where);
  for (const n of covers) {
    if (!sections.has(n)) faults.push(`${where}: Kāle has no § ${n}`);
    else if (claimed.has(n)) faults.push(`${where}: § ${n} is already covered by ${claimed.get(n)}`);
    else claimed.set(n, slug);
  }
  let blocks = 0;
  const body = m[2].replace(/```(paradigm|forms|grades|conjugation|verbforms)\n([\s\S]*?)```/g, (_, kind: string, y: string) => {
    blocks++;
    const at = `${where} table ${blocks}`;
    let spec: any;
    try { spec = parseYaml(y) ?? {}; } catch (e: any) { faults.push(`${at}: ${e.message.split('\n')[0]}`); return ''; }
    return '\n' + (kind === 'paradigm' ? paradigm(spec, at) : kind === 'forms' ? forms(spec, at) : kind === 'conjugation' ? conjugation(spec, at) : kind === 'verbforms' ? verbforms(spec, at) : grid(spec.gender ?? 'm')) + '\n';
  });
  /*
    Sanskrit is written in Devanagari, and only in Devanagari: the reader's
    script toggle turns it into whatever they read, and romanized Sanskrit
    would stay romanized under every setting. So a romanized letter in a
    chapter is a fault. Kāle's name is English, the one exception.
  */
  const IAST = /[āīūṛṝḷṅñṭḍṇśṣḥṃĀĪŪṚṜḶṄÑṬḌṆŚṢḤṂ]/;
  m[2].split('\n').forEach((line, i) => {
    const bare = line.replace(/Kāle/g, '');
    if (IAST.test(bare)) faults.push(`${where}:${i + 1 + m[1].split('\n').length + 2}: romanized Sanskrit; write it in Devanagari — ${line.trim().slice(0, 60)}`);
  });
  for (const r of body.matchAll(/@ref\[(\d+)\]/g)) if (!sections.has(+r[1])) faults.push(`${where}: @ref[${r[1]}] names no Kāle section`);
  // a sūtra cited by number must exist: a typo would otherwise render as "not in this recension"
  for (const r of body.matchAll(/@sutra\[(\d)\.(\d)\.(\d+)\]/g)) {
    const id = `${r[1]}${r[2]}${r[3].padStart(3, '0')}`;
    if (!knownSutras.has(id)) faults.push(`${where}: @sutra[${r[1]}.${r[2]}.${r[3]}] is not a sūtra`);
    cited.add(id);
  }
  // sections of the page: the text before the first `## `, then one per heading
  const parts = body.split(/^## /m);
  const intro = parts.shift()!.trim();
  const secs = parts.map((p) => {
    const nl = p.indexOf('\n');
    const title = p.slice(0, nl).trim();
    return { id: slugify(title), title, body: p.slice(nl + 1).trim() };
  });
  return { slug, title: meta.title, part: meta.part, order: meta.order, summary: meta.summary ?? '', kale: covers, intro, sections: secs, tables: blocks };
}).filter(Boolean) as any[] : [];
chapters.sort((a, b) => a.order - b.order);

const total = sections.size, covered = claimed.size;
if (faults.length) {
  console.log(`grammar: ${faults.length} fault(s)`);
  for (const f of faults) console.log(`    ${f}`);
  process.exit(1);
}
const tables = chapters.reduce((n, c) => n + c.tables, 0);
console.log(`grammar: ${chapters.length} chapter(s), ${tables} tables derived; ${covered} of ${total} Kāle sections rewritten`);
if (!check) {
  fs.writeFileSync(OUT, JSON.stringify({ chapters, byKale: Object.fromEntries(claimed), knownSutraIds: [...cited] }));
  // what Kāle's own pages need: each covered section's chapter, and the contents
  fs.writeFileSync(OUT.replace(/\.json$/, '-index.json'), JSON.stringify({
    chapters: chapters.map(({ slug, title, part, summary, kale }) => ({ slug, title, part, summary, kale })),
    byKale: Object.fromEntries(claimed),
  }));
}
