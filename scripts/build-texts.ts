#!/usr/bin/env bun
/**
 * build-texts.ts — whole texts for the reader: vidyut's committed analysis,
 * the author's overrides on top, a paradigm for every inflected word.
 *
 *   content/texts/<id>/text.yaml        the text, verbatim         (authored)
 *   content/texts/<id>/corrections.yaml the source's slips, put right in the line (authored, optional)
 *   content/texts/<id>/overrides.yaml   the author's decisions     (authored)
 *   data/text-analyses/<id>/<part>.json what vidyut said           (snapshot; scripts/snapshot-text.ts)
 *     → static/data/texts/index.json          every text, for the shelf
 *       static/data/texts/<id>/index.json     one text: its metadata and its parts
 *       static/data/texts/<id>/<part>.json    one part: its sections and their paradigms
 *   (generated). A reader loads a text's index, then only the part it reads.
 *
 * Runs in CI: it reads only the snapshot, never the native engine. Paradigms
 * come from the vidyut-prakriya WASM already committed under static/wasm/, the
 * same engine and pin as the readings' tables (build-quiz.ts).
 *
 *   bun scripts/build-texts.ts            build, and report the author's fixes by kind
 *   bun scripts/build-texts.ts --report   the report only, written nowhere
 *   bun scripts/build-texts.ts --text <id>   that text alone, held back or not; the shelf's index stays as it was
 */
import { mendSubantas } from './lib/mend-subantas';
import { readStories, resolveStories } from './lib/stories';
import * as fs from 'fs';
import * as path from 'path';
import { deva, mwUrl } from './analyze-text';
import { slp } from './lib/slp';
import { parse as parseYaml } from 'yaml';
import {
  ROOT, textIds, heldBack, readText, readOverrides, draftParts, correctionProblems, readSnapshot, wordsOf, wordKeys, linesOf, partsOf, partFile,
  parseA, agrees, decodeA, fmtA, type Analysis, type PadaSpec, type MwEntry, type Snapshot
} from './lib/texts';

const OUT = path.join(ROOT, 'static/data/texts');
const WASM_DIR = path.join(ROOT, 'static/wasm/vidyut-prakriya/');

export const CREDIT =
  'Meanings: Monier-Williams, A Sanskrit-English Dictionary (1899), digitised by the Cologne Digital Sanskrit Dictionaries (CDSL), CC BY-SA 4.0 — adapted (first senses only); this adaptation is CC BY-SA 4.0 too. Analysis: vidyut (MIT).';
const textCredit = (licence?: string) => (/SARIT/.test(licence ?? '') ? ' Text: SARIT, CC BY-SA 3.0.' : ' Text: GRETIL, CC BY-NC-SA 4.0.');

export type Source = 'vidyut' | 'pick' | 'author' | 'none';
export type OutPada = {
  form: string; lemma: string; a: string; terms: string[]; member?: boolean;
  gloss: string | null; glossBy: 'author' | 'mw' | null;
  mw: { key: string; url: string; lex: string; senses: string[] } | null;
  note?: string; source: Source; alts: number;
  /** carried from another text, and not yet read here */
  carried?: boolean;
  para?: { key: string; row: number; col: number };
};
/** `printed`: the source's own reading, where corrections.yaml put a slip right (`surface` is the corrected word) */
export type OutWord = { surface: string; padas: OutPada[]; note?: string; printed?: string; printedNote?: string };
export type FixKind = 'compound' | 'split' | 'pick' | 'supplied' | 'gloss' | 'note';

/**
 * सः and एषः lose their ending before a consonant (6.1.132), and the reader of a line, like the
 * analyser, often gives the pada as it stands there: स गच्छति. By itself the pada is सः.
 */
const wholePronoun = (form: string, a: Analysis) => {
  const m = /^(स|एष)$/.exec(form), said = fmtA(a);
  if (!m || !/^(तद्|एतद्)$/.test(a.lemma) || !/प्रथमा एकवचन/.test(said)) return form;
  return /पुंलिङ्ग/.test(said) ? form + 'ः' : /स्त्रीलिङ्ग/.test(said) ? form + 'ा' : form;
};
/** Pausal form of a pada as cheda gives it (नरस् → नरः). */
export const pausal = (s: string) => deva(s.replace(/[sr]$/, 'H'));

/** content/texts/particles.yaml: the gloss of a common indeclinable, by lemma. */
const PARTICLES: Record<string, string> = (() => {
  const f = path.join(ROOT, 'content/texts/particles.yaml');
  return fs.existsSync(f) ? (parseYaml(fs.readFileSync(f, 'utf-8')) ?? {}) : {};
})();

/** content/texts/lemmas.yaml: the gloss of a common noun or adjective whose MW first sense misleads, by lemma. */
const LEMMAS: Record<string, string> = (() => {
  const f = path.join(ROOT, 'content/texts/lemmas.yaml');
  return fs.existsSync(f) ? (parseYaml(fs.readFileSync(f, 'utf-8')) ?? {}) : {};
})();

/** content/texts/pronouns.yaml: the personal pronouns' glosses, by number and case. */
const PRONOUNS: Record<string, Record<string, string[] | string>> = (() => {
  const f = path.join(ROOT, 'content/texts/pronouns.yaml');
  return fs.existsSync(f) ? (parseYaml(fs.readFileSync(f, 'utf-8')) ?? {}) : {};
})();
const CASES = ['प्रथमा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी'];
function pronounGloss(a: Analysis): string | undefined {
  const p = PRONOUNS[a.lemma_full ?? a.lemma];
  if (!p) return undefined;
  if (a.type === 'member') return p.member as string | undefined;
  // a pronoun with gender (तद्, यद्, किम् …) is glossed by gender and number
  const byGender = a.लिङ्ग ? (p as any)[a.लिङ्ग] : undefined;
  // the genitive reads as a possessive ("his", "whose"), where one is given
  if (byGender && a.वचन && a.विभक्ति === 'षष्ठी' && typeof byGender.षष्ठी?.[a.वचन] === 'string') return byGender.षष्ठी[a.वचन];
  if (byGender && a.वचन && typeof byGender[a.वचन] === 'string') return byGender[a.वचन];
  if (typeof p.any === 'string') return p.any;
  const row = a.वचन ? p[a.वचन] : undefined;
  const i = a.विभक्ति ? CASES.indexOf(a.विभक्ति) : -1;
  return Array.isArray(row) && i >= 0 ? row[i] : undefined;
}

function termsOf(a: Analysis): string[] {
  if (a.type === 'member') return ['समास'];
  const t: string[] = [];
  if (a.type === 'avyaya') t.push('अव्यय');
  const order = a.type === 'tinanta'
    ? (['लकार', 'पुरुष', 'वचन', 'पद'] as const)
    : (['विभक्ति', 'वचन', 'लिङ्ग', 'लकार'] as const);
  for (const f of order) if (a[f]) t.push(a[f]!);
  if (a.प्रयोग && a.प्रयोग !== 'कर्तरि') t.push(a.प्रयोग);
  if (a.कृत्) t.push(a.कृत्);
  for (const u of a.उपसर्ग ?? []) t.push(u);
  for (const s of a.सनादि ?? []) t.push(s);
  if (a.गण) t.push(a.गण);
  return t;
}

/** MW's entry for a lemma: the prefixed verb first (MW heads उपविश् apart from विश्). */
/*
  MW files homographs under one key: pramad is the verb pra-√mad ("to be
  careless") and a feminine noun ("lust, desire"), and the merged entry took
  the noun's "f.". A verb form or a participle is the verb: keep its "to …"
  senses and no noun's gender. A key with no verbal sense is left whole.
*/
function verbalSenses(m: NonNullable<MwEntry>, verbal: boolean): { lex: string; senses: string[] } {
  const v = verbal ? m.senses.filter((x) => /^to /.test(x)) : [];
  if (v.length) return { lex: '', senses: v };
  // भगवत् merges two entries, and the first is a scholiast's indeclinable, never the word in a text
  if (m.key === 'Bagavat') return { lex: 'mfn.', senses: m.senses.filter((x) => !/^like a vulva/.test(x)) };
  return { lex: m.lex, senses: m.senses };
}

function mwFor(lex: Snapshot['lexicon'], a: Analysis): MwEntry {
  for (const l of [a.lemma_full, a.lemma]) {
    if (!l) continue;
    const e = lex[slp(l)];
    if (e) return e;
  }
  return null;
}

/** The gerund in -य is by ल्यप्, not क्त्वा (7.1.37); vidyut names both क्त्वा. */
const gerund = (a: Analysis, form: string): Analysis => (a.कृत् === 'क्त्वा' && /य$/.test(form) ? { ...a, कृत्: 'ल्यप्' } : a);

/**
 * युधि "in battle" and दिव् "sky" are feminine. vidyut lists the masculine
 * first: युध् "fighter", never meant in this form, and the Vedic दिव्.
 */
const feminine = (a: Analysis, form: string): Analysis =>
  a.लिङ्ग === 'पुंलिङ्ग' && (form === 'युधि' || (a.lemma === 'दिव्' && !a.कृत्)) ? { ...a, लिङ्ग: 'स्त्रीलिङ्ग' } : a;

/**
 * चानश् (habit, age, ability: 3.2.129) and the ordinary present participle
 * शानच् spell alike (कुर्वाणः), and vidyut lists चानश् first. Where it offers
 * शानच् for the same lemma, case, number and gender, that is the reading.
 */
function ordinaryParticiple(a: Analysis | null, pool: Analysis[], spec?: PadaSpec): Analysis | null {
  if (!a || a.कृत् !== 'चानश्' || spec?.a?.includes('चानश्')) return a;
  return pool.find((x) => x.कृत् === 'शानच्' && x.lemma === a.lemma && x.विभक्ति === a.विभक्ति && x.वचन === a.वचन && x.लिङ्ग === a.लिङ्ग) ?? a;
}

/** An author's pada, resolved against what vidyut offered for that word. */
function resolveSpec(spec: PadaSpec, base: Analysis | null, pool: Analysis[]): { a: Analysis; source: Source } {
  if (spec.member) return { a: { type: 'member', lemma: spec.lemma ?? base?.lemma ?? spec.form ?? '' }, source: 'author' };
  if (!spec.a && !spec.lemma && base) return { a: base, source: 'vidyut' };
  // an author who corrects the analysis but names no lemma keeps vidyut's full
  // lemma, preverb and all (आगत्य: आगम्, not गम्)
  const lemma = spec.lemma ?? base?.lemma_full ?? base?.lemma ?? '';
  const want = parseA(spec.a ?? (base ? fmtA(base) : ''), lemma);
  if (!spec.a && base) Object.assign(want, { ...base, lemma });
  // An author who names a lemma and an analysis without a कृत् means a plain
  // word: दिक्षु as दिश्, not vidyut's प्रतिदिश् + क्विन्, whose short lemma is
  // also दिश्. A कृत्-bearing alternative is taken only when none other fits.
  const plain = (x: Analysis) => !!want.कृत् || !x.कृत्;
  // and one who names no voice means the active: जहृषाते is "they rejoiced",
  // not vidyut's first match, a passive. A passive is taken when it is named,
  // or when nothing else fits.
  const voiced = (xs: Analysis[]) => (want.प्रयोग ? xs : [...xs.filter((x) => !x.प्रयोग || x.प्रयोग === 'कर्तरि'), ...xs.filter((x) => x.प्रयोग && x.प्रयोग !== 'कर्तरि')]);
  const hit = (spec.lemma && spec.a ? voiced(pool).find((x) => plain(x) && agrees(x, want, lemma)) : undefined)
    ?? (spec.lemma && spec.a ? undefined : voiced(pool).find((x) => agrees(x, want, lemma)))
    // A lemma the author did not name is vidyut's top reading's, and that can
    // be a homograph of the stem meant (दिवम्: दिव, not दिव्): where it has no
    // such cell, the first reading that has it, under any lemma.
    ?? (spec.lemma ? undefined : voiced(pool).find((x) => agrees(x, want)));
  return hit ? { a: hit, source: 'pick' } : { a: want, source: 'author' };
}

export type Resolved = {
  id: string; snap: Snapshot;
  sections: { id: string; kind: string; lines: number[][]; words: OutWord[] }[];
  fixes: Record<FixKind, number>;
  words: number; padas: number;
  problems: string[];
};

/** `only`: resolve just these sections (an author's run of a long text), reading only their parts. */
/** The sections of the parts no author has read yet (read.yaml). */
export function draftSections(id: string): Set<string> {
  const d = draftParts(id);
  return new Set(d.size ? partsOf(readText(id)).filter((p) => d.has(p.id)).flatMap((p) => p.sections.map((x) => x.id)) : []);
}

/** `mending`: a chapter already read is being mended, so a word just put right stands by its reader's cut, as in a draft. */
export function resolveText(id: string, only?: Set<string>, mending = false): Resolved {
  const t = readText(id);
  const parts = only ? new Set(partsOf(t).filter((p) => p.sections.some((x) => only.has(x.id))).map((p) => p.id)) : undefined;
  const snap = readSnapshot(id, parts);
  if (!snap) throw new Error(`data/text-analyses/${id}/ missing or stale — run bun scripts/snapshot-text.ts ${id}`);
  const ov = readOverrides(id);
  const fixes: Record<FixKind, number> = { compound: 0, split: 0, pick: 0, supplied: 0, gloss: 0, note: 0 };
  const problems: string[] = correctionProblems(id);
  const draft = draftSections(id);
  let words = 0, padas = 0;
  const sections: Resolved['sections'] = [];
  const used = new Set<string>();

  const snapOf = new Map(snap.sections.map((x) => [x.id, x]));
  for (const s of t.sections) {
    if (only && !only.has(s.id)) continue;
    const ss = snapOf.get(s.id);
    if (!ss) { problems.push(`${s.id}: not in the snapshot — rerun snapshot-text.ts`); continue; }
    const ws = wordsOf(s);
    const keys = wordKeys(s);
    const sov = ov[s.id] ?? {};
    const out: OutWord[] = [];
    ws.forEach((w, wi) => {
      words++;
      const sw = ss.words[wi];
      const o = sov[keys[wi]];
      // in a chapter still being read, a misprint just mended stands by the reader's own cut until the snapshot is remade
      if (!sw || (sw.surface !== w.surface && !((mending || draft.has(s.id)) && o?.split))) { problems.push(`${s.id}/${w.surface}: the snapshot has ${sw?.surface ?? 'nothing'} here — rerun snapshot-text.ts`); return; }
      if (o) used.add(`${s.id}/${keys[wi]}`);
      const pool = sw.padas.flatMap((p) => p.alts.map(decodeA));
      const kinds = new Set<FixKind>();
      let resolved: { a: Analysis | null; source: Source; spec?: PadaSpec; form: string; alts: number }[];
      if (o?.split) {
        kinds.add(o.split.some((p) => p.member) ? 'compound' : 'split');
        resolved = o.split.map((spec) => {
          const known = spec.form ? snap.kosha?.[slp(spec.form).replace(/H$/, 's')] ?? [] : [];
          const all = [...known.map(decodeA), ...pool];
          const r = resolveSpec(spec, null, all);
          r.a = ordinaryParticiple(r.a, all, spec)!;
          if (r.source === 'author' && !spec.member) kinds.add('supplied');
          return { ...r, spec, form: spec.form ?? '', alts: 0 };
        });
      } else {
        resolved = sw.padas.map((p, pi) => {
          const alts = p.alts.map(decodeA);
          const spec = o?.fix?.[String(pi + 1)];
          const base = ordinaryParticiple(alts[0] ?? null, alts, spec);
          if (!spec) return { a: base, source: base ? ('vidyut' as Source) : ('none' as Source), form: pausal(p.slp1), alts: p.alts.length };
          const r = resolveSpec(spec, base, alts);
          r.a = ordinaryParticiple(r.a, alts, spec)!;
          if (spec.member) kinds.add('compound');
          else if (r.source === 'pick' && (spec.a || spec.lemma)) kinds.add('pick');
          else if (r.source === 'author') kinds.add('supplied');
          return { ...r, spec, form: spec.form ?? pausal(p.slp1), alts: p.alts.length };
        });
      }
      const outPadas: OutPada[] = resolved.map((r) => {
        padas++;
        const a = r.a && feminine(gerund(r.a, r.form), r.form);
        if (r.spec?.gloss) kinds.add('gloss');
        if (r.spec?.note) kinds.add('note');
        if (!a) {
          if (!draft.has(s.id)) problems.push(`${s.id}/${w.surface}: ${r.form} — vidyut has no analysis; split or fix it in overrides.yaml`);
          return { form: r.form, lemma: '', a: '', terms: [], gloss: null, glossBy: null, mw: null, source: 'none', alts: 0 };
        }
        const m = mwFor(snap.lexicon, a);
        // an indeclinable nobody glossed takes content/texts/particles.yaml, not MW's root homonym
        // and a personal pronoun takes content/texts/pronouns.yaml, not MW's note on the stem
        const particle = r.spec?.gloss ? undefined : fmtA(a) === 'अव्यय' ? PARTICLES[a.lemma_full ?? a.lemma] : pronounGloss(a);
        // a verb form nobody glossed shows its root's MW entry, which runs on
        // ("to do, make, perform, accomplish, cause, …" to the cut): keep the
        // first sense group, at most three senses ("to do, make, perform")
        const verbal = a.type === 'tinanta' || !!a.कृत्;
        const first = (g: string) => g.split(/;\s/)[0].split(/,\s/).slice(0, 3).join(', ').replace(/[,.\s…]+$/, '');
        /*
          …and any MW gloss loses what the dictionary meant for a reader of
          the entry, not of the line: a cross-reference after a colon ("to die,
          decease, : …") and an aside the cut left open ("thus, in this way,
          (it is not found in the old…" — 174 एवम्, before particles.yaml had it).
        */
        const clean = (g: string) => {
          let out = g.split(/\s*:\s/)[0];
          const open = out.lastIndexOf('(');
          if (open > out.lastIndexOf(')')) out = out.slice(0, open);
          return out.replace(/[,;.\s…:]+$/, '').trim() || g;
        };
        const mwGloss = m?.senses[0] ? clean(verbal ? first(m.senses[0]) : m.senses[0]) : null;
        // a common noun or adjective nobody glossed takes content/texts/lemmas.yaml:
        // MW's first sense of आत्मन् is "the breath", of भगवत् a compound's "like a vulva"
        const common = r.spec?.gloss || particle || verbal || fmtA(a) === 'अव्यय' ? undefined : LEMMAS[a.lemma_full ?? a.lemma];
        const gloss = r.spec?.gloss ?? particle ?? common ?? mwGloss ?? null;
        if (!gloss && !draft.has(s.id)) problems.push(`${s.id}/${w.surface}: ${r.form} (${a.lemma}) — no MW entry and no gloss; add gloss: in overrides.yaml`);
        return {
          form: wholePronoun(r.form, a), lemma: a.lemma_full ?? a.lemma, a: fmtA(a), terms: termsOf(a),
          ...(a.type === 'member' ? { member: true } : {}),
          gloss, glossBy: r.spec?.gloss || particle || common ? 'author' : m ? 'mw' : null,
          mw: m ? { key: m.key, url: m.url ?? mwUrl(m.key), ...verbalSenses(m, verbal) } : null,
          ...(r.spec?.note ? { note: r.spec.note } : {}),
          source: r.source, alts: r.alts, ...(o?.carried ? { carried: true } : {}),
          _a: a
        } as OutPada & { _a: Analysis };
      });
      if (o?.note) kinds.add('note');
      if (!o?.carried) for (const k of kinds) fixes[k]++;
      const pr = s.printed?.[wi];
      out.push({
        surface: w.surface, padas: outPadas, ...(o?.note ? { note: o.note } : {}),
        ...(pr ? { printed: pr.word, ...(pr.note ? { printedNote: pr.note } : {}) } : {})
      });
    });
    const lines = linesOf(s).map((_, li) => ws.map((w, i) => (w.line === li ? i : -1)).filter((i) => i >= 0));
    sections.push({ id: s.id, kind: s.kind ?? 'prose', lines, words: out });
  }
  for (const [sid, sec] of Object.entries(ov))
    if (!only || only.has(sid)) for (const k of Object.keys(sec ?? {}))
      if (!used.has(`${sid}/${k}`)) problems.push(`overrides.yaml: ${sid}/${k} names no word of the text`);
  return { id, snap, sections, fixes, words, padas, problems };
}

// ── paradigms, from the committed WASM ─────────────────────────────────────
export const VIB = ['Prathama', 'Dvitiya', 'Trtiya', 'Caturthi', 'Panchami', 'Sasthi', 'Saptami', 'Sambodhana'];
export const VIB_D = ['प्रथमा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'सम्बोधन'];
export const VAC = ['Eka', 'Dvi', 'Bahu'];
export const VAC_D = ['एकवचन', 'द्विवचन', 'बहुवचन'];
export const PUR = ['Prathama', 'Madhyama', 'Uttama'];
export const PUR_D = ['प्रथमपुरुष', 'मध्यमपुरुष', 'उत्तमपुरुष'];
export const LING: Record<string, string> = { 'पुंलिङ्ग': 'Pum', 'स्त्रीलिङ्ग': 'Stri', 'नपुंसकलिङ्ग': 'Napumsaka' };
export const LAK: Record<string, string> = {
  'लट्': 'Lat', 'लङ्': 'Lan', 'लिट्': 'Lit', 'लुट्': 'Lut', 'लृट्': 'Lrt', 'लोट्': 'Lot',
  'विधिलिङ्': 'VidhiLin', 'आशीर्लिङ्': 'AshirLin', 'लुङ्': 'Lun', 'लृङ्': 'Lrn'
};
const LAK_EN: Record<string, string> = {
  'लट्': 'present', 'लङ्': 'imperfect', 'लिट्': 'perfect', 'लुट्': 'periphrastic future', 'लृट्': 'future',
  'लृङ्': 'conditional', 'लोट्': 'imperative', 'विधिलिङ्': 'optative', 'आशीर्लिङ्': 'benedictive', 'लुङ्': 'aorist'
};
export const GANA: Record<string, string> = {
  'भ्वादि': 'Bhvadi', 'अदादि': 'Adadi', 'जुहोत्यादि': 'Juhotyadi', 'दिवादि': 'Divadi', 'स्वादि': 'Svadi',
  'तुदादि': 'Tudadi', 'रुधादि': 'Rudhadi', 'तनादि': 'Tanadi', 'क्र्यादि': 'Kryadi', 'चुरादि': 'Curadi'
};
export type Table = { stem: string; lakara: string | null; kind: string; colHeads: string[]; rowHeads: string[]; rows: string[][] };

export async function loadVidyut() {
  const quiet = console.error;
  console.error = () => {};
  const raw = await import(WASM_DIR + 'vidyut_prakriya.js');
  await raw.default({ module_or_path: await Bun.file(WASM_DIR + 'vidyut_prakriya_bg.wasm').arrayBuffer() });
  const v = mendSubantas(raw.Vidyut.init());
  console.error = quiet;
  return v;
}
export const bare = (f: string) => f.replace(/ं$/, 'म्').replace(/ः$/, 'स्');

function paradigms(v: any, r: Resolved): Record<string, Table> {
  const tables: Record<string, Table> = {};
  const deriveNoun = (lemma: string, lg: string): string[][] | null => {
    const s = slp(lemma);
    // a feminine in -ā/-ī is ṅyāp-derived (धात्री, not *धात्रीः): nyap first
    const cands = /[AI]$/.test(s) && s.length > 2 ? [{ nyap: s }, { basic: s }] : [{ basic: s }];
    const grids = cands.map((pr) =>
      VIB.map((vb) => VAC.map((vc) => {
        try { return deva(v.deriveSubantas({ pratipadika: pr, linga: LING[lg] ?? 'Pum', vibhakti: vb, vacana: vc })[0]?.text ?? ''); } catch { return ''; }
      }))
    );
    return grids.find((g) => g.flat().some(Boolean)) ?? null;
  };
  for (const sec of r.sections)
    for (const w of sec.words)
      for (const p of w.padas as (OutPada & { _a?: Analysis })[]) {
        const a = p._a;
        delete p._a;
        if (!a) continue;
        try {
          if (a.type === 'subanta' && a.विभक्ति && a.वचन && a.कृत् && a.stem !== 'basic' && a.aupadeshika && a.गण && GANA[a.गण]) {
            /*
              A participle (प्रमाद्यन्तम्, गच्छन्, कृतम्) is declined as root +
              affix: its lemma is the root, and the root declined as a noun is
              not its table. vidyut takes the kṛdanta itself — root, gaṇa,
              preverbs, affix — as the stem, the same as for a verb's own table.
            */
            const lg = a.लिङ्ग ?? 'पुंलिङ्ग';
            const prefixes = (a.उपसर्ग ?? []).map((u) => (u === 'आङ्' ? 'AN' : slp(u)));
            const sanadi = (a.सनादि ?? []).map((x) => slp(x));
            const krt = slp(a.कृत्.replace(/ँ/g, ''));
            const extra: Record<string, string> = {};
            if (a.लकार && LAK[a.लकार]) extra.lakara = LAK[a.लकार];
            if (a.प्रयोग === 'कर्मणि') extra.prayoga = 'Karmani';
            const key = ['krt', a.aupadeshika, a.गण, ...prefixes, ...sanadi, krt, extra.lakara ?? '', extra.prayoga ?? '', lg].join('|');
            if (!(key in tables)) {
              const pratipadika = { krdanta: { dhatu: { aupadeshika: a.aupadeshika, gana: GANA[a.गण], sanadi, prefixes }, krt, ...extra } };
              const rows = VIB.map((vb) => VAC.map((vc) => {
                try {
                  const res = v.deriveSubantas({ pratipadika, linga: LING[lg] ?? 'Pum', vibhakti: vb, vacana: vc });
                  return [...new Set(res.map((x: any) => deva(x.text)))].join(' / ');
                } catch { return ''; }
              }));
              const stem = [...(a.उपसर्ग ?? []), a.lemma, ...(a.सनादि ?? []), a.कृत्].join(' + ');
              if (rows.flat().some(Boolean))
                tables[key] = { stem, lakara: null, kind: 'participle', colHeads: VAC_D, rowHeads: VIB_D, rows };
            }
            if (tables[key]) {
              const row = VIB_D.indexOf(a.विभक्ति), col = VAC_D.indexOf(a.वचन);
              const cell = tables[key].rows[row]?.[col] ?? '';
              if (cell.split(' / ').some((c) => bare(c) === bare(p.form) || c.replace(/ः$/, '') === p.form)) p.para = { key, row, col };
            }
          } else if (a.type === 'subanta' && a.विभक्ति && a.वचन && !(a.कृत् && a.stem !== 'basic' && !a.lemma_full && a.aupadeshika)) {
            const lg = a.लिङ्ग ?? 'पुंलिङ्ग';
            const key = `${a.lemma}|${lg}`;
            if (!(key in tables)) {
              const rows = deriveNoun(a.lemma, lg);
              if (rows) tables[key] = { stem: a.lemma, lakara: null, kind: 'declension', colHeads: VAC_D, rowHeads: VIB_D, rows };
            }
            if (tables[key]) {
              const row = VIB_D.indexOf(a.विभक्ति), col = VAC_D.indexOf(a.वचन);
              // a lit cell that is not the word means the stem is not this word's: no table
              const cell = tables[key].rows[row]?.[col] ?? '';
              if (bare(cell) === bare(p.form) || cell.replace(/ः$/, '') === p.form) p.para = { key, row, col };
            }
          } else if (a.type === 'tinanta' && a.aupadeshika && a.गण && GANA[a.गण] && a.लकार && LAK[a.लकार] && a.पुरुष && a.वचन) {
            const pada = a.पद === 'आत्मनेपद' ? 'Atmanepada' : 'Parasmaipada';
            /*
              The word's own verb: its preverbs, its derived stem, its voice. The
              bare root's grid lit अगात् for निरगात्, ययौ for प्रययौ — a cell that
              is not the word (scripts/check-paradigm-lit.ts).
            */
            const prefixes = (a.उपसर्ग ?? []).map((u) => (u === 'आङ्' ? 'AN' : slp(u)));
            const sanadi = (a.सनादि ?? []).map((x) => slp(x));
            const prayoga = a.प्रयोग === 'कर्मणि' ? 'Karmani' : a.प्रयोग === 'भावे' ? 'Bhave' : 'Kartari';
            const key = [a.aupadeshika, a.गण, a.लकार, pada, ...prefixes, ...sanadi, prayoga].join('|');
            if (!(key in tables)) {
              const rows = PUR.map((pu) => VAC.map((vc) => {
                try {
                  const res = v.deriveTinantas({
                    dhatu: { aupadeshika: a.aupadeshika, gana: GANA[a.गण!], sanadi, prefixes },
                    lakara: LAK[a.लकार!], prayoga, purusha: pu, vacana: vc, pada, skip_at_agama: false
                  });
                  // every correct form (ब्रूहि / ब्रूतात्), so the word is in its cell
                  return [...new Set(res.map((x: any) => deva(x.text)))].join(' / ');
                } catch { return ''; }
              }));
              const stem = [...(a.उपसर्ग ?? []), a.lemma, ...(a.सनादि ?? [])].join(' + ');
              if (rows.flat().some(Boolean))
                tables[key] = { stem, lakara: a.लकार, kind: LAK_EN[a.लकार] ?? '', colHeads: VAC_D, rowHeads: PUR_D, rows };
            }
            if (tables[key]) {
              const row = PUR_D.indexOf(a.पुरुष), col = VAC_D.indexOf(a.वचन);
              const cell = tables[key].rows[row]?.[col] ?? '';
              if (cell.split(' / ').some((c) => bare(c) === bare(p.form))) p.para = { key, row, col };
            }
          }
        } catch { /* no table for this word */ }
      }
  return tables;
}

export function report(r: Resolved): string {
  const per = (n: number) => ((100 * n) / r.words).toFixed(0);
  const f = r.fixes;
  return [
    `${r.id}: ${r.words} words, ${r.padas} padas`,
    `  words fixed, by kind (a word can need more than one), per 100 words:`,
    `    compound members marked / rejoined   ${String(f.compound).padStart(3)}  (${per(f.compound)})`,
    `    other segmentation                   ${String(f.split).padStart(3)}  (${per(f.split)})`,
    `    analysis picked from vidyut's list   ${String(f.pick).padStart(3)}  (${per(f.pick)})`,
    `    analysis supplied (not in the list)  ${String(f.supplied).padStart(3)}  (${per(f.supplied)})`,
    `    gloss given in context               ${String(f.gloss).padStart(3)}  (${per(f.gloss)})`,
    `    notes                                ${String(f.note).padStart(3)}  (${per(f.note)})`
  ].join('\n');
}

if (import.meta.main) {
  const only = process.argv.includes('--report');
  const at = process.argv.indexOf('--text'), one = at < 0 ? undefined : process.argv[at + 1];
  if (at >= 0 && !textIds().includes(one!)) { console.error(`no such text: ${one}`); process.exit(1); }
  const v = only ? null : await loadVidyut();
  const index: any[] = [];
  let bad = 0;
  if (!only) fs.mkdirSync(OUT, { recursive: true });
  for (const id of one ? [one] : textIds()) {
    const held = heldBack(id);
    if (held !== null && !only && !one && !process.env.HELD) {
      fs.rmSync(path.join(OUT, id), { recursive: true, force: true });
      console.log(`${id}: held back — ${held}`);
      continue;
    }
    const r = resolveText(id);
    console.log(report(r));
    for (const p of r.problems) console.log(`  ! ${p}`);
    bad += r.problems.length;
    if (only) continue;
    const t = readText(id);
    const tables = paradigms(v, r);
    const lit = r.sections.flatMap((s) => s.words.flatMap((w) => w.padas)).filter((p) => p.para).length;
    console.log(`  ${Object.keys(tables).length} paradigm tables, ${lit} of ${r.padas} padas lit in one`);
    const parts = partsOf(t);
    const dir = path.join(OUT, id);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    /*
      A published translation of the text, where one is free to set under it
      (content/texts/<id>/translation.yaml — the Kaṭha's is Hume's, 1921):
      each section's English, and who made it, for the credit line. The reader
      hides it until asked for in recall, as it does the graded readings'.
    */
    const trFile = path.join(process.cwd(), 'content/texts', id, 'translation.yaml');
    const tr: any = fs.existsSync(trFile) ? parseYaml(fs.readFileSync(trFile, 'utf-8')) ?? {} : {};
    /*
      The site's own translation (translation.ours.yaml), the Bhāgavata's:
      made from the Sanskrit, close to it, words it lacks in brackets, with a
      note where the commentator it was read with settles a point. Beside a
      published one it would fill only the sections that one leaves empty;
      it carries its own credit line.
    */
    const oursIn = (tid: string): any => {
      const f = path.join(process.cwd(), 'content/texts', tid, 'translation.ours.yaml');
      return fs.existsSync(f) ? parseYaml(fs.readFileSync(f, 'utf-8')) ?? {} : {};
    };
    // a selection from a whole text (the condensed books) reads the whole text's
    // translation by section id: its file says `from: <text id>` (or a list of them, for the
    // Mahābhārata's parvans), and gives only the verses the whole text does not have. A verse
    // quoted twice ("#2") has the one translation
    const oursHere = oursIn(id);
    const ours: any = oursHere.from ? Object.assign({}, ...[oursHere.from].flat().map((x: any) => oursIn(String(x))), oursHere) : oursHere;
    const oursOf = (sid: string): any => (tr[sid] === undefined && sid !== 'source' ? ours[sid] ?? (oursHere.from ? ours[sid.replace(/#\d+$/, '')] : undefined) : undefined);
    // Hume prints who speaks a verse in brackets before it ("[Death:]"), and
    // so does the page: the Kaṭha is a dialogue, and its Sanskrit names no
    // speaker
    const original = (e: any): string | undefined =>
      typeof e === 'string' ? e : e?.text ? (e.speaker ? `${e.speaker}\n${e.text}` : e.text) : undefined;
    /*
      A translation may also be MODERNIZED: the translator's sense in plain
      present-day English (`modern`, `speakerModern`), his own wording kept
      beside it (`text`). The page shows the modern one and offers the
      original under it, so the adaptation can always be checked.
    */
    const modern = (e: any): string | undefined =>
      e?.modern ? ((e.speakerModern ?? e.speaker) ? `${e.speakerModern ?? e.speaker}\n${e.modern}` : e.modern) : undefined;
    /*
      A translator who renders two verses in one sentence: the sentence goes
      under the first, and the second's entry reads "(with <first id>)". It
      gets no translation of its own, only a pointer to where it is.
    */
    const withOf = (sid: string): string | undefined => String(tr[sid]?.text ?? '').match(/^\(with (\S+)\)\s*$/)?.[1];
    const translationOf = (sid: string): string | undefined =>
      oursOf(sid) ? String(oursOf(sid).text) : withOf(sid) ? undefined : tr[sid]?.modern ? String(tr[sid].modern) : original(tr[sid]);
    /* who speaks, kept apart so the page can set it as a label (only a
       modernized entry: an unmodernized one shows the translator's own form) */
    const speakerOf = (sid: string): string | undefined => {
      const e = tr[sid];
      const who = e?.modern ? (e.speakerModern ?? e.speaker) : undefined;
      return who ? String(who).replace(/^\[|\]$/g, '').replace(/[.:]+$/, '').trim() : undefined;
    };
    const originalOf = (sid: string): string | undefined => (modern(tr[sid]) ? original(tr[sid]) : undefined);
    const adapted = Object.entries(tr).some(([k, e]) => k !== 'source' && (e as any)?.modern);
    const drafts = draftParts(id);
    const meta = { id, title: t.title, title_en: t.title_en, work: t.work, place: t.place, source: t.source, credit: CREDIT + textCredit((t.source as any)?.licence),
      ...(tr.source ? { translation: { ...tr.source, ...(adapted ? { adapted: true } : {}) } } : {}),
      ...(ours.source ? { translationOurs: ours.source } : {}), parts: [] as any[] };
    for (const part of parts) {
      const ids = new Set(part.sections.map((x) => x.id));
      const secs = r.sections.filter((x) => ids.has(x.id)).map((x) => {
        const en = translationOf(x.id);
        const orig = withOf(x.id) ? undefined : originalOf(x.id);
        const w = withOf(x.id);
        const at = r.sections.findIndex((y) => y.id === x.id);
        const joined = w ? { translationWith: { id: w, above: r.sections[at - 1]?.id === w || withOf(r.sections[at - 1]?.id ?? '') === w } } : {};
        const own = oursOf(x.id);
        const mine = own ? { translationOurs: true, ...(own.note ? { translationNote: String(own.note) } : {}) } : {};
        return { ...x, ...mine, text: linesOf(t.sections.find((y) => y.id === x.id)!), ...(en ? { translation: en } : {}), ...(orig ? { translationOriginal: orig } : {}), ...(speakerOf(x.id) ? { translationSpeaker: speakerOf(x.id) } : {}), ...joined };
      });
      // only the tables this part's words light
      const keys = new Set(secs.flatMap((x) => x.words.flatMap((w) => w.padas.map((p) => (p as any).para?.key).filter(Boolean))));
      const used = Object.fromEntries(Object.entries(tables).filter(([k]) => keys.has(k)));
      fs.writeFileSync(path.join(dir, partFile(part.id)), JSON.stringify({ id, part: part.id, sections: secs, paradigms: used }));
      meta.parts.push({ id: part.id, ...(part.title ? { title: part.title } : {}), file: partFile(part.id), sections: secs.map((x) => x.id), words: secs.reduce((n, x) => n + x.words.length, 0), ...(drafts.has(part.id) ? { draft: true } : {}) });
    }
    // the contents below the parts, where the text has one (stories.yaml)
    const told = readStories(id);
    if (told) (meta as any).stories = resolveStories(id, told, meta.parts);
    fs.writeFileSync(path.join(dir, 'index.json'), JSON.stringify(meta));
    fs.rmSync(path.join(OUT, `${id}.json`), { force: true }); // the single file of before
    // the books of a long text (its kāṇḍas, skandhas, tantras), for the shelf: the
    // parts share a number before the dot, and the first is named for its book
    const byBook = new Map<string, { n: string; title: string; part: string; parts: number }>();
    for (const p of parts) {
      const n = String(p.id).split('.')[0];
      const b = byBook.get(n);
      if (b) b.parts++;
      else byBook.set(n, { n, title: String(p.title ?? '').split(' · ')[0], part: String(p.id), parts: 1 });
    }
    const books = byBook.size > 1 && byBook.size < parts.length ? [...byBook.values()] : undefined;
    index.push({ id, title: t.title, title_en: t.title_en, work: t.work, place: t.place, sections: r.sections.length, verses: r.sections.filter((s) => !/x(#\d+)?$/.test(s.id)).length, words: r.words, parts: parts.length, ...(told ? { stories: told.length } : {}), ...(books ? { books } : {}) });
  }
  if (!only && !one) {
    fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index));
    console.log(`Wrote ${index.length} text(s) → static/data/texts/`);
  }
  if (bad) console.log(`${bad} problem(s) — bun run check fails on these (check-texts.ts)`);
}
