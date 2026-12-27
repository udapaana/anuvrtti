#!/usr/bin/env bun
/**
 * Build the graded-reader payload from content/readings/*.yaml.
 *
 * Ported from vidvat/grammar/src/build_reader_json.py. Emits:
 *   chapters[] — the topics: id and title, without their readings
 *   sequence[] — every reading once: the path first, then by `segment`
 *
 *   → static/data/readings.json
 */
import { markFirsts } from './lib/patterns';
import * as fs from 'fs';
import * as path from 'path';
import { parse as parseYaml } from 'yaml';
import { formationIndex, LAKARAS } from './lib/formation';
import { parseGrid, isRectangular } from '../src/lib/reader/paradigm';
import { deaccent } from '../src/lib/usage/normalize';
import { samhitaOf } from './lib/sandhi';
import { WORD_TYPES, KARAKA, SENSE_ROLE, SANADI, typeOf } from '../src/lib/usage/schema';
import {
  SARVANAMA_BHEDA, SANKHYA_BHEDA, KRT_PRAYOGA, TADDHITA_ARTHA, AVYAYA_BHEDA,
  KRT_LINGA, TADDHITA_LINGA, KTA_VOICE
} from '../src/lib/usage/lexical';

const READINGS_DIR = path.join(process.cwd(), 'content/readings');
const SYLLABUS = path.join(READINGS_DIR, '_syllabus.yaml');
const PATH_FILE = path.join(process.cwd(), 'content/path.yaml');
const OUTPUT = path.join(process.cwd(), 'static/data/readings.json');

/** `tale` is the passage of a whole text that a stage leads to, offered after its last page. */
type PathTale = { text: string; part: string; from: string; title: string; note: string };
type PathStage = { title: string; note: string; work?: string; teaches: string[]; readings: { id: string; for: string }[]; tale?: PathTale };
function pathStages(): PathStage[] {
  if (!fs.existsSync(PATH_FILE)) return [];
  return (parseYaml(fs.readFileSync(PATH_FILE, 'utf-8')) as any)?.stages ?? [];
}

/** Chapter ids in syllabus order — the intended pedagogical sequence. */
function syllabusOrder(): string[] {
  if (!fs.existsSync(SYLLABUS)) return [];
  const syl = parseYaml(fs.readFileSync(SYLLABUS, 'utf-8')) as any;
  return (syl.chapters ?? []).map((c: any) => c.id);
}

function chapterTitles(): Record<string, string> {
  if (!fs.existsSync(SYLLABUS)) return {};
  const syl = parseYaml(fs.readFileSync(SYLLABUS, 'utf-8')) as any;
  const titles: Record<string, string> = {};
  for (const c of syl.chapters ?? []) titles[c.id] = c.title;
  return titles;
}

/**
 * Which chapters are a SOURCE (a handful of verses picked out of a real text)
 * rather than a graded grammar chapter — "kind:attested" on the chapter's own
 * `note`, the one place this is already said in prose — and, for the two
 * sources that also have a whole-text twin on content/texts/, which one.
 *
 * Read by the reader to put sources in their own list instead of mixed into
 * the graded chapters, and to link a source straight to its full text instead
 * of showing it twice. See "sources" in docs/ARCHITECTURE.md.
 */
function chapterMeta(): Record<string, { attested: boolean; textId?: string }> {
  if (!fs.existsSync(SYLLABUS)) return {};
  const syl = parseYaml(fs.readFileSync(SYLLABUS, 'utf-8')) as any;
  const meta: Record<string, { attested: boolean; textId?: string }> = {};
  for (const c of syl.chapters ?? []) {
    meta[c.id] = { attested: /^kind:attested\b/.test(String(c.note ?? '')), textId: c.text_id };
  }
  return meta;
}

/**
 * Length bucket — the axis SPLIT OUT from `segment`.
 *
 * `segment` used to carry difficulty and length at once, which forced long
 * passages late: long read as hard. But the two are not correlated. A 40-word
 * narrative using only owned grammar is easier per-word than a 6-word sentence
 * with a णमुल् in it — it is merely longer. Collapsing them meant consolidation
 * passages (the cheapest way to build recurrence, since most words need light
 * glossing rather than full note apparatus) could not sit at the tier whose
 * grammar they consolidate.
 *
 * Split, difficulty ratchets BETWEEN tiers and length breathes WITHIN them:
 * short readings introduce a tier's new rules, then a passage at the SAME tier
 * reuses them at volume.
 *
 * Derived, not authored — it is a fact about the sentence, and hand-maintained
 * copies of derivable facts go stale. An author may still pin `length:`
 * explicitly (e.g. a dense verse that reads longer than its word count).
 * Counted in words rather than characters so it doesn't track script or sandhi.
 */
function lengthOf(r: any): 'short' | 'passage' | 'long' {
  if (r.length === 'short' || r.length === 'passage' || r.length === 'long') return r.length;
  const words = String(r.sentence ?? '')
    .replace(/[।॥]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  if (words <= 8) return 'short';
  if (words <= 25) return 'passage';
  return 'long';
}

/**
 * Quiz data for the reader's rail: tapping a word asks what it is before
 * showing the gloss.
 *
 * Derived rather than authored. The answer is already in the word's `term`
 * tags — a विभक्ति name or a लकार name — and the distractors are the other
 * members of that same closed set. 1,418 of ~2,000 words carry one; the rest
 * (indeclinables, compounds, bare stems) get no question and the rail shows
 * their gloss directly.
 *
 * Distractors are picked deterministically from the word's own form so the
 * options do not reshuffle on every rebuild, which would make the corpus diff
 * churn for no reason.
 */
const VIBHAKTI = ['प्रथमा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'सम्बोधन'];
const PRAYOGA = ['कर्तरि', 'कर्मणि', 'भावे'];
/*
  Read off the schema rather than restated, because these two exist only to
  answer "has the author already said this?" — and a hand-copied list that
  drifts from the schema answers it wrongly and silently, overwriting an
  authored tag with a derived one.
*/
const dimValues = (typeId: string, dim: string) =>
  new Set(
    WORD_TYPES.find((t) => t.id === typeId)?.dimensions.find((d) => d.name === dim)?.values ?? []
  );
const ARTHA_SET = dimValues('taddhita', 'अर्थ');
const KRT_SET = dimValues('kridanta', 'कृत्');
const AVYAYA_BHEDA_SET = dimValues('avyaya', 'अव्यय-भेद');
const UPASARGA_SET = new Set([
  'प्र', 'परा', 'अप', 'सम्', 'अनु', 'अव', 'निस्', 'निर्', 'दुस्', 'दुर्', 'वि',
  'आङ्', 'नि', 'अधि', 'अपि', 'अति', 'सु', 'उद्', 'अभि', 'प्रति', 'परि', 'उप'
]);
const LAKARA = ['लट्', 'लङ्', 'लिट्', 'लृट्', 'लोट्', 'विधिलिङ्', 'लुङ्'];
const ROLES = ['कर्तृ', 'कर्मन्', 'करण', 'सम्प्रदान', 'अपादान', 'अधिकरण'];

/**
 * Which विभक्तिs a surface form can actually be, derived by vidyut in
 * scripts/build-quiz.ts rather than read off hand-written tags.
 *
 * The tags were wrong for this purpose: वनम् is प्रथमा AND द्वितीया — every
 * neuter is — and asking for one marks the other wrong. Worse, the tags
 * disagreed with each other (फलम् asked as प्रथमा in ex182 and द्वितीया in
 * ex008). vidyut enumerates every cell that produces a form, so "does this form
 * determine its case?" becomes a fact rather than a guess.
 */
type Cells = Record<
  string,
  { linga: string | null; vibhaktis: string[]; cells?: Array<[string, string]> }
>;
let CELLS: Cells = {};
{
  const p = path.join(process.cwd(), 'static/data/quiz-cells.json');
  if (fs.existsSync(p)) CELLS = JSON.parse(fs.readFileSync(p, 'utf-8'));
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Distractors picked deterministically so options do not reshuffle per build. */
function distractors(ans: string, pool: string[], seed: number, n = 3): string[] {
  const others = pool.filter((x) => x !== ans);
  const picks: string[] = [];
  for (let i = 0; i < n && others.length; i++) {
    picks.push(others.splice((seed + i * 7) % others.length, 1)[0]);
  }
  return picks;
}

/**
 * The phrase a word sits in — its immediate neighbours in the sentence.
 *
 * When the form alone cannot settle the case, the sentence can, and the quiz
 * should show enough of it to make the question answerable. वनम् गच्छति is
 * द्वितीया; वनम् शोभते is प्रथमा — and the reader can tell, given the verb.
 */
function phraseAround(sentence: string, form: string): string | null {
  const toks = String(sentence ?? '')
    .replace(/[।॥]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const i = toks.findIndex((t) => t.replace(/[,;—"“”?!]/g, '') === form);
  if (i === -1) return null;
  return toks.slice(Math.max(0, i - 1), Math.min(toks.length, i + 3)).join(' ');
}

/**
 * The प्रयोग index, read back so a word can carry the features nobody authored.
 *
 * 95% of nouns have no वचन and 96% of verbs no पुरुष, and the reader's rail can
 * only show tags that exist — सभाम् displays as "कर्मन् · द्वितीया" with the
 * number missing. The index already resolved those cells; this attaches the
 * answer to the word.
 *
 * Deliberately NOT written back into the YAML. A derived value copied into the
 * source goes stale the moment a reading is edited, and the corpus already
 * carries one round of that. It lives on the built word, marked `derived`, so
 * the rail can show it differently from what an author asserted.
 */
let USAGE: Record<string, string> = {};
let PADAS: Record<string, string> = {};
let LINGAS: Record<string, string> = {};
/*
  Gender for a participle, keyed (lemma|form) rather than by stem.

  LINGAS answers "what gender is this stem", which is the right question for a
  noun and the wrong one for a कृदन्त: गच्छन् is masculine, feminine and neuter
  by turns, because it agrees with what it describes. So the gender belongs to
  the occurrence, and this map — built by declining the derived participle stem
  and matching the attested form — is what carries it.
*/
let KRT_LINGAS: Record<string, string> = {};
let FORM_LINGAS: Record<string, string> = {};
let LEMMA_CELLS: Record<string, Array<[string, string]>> = {};
{
  const p = path.join(process.cwd(), 'static/data/lemma-cells.json');
  if (fs.existsSync(p)) LEMMA_CELLS = JSON.parse(fs.readFileSync(p, 'utf-8'));
}
/*
  The कृत् affix, where the author wrote none.

  91 कृदन्त carried the bare `कृदन्त` marker and nothing else, and the affix is
  what everything else hangs off — प्रयोग comes from it, and without it there is
  no stem to decline and so no लिङ्ग, विभक्ति or वचन either. build-quiz derives
  all twenty-six from the root and keeps the answer only when exactly one fits.
*/
let KRTS: Record<string, string> = {};
let GANAS: Record<string, [string, string?]> = {};
// stem → (विभक्ति|वचन) → form, from the vidyut-built paradigm grids. This is what
// a PRODUCTION quiz needs: given a cell, the form that fills it, plus the other
// cells' forms as distractors.
let PARADIGM: Record<string, Record<string, string>> = {};
{
  const p = path.join(process.cwd(), 'static/data/usage.json');
  if (fs.existsSync(p)) {
    const u = JSON.parse(fs.readFileSync(p, 'utf-8'));
    USAGE = u.cells ?? {};
    PADAS = u.padas ?? {};
    LINGAS = u.lingas ?? {};
    KRT_LINGAS = u.krtLingas ?? {};
    FORM_LINGAS = u.formLingas ?? {};

    KRTS = u.krts ?? {};
    GANAS = u.ganas ?? {};
    const sub = (u.sections ?? []).find((s: any) => s.kind === 'subanta');
    for (const e of sub?.entries ?? []) {
      const cellForm: Record<string, string> = {};
      for (const [cell, arr] of Object.entries(e.grid ?? {})) {
        const f = (arr as any[])[0]?.form;
        if (f) cellForm[cell] = f;
      }
      if (Object.keys(cellForm).length) PARADIGM[e.subject] = cellForm;
    }
  }
}
// The tiṅanta form → parse index (built by build-quiz from vidyut generation):
// root|form → {लकार, पुरुष, वचन, पद}. A verb form gets its full parse here with
// no authoring — the लकार included — because vidyut GENERATES every cell and the
// build records only the features every producing cell agrees on.
let TIN: Record<string, Record<string, string>> = {};
{
  const p = path.join(process.cwd(), 'static/data/tin-forms.json');
  if (fs.existsSync(p)) TIN = JSON.parse(fs.readFileSync(p, 'utf-8'));
}
const LAKARA_SET = new Set(['लट्', 'लङ्', 'लिट्', 'लुट्', 'लृट्', 'लोट्', 'लिङ्', 'विधिलिङ्', 'आशीर्लिङ्', 'लुङ्', 'लृङ्']);

/** Row values that name a पुरुष rather than a विभक्ति — i.e. the word is a verb. */
const PURUSHA_ROWS = new Set(['प्रथमपुरुष', 'मध्यमपुरुष', 'उत्तमपुरुष']);

const VACANA_SET = new Set(['एकवचन', 'द्विवचन', 'बहुवचन']);
const PURUSHA_SET = new Set(['प्रथमपुरुष', 'मध्यमपुरुष', 'उत्तमपुरुष']);

/**
 * What the index settles for this word, minus whatever the author already said.
 *
 * Only unambiguous cells count. फलम् is प्रथमा *and* द्वितीया and मातुः is
 * पञ्चमी *and* षष्ठी — asserting one would be the same error the quiz made.
 */
const PADA_SET = new Set(['परस्मैपद', 'आत्मनेपद']);
const GANA_SET = new Set(['भ्वादि', 'अदादि', 'जुहोत्यादि', 'दिवादि', 'स्वादि', 'तुदादि', 'रुधादि', 'तनादि', 'क्र्यादि', 'चुरादि']);
/*
  Several roots can share a spelling, and the form says which is meant. The
  dhātu table, keyed by the spelling alone, can hold only one of them.
*/
const VIKARANA_BY_GANA: Record<string, string> = {
  'भ्वादि': 'शप्', 'अदादि': '', 'जुहोत्यादि': '', 'दिवादि': 'श्यन्', 'स्वादि': 'श्नु', 'तुदादि': 'श',
  'रुधादि': 'श्नम्', 'तनादि': 'उ', 'क्र्यादि': 'श्ना', 'चुरादि': 'णिच्'
};
const GANA_BY_FORM: [root: string, form: RegExp, gana: string[]][] = [
  ['नद्', /^नदन्|^नदत्/, ['भ्वादि', 'शप्']],
  ['वृ', /^वरय/, ['चुरादि', 'णिच्']],          // वर ईप्सायाम्, "choose"; वृञ् gives वृणोति, वरीतुम्
  ['दा', /यच्छ/, ['भ्वादि', 'शप्']],          // दाण्, 7.3.78; डुदाञ् gives ददाति
  ['इष्', /प्रेष/, ['दिवादि', 'श्यन्']],         // इष गतौ, "send"; इषु इच्छायाम् gives इच्छति
  ['विद्', /विद्य(ते|न्ते|ेत|मान)/, ['दिवादि', 'श्यन्']], // विद सत्तायाम्, "there is"; विद ज्ञाने gives वेत्ति
  ['युज्', /यु(क्त|ज्य|ञ्ज|ङ्क्)|योक्|योज्य/, ['रुधादि', 'श्नम्']], // युजिर् योगे
  ['मुच्', /./, ['तुदादि', 'श']],             // मुचॢ मोक्षणे: मुञ्चति
  ['भिद्', /./, ['रुधादि', 'श्नम्']],          // भिदिर् विदारणे: भिनत्ति
  ['तप्', /तप्त/, ['भ्वादि', 'शप्']],           // तप सन्तापे, "burn"; the दिवादि तप is "be lord"
  ['श्लिष्', /श्लिषन्/, ['दिवादि']],          // the poet's form, without the श्यन् of श्लिष्यन्
  ['अस्', /न्यस्त|न्यस्य/, ['दिवादि', 'श्यन्']],         // असु क्षेपणे, "throw"; अस भुवि gives अस्ति
  ['धृ', /^ध्रियमाणे/, ['तुदादि', 'श']],      // धृङ् अवस्थाने, "hold out, live"; धृञ् is भ्वादि
  ['दॄ', /दीर्य/, ['क्र्यादि']],                  // दॄ विदारणे, "tear"; दॄ भये is भ्वादि
  ['क्षि', /^क्षीण/, ['भ्वादि']],               // क्षि क्षये, "waste away"; the others are "hurt" and "dwell"
  ['मृज्', /./, ['अदादि']],                    // मृजू शुद्धौ: मार्ष्टि
  ['दिव्', /दीव्य|देवितु/, ['दिवादि', 'श्यन्']], // दिवु क्रीडा…, "play at dice"; the चुरादि दिव् gives देवयति
  ['मन्त्र्', /मन्त्र्य/, ['चुरादि', 'णिच्']],       // मत्रि गुप्तपरिभाषणे: मन्त्रयते
  ['च्यु', /च्युत/, ['भ्वादि', 'शप्']],           // च्युङ् गतौ: च्यवते
  ['भञ्ज्', /भग्न/, ['रुधादि', 'श्नम्']],         // भञ्जो आमर्दने: भनक्ति
  ['कॄ', /कीर्ण/, ['तुदादि', 'श']],              // कॄ विक्षेपे, "scatter": किरति
  ['त्रै', /त्राहि/, ['भ्वादि']]                 // an irregular form, without the शप् of त्रायते
];
const LINGA_SET = new Set(['पुंलिङ्ग', 'स्त्रीलिङ्ग', 'नपुंसकलिङ्ग']);

/*
  An indeclinable has no gender and no number. The lemma-keyed tables do not
  know that: न took the masculine singular of some homonym, so all 63 न in the
  corpus showed पुंलिङ्ग · एकवचन in the rail.
*/
function derivedFeatures(word: any, governed: Set<number> = new Set(), wi = -1): Record<string, string> | null {
  const out = derivedFeaturesRaw(word, governed, wi);
  if (!out) return out;
  const terms = new Set<string>((word.notes ?? []).map((n: any) => n.term));
  // …unless it declines after all: मन्दम् "slowly" is an adverb AND a neuter
  // accusative singular, with a विभक्ति to show for it.
  const declines = ['प्रथमा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'सम्बोधन'].some((v) => terms.has(v));
  // The indeclinable is known by any of its tags — अव्यय, निपात, or a
  // particle's own sense (negation) — or by being in the closed list
  // (lexical.ts AVYAYA_BHEDA). न is tagged 'negation' and इति 'निपात', and
  // both slipped past a test for अव्यय alone: 47 tokens kept a gender.
  const lemma0 = word.lemma ? deaccent(String(word.lemma)) : '';
  // (not उपसर्ग: a prefixed verb carries it for its preverb, and is no
  // indeclinable — अभिक्रुध्यति lost its वचन to that)
  const verbal = [...terms].some((t) => LAKARA_SET.has(t) || PURUSHA_SET.has(t)) || !!out['लकार'] || !!out['पुरुष'];
  const indeclinable = !verbal && (terms.has('अव्यय') || terms.has('निपात') || terms.has('negation')
    || !!out['अव्यय-भेद'] || !!AVYAYA_BHEDA[lemma0]);
  if (indeclinable && !declines) {
    delete out['लिङ्ग'];
    delete out['वचन'];
  }
  return Object.keys(out).length ? out : null;
}
function derivedFeaturesRaw(word: any, governed: Set<number> = new Set(), wi = -1): Record<string, string> | null {
  if (!word.lemma) return null;
  const key = deaccent(word.lemma) + '|' + deaccent(String(word.form ?? ''));
  const cell = USAGE[key];
  const terms = new Set<string>((word.notes ?? []).filter((n: any) => n.term).map((n: any) => n.term));
  const out: Record<string, string> = {};

  const pada = PADAS[key];
  // (a participle can look like a finite verb: कृष्णे गच्छति, "as Kṛṣṇa was going")
  if (pada && !terms.has('कृदन्त') && ![...terms].some((t) => PADA_SET.has(t))) out['पद'] = pada;

  // The gender is a property of the stem, not the occurrence, so it is keyed
  // on the lemma alone. Narrowed from the attested forms in build-quiz; a stem
  // the corpus never disambiguates simply has none.
  // The occurrence's own gender first: for a participle it is the only true
  // answer, and LINGAS holds a stem-level gender that a root simply has not got.
  // …and, where the stem has no gender of its own (an adjective), the one the
  // form itself settles — द्वितीयः can only be masculine.
  // An action noun's gender comes from its affix (lexical.ts KRT_LINGA /
  // TADDHITA_LINGA), ahead of any stem-level guess: गमनम् is neuter because it
  // is ल्युट्, whatever MW's union over गमन's senses says.
  const affixLinga = (() => {
    const kd = [...terms, KRTS[key] ?? ''].find((t) => KRT_LINGA[t]);
    if (kd) return KRT_LINGA[kd];
    const td = [...terms].find((t) => TADDHITA_LINGA[t]);
    return td ? TADDHITA_LINGA[td] : undefined;
  })();
  const linga = affixLinga ?? KRT_LINGAS[key] ?? LINGAS[deaccent(word.lemma)] ?? FORM_LINGAS[key];
  /*
    A finite verb has no gender. LINGAS is keyed on the lemma, and a root's name
    can also be a noun's: शी (lie) took the feminine of the ई-stem, so अधिशेते
    showed स्त्रीलिङ्ग in the rail. A participle keeps its gender — it is a noun.
  */
  const finite = ([...terms].some((t) => LAKARA_SET.has(t)) || !!TIN[key])
    && !terms.has('कृदन्त') && ![...terms].some((t) => KRT_SET.has(t));
  if (linga && !finite && ![...terms].some((t) => LINGA_SET.has(t))) out['लिङ्ग'] = linga;

  // गण and विकरण are fixed properties of the root, keyed on the lemma. A verb
  // whose root is in the dhātu table gets both without the author writing them;
  // अदादि/जुहोत्यादि have a गण but no शप्-like विकरण, so the tuple may be length 1.
  const formKey = deaccent(String(word.form ?? ''));
  const rootKey = deaccent(word.lemma);
  // A class the author has written wins: भ्राम्यति is दिवादि, though भ्रम् is
  // भ्वादि too, and अस् "throw" is not the अस् of अस्ति.
  const written = [...terms].find((t) => t in VIKARANA_BY_GANA);
  const gana = written ? [written, VIKARANA_BY_GANA[written]].filter(Boolean)
    : GANA_BY_FORM.find(([root, form]) => root === rootKey && form.test(formKey))?.[2] ?? GANAS[rootKey];
  /*
    A causative, desiderative or passive is not conjugated in its root's class:
    every णिच् stem takes शप् (धारयति, whatever धृ's own गण), सन् stems likewise,
    and the passive takes यक्. So the root's विकरण is stamped only on a plain
    stem. Its गण still stands — it is a fact about the root the stem is built on.
  */
  const tinRaw = TIN[deaccent(word.lemma) + '|' + deaccent(String(word.form ?? ''))];
  const derivedStem = [...terms].some((t) => SANADI.includes(t) || t === 'कर्मणि' || t === 'भावे')
    || !!tinRaw?.['सनादि'] || tinRaw?.['प्रयोग'] === 'कर्मणि';
  /*
    Only on a word that IS verbal. GANAS is keyed by root name, and a root name
    can also be a noun or a particle: ग्राम is a चुरादि root and the village,
    हि, तु and वा are dhātus too. Unguarded, 171 nouns and indeclinables showed a
    गण in the rail — ग्रामम् "the village", गण चुरादि.
  */
  const verbal = [...terms].some((t) => LAKARA_SET.has(t)) || !!tinRaw
    || typeOf(terms)?.id === 'kridanta';
  if (gana && verbal) {
    if (!terms.has('गण')) out['गण'] = gana[0];
    /*
      A root's class gives its विकरण — with the exceptions the sūtras make by
      name: श्रु is भ्वादि, but 3.1.74 श्रुवः शृ च gives it श्नु (शृणोति), and
      all 28 of its forms showed शप्.
    */
    const VIKARANA_BY_RULE: Record<string, string> = { 'श्रु': 'श्नु' };
    const vik = VIKARANA_BY_RULE[deaccent(word.lemma).replace(/^.*-/, '')] ?? gana[1];
    /*
      And only in the present system. A विकरण is the affix of the
      sārvadhātuka forms — लट्, लङ्, लोट्, विधिलिङ् and the participles शतृ,
      शानच् — and nothing else: गतः, गत्वा, गन्तुम्, जगाम have none. 278
      words outside it carried one. A word whose tense is not known at all
      gets none either; no evidence, no chip.
    */
    const SARVADHATUKA = ['लट्', 'लङ्', 'लोट्', 'विधिलिङ्', 'शतृ', 'शानच्'];
    const present = [...terms].some((t) => SARVADHATUKA.includes(t))
      || SARVADHATUKA.includes(tinRaw?.['लकार'] ?? '')
      || SARVADHATUKA.includes(KRTS[deaccent(word.lemma) + '|' + deaccent(String(word.form ?? ''))] ?? '');
    // The future participle (भविष्यत्) is शतृ too, but it has स्य, not the विकरण.
    const futureParticiple = (word.notes ?? []).some((n) => n.term === 'शतृ' && /about to do/.test(n.en ?? ''));
    if (vik && present && !futureParticiple && !derivedStem && !terms.has('विकरण') && !terms.has(vik) && !terms.has('शप्')) out['विकरण'] = vik;
  }

  // The full तिङन्त parse from the generated index — लकार, पुरुष, वचन, पद — for
  // any verb form, with NO authoring. Filled only where the author has not
  // already said it, so an authored tag always wins over the derivation.
  /*
    Never on a word the author marked a participle. A finite form and a
    participle form can be the same string: गच्छति is the present 3sg AND the
    locative of गच्छत् (ex103's सति सप्तमी, "while Kṛṣṇa was going"); हतः is
    हन्'s present dual AND the क्त participle "slain". The author has read the
    sentence; the index has not.
  */
  const markedKrt = terms.has('कृदन्त') || [...terms].some((t) => KRT_SET.has(t));
  const tin = markedKrt ? undefined : TIN[deaccent(word.lemma) + '|' + deaccent(String(word.form ?? ''))];
  if (tin) {
    if (tin['लकार'] && ![...terms].some((t) => LAKARA_SET.has(t))) out['लकार'] = tin['लकार'];
    if (tin['पुरुष'] && !out['पुरुष'] && ![...terms].some((t) => PURUSHA_SET.has(t))) out['पुरुष'] = tin['पुरुष'];
    if (tin['वचन'] && !out['वचन'] && ![...terms].some((t) => VACANA_SET.has(t))) out['वचन'] = tin['वचन'];
    if (tin['पद'] && !terms.has('कृदन्त') && !out['पद'] && ![...terms].some((t) => PADA_SET.has(t))) out['पद'] = tin['पद'];
    /*
      The preverb the derivation needed, carried through.

      build-quiz resolves आगच्छति by trying आ + गम् and अधीते by trying अधि + इङ्;
      when a prefix is what made the form derive, that is a fact about the word
      and it was being discovered and thrown away. Only where the author has not
      written one, like every other derived value.
    */
    if (tin['उपसर्ग'] && ![...terms].some((t) => UPASARGA_SET.has(t))) out['उपसर्ग'] = tin['उपसर्ग'];
    // The derived stem the resolver needed (a causative's णिच्, a desiderative's
    // सन्), the passive it found, and the गण of a root the गण index left out.
    if (tin['सनादि'] && ![...terms].some((t) => SANADI.includes(t))) out['सनादि'] = tin['सनादि'];
    if (tin['प्रयोग'] && ![...terms].some((t) => PRAYOGA.includes(t))) out['प्रयोग'] = tin['प्रयोग'];
    if (tin['गण'] && !out['गण'] && ![...terms].some((t) => GANA_SET.has(t))) out['गण'] = tin['गण'];
  }

  /*
    प्रयोग on a finite verb, which is कर्तरि unless the author says otherwise.

    Every तिङन्त has a voice — there is no such thing as a verb outside
    कर्तरि/कर्मणि/भावे — but the form almost never shows it, so 3% of verbs
    carried the tag and the other 97% were simply blank. Blank read as "unknown"
    when it means "the default", which is why the schema calls this derived
    rather than authored: 2.3.x treats कर्तरि as the unmarked case, so absence of
    कर्मणि/भावे IS the assertion. Written out here so the rail, the quiz and
    /usage all see a value instead of inferring one separately.

    तिङन्त only. A कृदन्त's voice follows its suffix — क्त is usually कर्मणि,
    शतृ and क्तवतु कर्तरि, तव्य and ण्यत् कर्मणि — so there is no safe default
    and it stays authored.
  */
  const isTin = [...terms].some((t) => LAKARA_SET.has(t) || PADA_SET.has(t))
    || !!out['लकार'] || !!out['पद'];
  if (isTin && !out['प्रयोग'] && ![...terms].some((t) => PRAYOGA.includes(t))) out['प्रयोग'] = 'कर्तरि';

  // विभक्ति from the कारक role, as a FALLBACK. The role is the author's own
  // assertion (कर्मन् → द्वितीया, 2.3.x), so this is not the engine guessing — it
  // is the role's default case, used only where no विभक्ति was written and never
  // to override one. Matches the ROLE_VIB fallback the quiz build already uses.
  const ROLE_VIB: Record<string, string> = {
    'कर्तृ': 'प्रथमा', 'कर्मन्': 'द्वितीया', 'करण': 'तृतीया',
    'सम्प्रदान': 'चतुर्थी', 'अपादान': 'पञ्चमी', 'सम्बन्ध': 'षष्ठी', 'अधिकरण': 'सप्तमी'
  };
  if (![...terms].some((t) => VIBHAKTI.includes(t))) {
    const role = [...terms].find((t) => ROLE_VIB[t]);
    if (role) out['विभक्ति'] = ROLE_VIB[role];
  }

  /*
    …and the कारक back from the विभक्ति, which is the larger half.

    2.3.x assigns the case FROM the role, so reading it backwards is reading a
    rule against its grain — but for five of the eight cases the sūtra names one
    role and no other, and 879 words with no कारक is the corpus's biggest single
    gap by a factor of two:

      द्वितीया  → कर्मन्      2.3.2  कर्मणि द्वितीया
      चतुर्थी   → सम्प्रदान   2.3.13 चतुर्थी सम्प्रदाने
      पञ्चमी    → अपादान     2.3.28 अपादाने पञ्चमी
      षष्ठी     → सम्बन्ध    2.3.50 षष्ठी शेषे
      सप्तमी    → अधिकरण     2.3.36 सप्तम्यधिकरणे च

    प्रथमा and तृतीया are deliberately absent, and the reason is in the sūtras
    themselves. 2.3.18 कर्तृकरणयोस्तृतीया names TWO roles for the instrumental:
    तृतीया is करण in the active and कर्तृ in the passive — देवदत्तेन is the agent
    of ओदनः पच्यते. And प्रथमा by 2.3.1 अनभिहिते marks whatever the verb has not
    already expressed, which is the कर्तृ in कर्तरि and the कर्मन् in कर्मणि. To
    read either backwards you must already know the प्रयोग of the verb this word
    depends on, and that is a sentence-level fact this function does not have.

    Two guards, both for the exceptions the tradition itself names:
      - a सम्बन्धार्थ tag (हेतु, निर्धारण, सति सप्तमी…) means the case comes from
        a rule about MEANING rather than from a कारक, so there is no role to
        infer — and the corpus already marks these.
      - a कर्मप्रवचनीय governing the word (the गोवत् relation) puts it in a case
        by 1.4.83 ff. rather than by its own role: जपम् अनु is द्वितीया and no
        कर्मन् at all.
  */
  const VIB_ROLE: Record<string, string> = {
    'द्वितीया': 'कर्मन्', 'चतुर्थी': 'सम्प्रदान', 'पञ्चमी': 'अपादान',
    'षष्ठी': 'सम्बन्ध', 'सप्तमी': 'अधिकरण'
  };
  if (
    !terms.has('कारक') && ![...terms].some((t) => KARAKA.includes(t))
    && ![...terms].some((t) => SENSE_ROLE.includes(t))
    && !(word.rel ?? []).some((r: any) => r.kind === 'गोवत्')
    && !governed.has(wi)
  ) {
    const vib = [...terms].find((t) => VIB_ROLE[t]);
    if (vib) out['कारक'] = VIB_ROLE[vib];
  }

  /*
    The tags a closed set settles — see src/lib/usage/lexical.ts.

    Each is keyed on something already fixed before the sentence starts: the
    pronoun stem, the numeral stem, the कृत् affix, the तद्धित affix, the
    indeclinable itself. None of them can differ between two occurrences of the
    same word, which is what makes them derivable at all, and every one is
    written only where the author has not already spoken.

    They are matched on `terms` rather than on the word type, because the type
    is what the marker tag establishes: a word carrying शतृ IS a कृदन्त, and
    asking typeOf() first would just be asking the same question twice.
  */
  const lemma = word.lemma ? deaccent(String(word.lemma)) : '';

  const svBheda = SARVANAMA_BHEDA[lemma];
  if (svBheda && terms.has('सर्वनाम') && !terms.has(svBheda)) out['सर्वनाम-भेद'] = svBheda;

  const snBheda = SANKHYA_BHEDA[lemma];
  if (snBheda && terms.has('संख्या') && !terms.has(snBheda)) out['संख्या-भेद'] = snBheda;

  // The affix is itself a tag on the word, so the lookup is over what is there.
  /*
    The affix first, because प्रयोग below reads it. A derived कृत् feeds the
    affix table exactly as an authored one does — it is the same fact, arrived
    at by derivation rather than by hand.
  */
  const krtDerived = KRTS[key];
  // निष्ठा and कृत्य name a pair and a class, not an affix; the specific one the
  // derivation found still belongs on the word.
  const KRT_ALIASES = new Set(['निष्ठा', 'कृत्य']);
  const authoredKrt = [...terms].filter((t) => KRT_SET.has(t) && !KRT_ALIASES.has(t));
  /*
    Never on a finite verb. गच्छति is a present 3sg and also the locative of
    the participle गच्छत्, and the कृत् index, keyed on the form, does not
    know which: 90 finite verbs — गच्छति in the first reading among them —
    showed a शतृ chip. A word with a person, a tense or a personal ending (as
    tagged, or as derived above) is finite; the participle reading, where it
    is meant, is the author's to tag (as ex103's सति सप्तमी is).
  */
  const TIN_ENDINGS = ['तिप्', 'तस्', 'झि', 'सिप्', 'थस्', 'थ', 'मिप्', 'वस्', 'मस्', 'त', 'आताम्', 'झ', 'थास्', 'आथाम्', 'ध्वम्', 'इट्', 'वहि', 'महिङ्'];
  const isFinite = [...terms].some((t) => LAKARA_SET.has(t) || PURUSHA_SET.has(t) || TIN_ENDINGS.includes(t))
    || !!out['लकार'] || !!out['पुरुष'];
  if (krtDerived && !terms.has(krtDerived) && !authoredKrt.length && !isFinite) {
    out['कृत्'] = krtDerived;
  }

  const krt = [...terms, ...(out['कृत्'] ? [out['कृत्']] : [])].find((t) => KRT_PRAYOGA[t]);
  if (krt && ![...terms].some((t) => PRAYOGA.includes(t)) && !out['प्रयोग']) {
    out['प्रयोग'] = KRT_PRAYOGA[krt];
  }

  /*
    क्त's voice from its root (lexical.ts KTA_VOICE, 3.4.70/72). One guard: a
    neuter singular क्त of an intransitive root standing alone may be the भावे
    action noun — सुप्तम् "sleep", गतम् "the going" — so it is left to the author.
  */
  const isKta = terms.has('क्त') || out['कृत्'] === 'क्त';
  if (isKta && !out['प्रयोग'] && ![...terms].some((t) => PRAYOGA.includes(t))) {
    const root = deaccent(String(word.lemma)).replace(/^.*-/, '');
    const voice = KTA_VOICE[root];
    const lg = [...terms].find((t) => LINGA_SET.has(t)) ?? out['लिङ्ग'];
    const vc = [...terms].find((t) => VACANA_SET.has(t)) ?? out['वचन'];
    // unknown gender counts as a risk too: सुप्तम् with no gender recorded may be the noun
    const bhaveRisk = voice === 'कर्तरि' && (!lg || lg === 'नपुंसकलिङ्ग') && vc !== 'बहुवचन'
      && !(word.rel ?? []).some((e: any) => e.kind === 'विशेषण');
    if (voice && !bhaveRisk) out['प्रयोग'] = voice;
  }

  // The affix दा (सदा) and the root दा (ददाति) are the same word in a note; a verb has the root.
  const tad = isTin ? undefined : [...terms].find((t) => TADDHITA_ARTHA[t]);
  if (tad && ![...terms].some((t) => ARTHA_SET.has(t))) out['अर्थ'] = TADDHITA_ARTHA[tad];

  const avBheda = AVYAYA_BHEDA[lemma];
  if (avBheda && terms.has('अव्यय') && ![...terms].some((t) => AVYAYA_BHEDA_SET.has(t))) {
    out['अव्यय-भेद'] = avBheda;
  }

  // वचन fallback from the per-form cells. The प्रयोग grid (USAGE) is built in
  // the stem's majority gender, so a minority-gender adjective form — सर्वाः on
  // masculine-locked सर्व — has no row there and reaches the early return below
  // with no वचन. Its own quiz-cell does carry the cell, across all genders;
  // narrow that by the authored विभक्ति and, if exactly one वचन survives, take
  // it. Authored विभक्ति only — this never invents the case, just its number.
  if (!out['वचन'] && ![...terms].some((t) => VACANA_SET.has(t))) {
    // keyed by lemma AND form first: a spelling two words share (the noun नाम,
    // the particle नाम) must not lend one word the other's cells
    const lc = LEMMA_CELLS[key];
    const fc = lc ? { cells: lc } : CELLS[deaccent(String(word.form ?? ''))];
    // the case the author wrote, or the one their कारक implies (कर्मन् → द्वितीया
    // above) — both are the author's assertion, neither is the engine guessing
    const authoredVib = [...terms].find((t) => VIBHAKTI.includes(t)) ?? out['विभक्ति'];
    if (fc?.cells && authoredVib) {
      const vac = new Set(fc.cells.filter((c) => c[0] === authoredVib).map((c) => c[1]));
      if (vac.size === 1) out['वचन'] = [...vac][0];
    }
  }

  if (!cell) return Object.keys(out).length ? out : null;

  const [rowVal, colVal] = cell.split('|');

  // The column axis is वचन in every section built so far.
  if (colVal && ![...terms].some((t) => VACANA_SET.has(t))) out['वचन'] = colVal;
  // The row axis is विभक्ति for nominals and पुरुष for verbs. Only the latter is
  // worth adding: विभक्ति is authored by definition, and re-stating it would
  // present the author's own assertion back as a derivation.
  if (PURUSHA_ROWS.has(rowVal) && !terms.has('कृदन्त') && ![...terms].some((t) => PURUSHA_SET.has(t))) {
    out['पुरुष'] = rowVal;
  }
  return Object.keys(out).length ? out : null;
}

/**
 * The sandhi split of a joined word — the pre-सन्धि parts, for padaccheda mode.
 *
 * The split is authored in free text on the सन्धि note ("वाक् + अत्र — ..."), and
 * sometimes has three parts (तत्र + ऋषिः + उवाच). This scans a word's notes for
 * the FIRST `X + Y [+ Z…]` pattern and returns the parts. Deliberately
 * conservative: a word with no parseable split gets none, so padaccheda simply
 * shows the surface form unchanged rather than a mangled guess.
 *
 * This is the "parse the existing free text" step. A later pass may promote the
 * split to an authored `split: [...]` field checked by the lint; until then the
 * note IS the source, so keep the "A + B" shape when authoring सन्धि (see
 * WORD-TYPES.md §4).
 */
function sandhiSplitOf(word: any): string[] | null {
  const notes = word.notes ?? [];
  const hasSandhi = notes.some((n: any) => n.term === 'सन्धि');
  if (!hasSandhi) return null;
  for (const n of notes) {
    const src = `${n.en ?? ''} ${n.text ?? ''}`;
    // strip a leading "विग्रह:" label, then take everything up to the first
    // dash/semicolon/comma that ends the analysis.
    const head = src.replace(/विग्रह[:：]/, '').split(/[—;,।]/)[0];
    // parts joined by +, each a run of non-space Devanagari
    const m = head.match(/([^\s+]+(?:\s*\+\s*[^\s+]+)+)/);
    if (m) {
      const parts = m[1].split(/\s*\+\s*/).map((p) => p.trim()).filter(Boolean);
      if (parts.length >= 2) return parts;
    }
  }
  return null;
}

/*
  QUIZ GENERATION LIVES IN THE CLIENT — src/lib/reader/quiz.ts.

  It used to be baked here: one question per word, chosen by a hash and frozen
  into readings.json, so every word asked the same thing forever. 1867 questions
  collapsed to 648 distinct cards, and "Which विभक्ति? → प्रथमा" existed in 72
  identical copies. Shipping the whole pool instead fixed the variety and took
  readings.json from 5.1MB to 10.4MB — doubling the download immediately after
  the reader's load time was cut from 13s to under 1s.

  Neither is necessary. The reader already holds everything a question needs —
  the word's tags, its `derived` map, its gloss, its lemma, its citations — and
  usage.json, which it loads anyway for the rail, carries the paradigm tables
  and the cell-ambiguity index. Generating on demand costs no payload, and lets
  the question, its distractors and its answer order differ every time a word
  comes round.

  What still belongs to the build: `derived` (vidyut features) and `split` (the
  sandhi parse). Both are facts about the corpus, not questions about it.
*/

function main() {
  const titles = chapterTitles();
  const meta = chapterMeta();
  const chapters: any[] = [];
  const flat: any[] = [];

  // Each chapter is a directory (NN_name/) of one-file-per-reading, so a
  // reading opens by its id with an IDE "Go to File" keystroke. Within a
  // chapter the readings are sorted by id — a stable, filename-driven order;
  // the learning-path (sequence) order is data-driven and independent of this.
  const chapterDirs = fs
    .readdirSync(READINGS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('_'))
    .map((e) => e.name)
    .sort();

  for (const dir of chapterDirs) {
    const dirPath = path.join(READINGS_DIR, dir);
    const readingFiles = fs
      .readdirSync(dirPath)
      .filter((f) => f.endsWith('.yaml') && !f.startsWith('_'))
      .sort();
    const src = readingFiles
      .map((f) => fs.readFileSync(path.join(dirPath, f), 'utf-8'))
      .join('\n');
    const file = dir; // for error messages below
    // Catch the recurring authoring slip before the YAML parser does: an
    // unquoted scalar containing a double quote. YAML reports it as
    // "Unexpected scalar at node end" with a line number and no cause, which
    // is a poor error for a mistake that happens on nearly every batch.
    src.split('\n').forEach((line, i) => {
      // Only a value that STARTS with a quote is a problem — YAML then reads it
      // as a quoted scalar and chokes on whatever follows the closing quote.
      // A quote mid-value ('the sense "along with"') parses fine and is common.
      const m = line.match(/^\s+(en|role|gloss|teaches|translation): (".*)$/);
      // A properly quoted scalar closes its quote, allowing \" inside it.
      const wellFormed = m ? /^"(?:[^"\\]|\\.)*"$/.test(m[2].trim()) : true;
      if (m && !wellFormed) {
        throw new Error(
          `${file}:${i + 1} — unquoted scalar contains a double quote.\n` +
            `  ${line.trim()}\n` +
            `  Wrap it in single quotes, or escape the inner quotes as \\".`
        );
      }
    });
    const doc = parseYaml(src) as any;
    // Per-reading files are bare one-item sequences, so the concatenation is a
    // sequence; a legacy monolithic file would parse to { readings: [...] }.
    const readings = Array.isArray(doc) ? doc : (doc?.readings ?? []);
    if (!readings.length) continue;
    const stem = file.replace(/\.yaml$/, ''); // '01_karaka'
    const key = stem.includes('_') ? stem.slice(stem.indexOf('_') + 1) : stem; // 'karaka'
    chapters.push({
      id: key,
      title: titles[key] ?? key,
      attested: meta[key]?.attested ?? false,
      textId: meta[key]?.textId,
      readings
    });
    /*
      Each reading carries the file it came from.

      A reading knows its `chapter` as a slug — 'karaka' — but the directory is
      '01_karaka', so the path cannot be reconstructed from the payload. That
      mattered the moment the reader gained an edit control: to open a pull
      request against the annotation you are looking at, the page has to know
      which file to write. Derived from the id rather than tracked through the
      concatenation, because one-file-per-reading is the convention and the
      filename IS the id — the check below refuses to guess when it is not.
    */
    for (const r of readings) {
      const src = `content/readings/${dir}/${r.id}.yaml`;
      if (!fs.existsSync(path.join(process.cwd(), src))) {
        throw new Error(
          `${dir}/${r.id}: no file at ${src}.\n` +
            `  A reading's id must match its filename — that is what lets the ` +
            `reader open an edit against it.`
        );
      }
      flat.push({ ...r, chapter: key, file: src, length: lengthOf(r) });
    }
  }

  const formation = formationIndex();
  let formed = 0;
  let agreedLinga = 0;
  let agreedVacana = 0;
  let agreedKaraka = 0;
  let agreedSubject = 0;
  let impliedWins = 0;
  let agreedVacanaFromVerb = 0;
  let samhitaBuilt = 0;
  for (const r of flat) {
    const ws = r.words ?? [];

    /*
      Which words a कर्मप्रवचनीय puts in a case. The edge runs FROM the particle
      TO the word it governs, so the governed word cannot see it on itself —
      it has to be collected from the reading first.
    */
    const governed = new Set<number>();
    for (const w of ws) {
      for (const rel of w.rel ?? []) if (rel.kind === 'गोवत्' && typeof rel.to === 'number') governed.add(rel.to);
    }
    ws.forEach((w: any, wi: number) => {
      const feats = derivedFeatures(w, governed, wi);
      if (feats) w.derived = feats;
      else delete w.derived;

      /*
        How an irregular verb is formed (content/formation.yaml). Kept apart
        from the notes: a sūtra cited there marks the word in the text and asks
        a question about it, and this is only an account to be looked up.
      */
      delete w.formation;
      const account = formation.get(`${w.lemma}|${w.form}`);
      if (account && (w.notes ?? []).some((n: any) => LAKARAS.includes(n.term))) { w.formation = account; formed++; }

      // no quiz is written: the reader builds them from these annotations
      delete w.quizzes;
      delete w.quiz;


      /*
        A split is accepted only when vidyut-sandhi joins it back to the word.
        Notes describe sandhi in context too — वनम् + हसति for वनं, राम + इन
        for the णत्व inside रामेण — and those are explanations, not splits:
        shown in padaccheda they would put a word that is not there.

        वृत्ति/समास members are the same field, authored directly: vidyut has no
        compound segmenter (docs/AUTO-ANNOTATION-EVAL.md), so a compound's
        padaccheda — साहित्य+सङ्गीत+कला+विहीनः, not just the वाक्+अत्र kind of
        split — only exists where a person has written `split: [...]` on the
        word by hand. An authored split wins over the note-derived guess, but
        still has to pass the same rejoin check, so a typo'd member list fails
        the build instead of shipping a word that doesn't reconstruct.
      */
      const authoredSplit = Array.isArray(w.split) ? (w.split as string[]) : null;
      const rejoins = (parts: string[]) => {
        const norm = (x: string) => deaccent(x).replace(/ऽ/g, '').replace(/\s+/g, '');
        return parts[0] !== w.form && norm(samhitaOf(parts.join(' '), () => null).map((x) => x.text).join(' ')) === norm(w.form);
      };
      if (authoredSplit) {
        // Authored, not guessed from a note — a typo here ships a wrong word,
        // so it fails the build instead of silently vanishing.
        if (!rejoins(authoredSplit)) {
          throw new Error(
            `${r.id} — ${w.form}: split [${authoredSplit.join(' + ')}] does not rejoin to the word.\n` +
              `  Check the member spellings (and that vidyut-sandhi actually joins them).`
          );
        }
        w.split = authoredSplit;
      } else {
        const split = sandhiSplitOf(w);
        if (split && rejoins(split)) w.split = split;
        else delete w.split;
      }
    });

    /*
      Agreement — a second pass, because an adjective's gender is its noun's.

      श्रेष्ठतरम् is neuter because महत्त्वम् is; द्वे is not masculine because
      विद्ये is not. Neither fact is in the adjective: समानाधिकरण means the
      gender comes from the other word, so no amount of declining श्रेष्ठतर will
      produce it, and the stem-level guess (masculine, from its other
      occurrences) is wrong precisely where the reading is teaching agreement.

      The edge is already authored — `rel: विशेषण, to: N` — and the schema
      already declares लिङ्ग·विभक्ति·वचन as the axes that must agree. So this
      only reads what the annotation has said and copies the value across.

      Second pass because the target's own लिङ्ग may itself be derived, and a
      single forward pass would ask before the answer existed. An authored tag
      on the adjective still wins; this fills a silence, like everything else.
    */
    const LINGA_VALS = ['पुंलिङ्ग', 'स्त्रीलिङ्ग', 'नपुंसकलिङ्ग'];
    const VACANA_VALS = ['एकवचन', 'द्विवचन', 'बहुवचन'];
    const authoredOf = (vals: string[]) => (x: any): string | undefined =>
      (x.notes ?? []).map((n: any) => n.term).find((t: string) => vals.includes(t));
    const authoredLingaOf = authoredOf(LINGA_VALS);
    const authoredVacanaOf = authoredOf(VACANA_VALS);
    const lingaOf = (x: any): string | undefined => authoredLingaOf(x) ?? (x.derived ?? {})['लिङ्ग'];
    const vacanaOf = (x: any): string | undefined => authoredVacanaOf(x) ?? (x.derived ?? {})['वचन'];
    const valOf = (vals: readonly string[], key: string) => (x: any): string | undefined =>
      (x.notes ?? []).map((n: any) => n.term).find((t: string) => vals.includes(t)) ?? (x.derived ?? {})[key];
    const karakaOf = valOf(KARAKA, 'कारक');

    /*
      The प्रथमा word's कारक, from the verb it agrees with.

      derivedFeatures reads कारक back from five cases and stops at प्रथमा, because
      2.3.1 अनभिहिते makes the nominative mark whatever the VERB has not already
      expressed — the कर्तृ in कर्तरि, the कर्मन् in कर्मणि — and a single word
      cannot see the verb. A reading can. In one clause, the प्रथमा word that
      agrees with the finite verb in पुरुष and वचन is the participant its ending
      expresses: रामः in रामः वनं गच्छति is the कर्तृ, ओदनः in ओदनः पच्यते the
      कर्मन्. This was the corpus's largest gap — 490 of 605 words owing a कारक
      were nominatives — and every one of them was sitting next to its verb.

      Conservative by construction; a clause is skipped, not guessed at, when:
        - it holds no finite verb, or verbs that disagree in प्रयोग·पुरुष·वचन;
        - the verb is भावे (no participant is expressed, so no nominative is);
        - more than one nominative agrees — सः बालः अस्ति has a subject AND a
          predicate, and which is which is meaning, not morphology;
        - the subject is coordinated (रामः लक्ष्मणः च गच्छतः — two singulars, a
          dual verb), which no single word matches.
      Clauses are cut at the daṇḍa, over the sentence's TOKENS rather than over
      words[]: early graded readings list each distinct form once, so words[] is
      a lexicon, not the token stream — ex180's one बालः entry stands for four
      occurrences. A word gets a कारक only when EVERY occurrence of it settles
      the same one; its single annotation cannot be both the subject of
      बालः फलम् खादति and the predicate of तस्य पुत्रः बालः.
    */
    {
      const PUR_VALS = ['प्रथमपुरुष', 'मध्यमपुरुष', 'उत्तमपुरुष'];
      const purushaOf = valOf(PUR_VALS, 'पुरुष');
      const prayogaOf = valOf(['कर्तरि', 'कर्मणि', 'भावे'], 'प्रयोग');
      const termsOf = (x: any) => new Set<string>([
        ...(x.notes ?? []).filter((n: any) => n.term).map((n: any) => n.term),
        ...(Object.values(x.derived ?? {}) as string[])
      ]);
      const ownsKaraka = (x: any) => {
        const t = typeOf(termsOf(x));
        return !!t?.dimensions.some((d) => d.name === 'कारक');
      };
      const norm = (f: string) => deaccent(f).replace(/ं$/, 'म्');
      const VIBHAKTI_VALS = ['प्रथमा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'सम्बोधन'];
      const byForm = new Map<string, number>();
      ws.forEach((w: any, i: number) => {
        const f = String(w.form ?? '');
        if (!f) return;
        if (!byForm.has(f)) byForm.set(f, i);
        if (!byForm.has(norm(f))) byForm.set(norm(f), i);
      });
      // clause → word indices, in token order (a word may recur within a clause)
      const clauses: number[][] = [[]];
      // A clause with a token nobody annotated is not fully known — the missing
      // word may be the subject (ex165's यः … सः are unannotated, which left
      // the predicate सोमसुत् as the "only" nominative). Such clauses are skipped.
      const partial = new Set<number>();
      for (const raw of String(r.sentence ?? '').split(/\s+/)) {
        const tok = raw.replace(/^[“”"'‘’(—–-]+|[,;:!?“”"'‘’)।॥—–-]+$/g, '');
        const wi = tok ? byForm.get(tok) ?? byForm.get(norm(tok)) : undefined;
        if (wi !== undefined) clauses[clauses.length - 1].push(wi);
        else if (tok && /[\u0900-\u097F]/.test(tok)) partial.add(clauses.length - 1);
        if (/[।॥]/.test(raw)) clauses.push([]);
      }
      const isNom = (x: any) => {
        const t = termsOf(x);
        return t.has('प्रथमा')
          && ![...t].some((y) => SENSE_ROLE.includes(y))
          // an adjective inherits its role; a predicate (विधेय) has none to win
          && !(x.rel ?? []).some((e: any) => e.kind === 'विशेषण' || e.kind === 'विधेय')
          && ownsKaraka(x);
      };
      // wi → the role each of its nominative occurrences settles (null = none)
      const votes = new Map<number, (string | null)[]>();
      /** wi → the वचन each occurrence's verb gave it, where it had none of its own */
      const vacVotes = new Map<number, (string | null)[]>();
      for (const [ci, idxs] of clauses.entries()) {
        const noms = [...new Set(idxs.filter((i) => isNom(ws[i])))];
        if (partial.has(ci)) {
          for (const i of noms) (votes.get(i) ?? votes.set(i, []).get(i)!).push(null);
          continue;
        }
        let role: string | null = null, winner = -1, winVac: string | null = null;
        const verbs = [...new Set(idxs.filter((i) => typeOf(termsOf(ws[i]))?.id === 'tinanta'))];
        const sig = new Set(verbs.map((i) => `${prayogaOf(ws[i])}|${purushaOf(ws[i])}|${vacanaOf(ws[i])}`));
        /*
          A clause with no verb has one understood: अस्तिर्भवन्तीपरः
          प्रथमपुरुषोऽप्रयुज्यमानोऽप्यस्ति — where no verb is spoken, अस्ति is, in
          the third person (the tradition's reading of एकतिङ् वाक्यम्). So
          नरस्य पुत्रः बालः has a subject, the कर्तृ of that अस्ति; which of its two
          nominatives it is, is meaning, and the one-candidate rule below
          declines to say. Graded and सङ्ग्रह prose only: a paradigm list is not
          a sentence, and a verbless clause in verse usually borrows its
          neighbour's verb — passive as often as not — rather than अस्ति.
        */
        const impliedAsti = !verbs.length && (r.kind === 'graded' || r.kind === 'sangraha');
        if ((verbs.length && sig.size === 1) || impliedAsti) {
          const v = verbs.length ? ws[verbs[0]] : null;
          const pur = v ? purushaOf(v) : 'प्रथमपुरुष';
          // the understood अस्ति agrees with its subject, so it takes that वचन
          const vac = v ? vacanaOf(v) : (noms.length === 1 ? vacanaOf(ws[noms[0]]) : undefined);
          /*
            …unless the clause's predicate is a participle, whose voice then
            decides: गुरवे सेवा देया is "service is TO BE GIVEN" — the कृत्य is
            कर्मणि, so सेवा is the कर्मन्, not the कर्तृ of अस्ति; सक्तवः नष्टाः
            keeps the कर्तृ because नष्ट is intransitive and कर्तरि. A participle
            of unknown voice leaves the clause alone.
          */
          const ptcs = idxs.filter((i) => typeOf(termsOf(ws[i]))?.id === 'kridanta' && termsOf(ws[i]).has('प्रथमा'));
          const ptcVoice = new Set(ptcs.map((i) => prayogaOf(ws[i]) ?? '?'));
          const pr = v ? prayogaOf(v)
            : !ptcs.length ? 'कर्तरि'
            : ptcVoice.size === 1 && !ptcVoice.has('?') ? [...ptcVoice][0]
            : undefined;
          const r0 = pr === 'कर्मणि' ? 'कर्मन्' : pr === 'कर्तरि' ? 'कर्तृ' : null;
          if (pur && vac && r0) {
            /*
              Every agreeing nominative counts, INCLUDING ones already carrying a
              कारक. Filtering those first made a predicate the "only" candidate
              whenever the author had tagged the subject: in राजा शान्तः अभवत्
              राजा is कर्तृ by hand, and शान्तः — the predicate — was promoted.
            */
            const agrees = (i: number) => {
              const lem = deaccent(String(ws[i].lemma ?? ''));
              const xp = lem === 'अस्मद्' ? 'उत्तमपुरुष' : lem === 'युष्मद्' ? 'मध्यमपुरुष' : 'प्रथमपुरुष';
              const vc = vacanaOf(ws[i]);
              return xp === pur && (!vc || vc === vac);
            };
            /*
              A nominal whose case nobody recorded may be the subject too. In
              भ्राता श्रान्तः आसीत् भ्राता carries no विभक्ति, so it was invisible,
              and श्रान्तः — the predicate — won as the "only" nominative. Such a
              word cannot WIN (its case is unknown), but it can veto.
            */
            const unknownCase = [...new Set(idxs)].filter((i) => {
              if (noms.includes(i)) return false;
              const x = ws[i];
              const t = termsOf(x);
              const id = typeOf(t)?.id;
              if (id === 'tinanta' || id === 'avyaya' || !x.lemma) return false;
              if ((x.rel ?? []).some((e: any) => e.kind === 'विशेषण' || e.kind === 'विधेय')) return false;
              // A neuter's द्वितीया is its प्रथमा too; the de-duplicated word list
              // gives a form ONE tag, so जलम् tagged द्वितीया in one clause is
              // still the subject of जलम् आसीत् in another.
              // Not one already placed as कर्मन् — सः तत् चकार: तत् is the object.
              if (t.has('द्वितीया') && lingaOf(x) === 'नपुंसकलिङ्ग') return karakaOf(x) !== 'कर्मन्';
              return !VIBHAKTI_VALS.some((v) => t.has(v));
            });
            const agree = [...noms, ...unknownCase].filter(agrees);
            /*
              The verb's only agreeing nominative wins even when its own number
              is unknown, and then takes the verb's: ते is plural or dual (or a
              feminine/neuter dual), and once one ते in the corpus is annotated
              dual the form-level derivation rightly gives up on all of them —
              but ते गच्छन्ति and ते भवतः each say which they are. A reader
              settles it from the verb; so does this.
            */
            const wv = agree.length ? vacanaOf(ws[agree[0]]) : undefined;
            if (agree.length === 1 && noms.includes(agree[0]) && (!wv || wv === vac)) {
              role = r0; winner = agree[0]; winVac = wv ? null : vac;
              if (!v) { impliedWins++; if (process.env.DEBUG_ASTI) console.log(`    अस्ति: ${r.id} ${ws[winner].form} → ${role} «${idxs.map((i) => ws[i].form).join(" ")}»`); }
            }
          }
        }
        for (const i of noms) {
          (votes.get(i) ?? votes.set(i, []).get(i)!).push(i === winner ? role : null);
          (vacVotes.get(i) ?? vacVotes.set(i, []).get(i)!).push(i === winner ? winVac : null);
        }
      }
      for (const [wi, vs] of vacVotes) {
        const w = ws[wi];
        if (vacanaOf(w) || !vs.length || vs.some((v) => v === null) || new Set(vs).size !== 1) continue;
        (w.derived ??= {})['वचन'] = vs[0]!;
        agreedVacanaFromVerb++;
      }
      for (const [wi, vs] of votes) {
        const w = ws[wi];
        if (karakaOf(w) || !vs.length || vs.some((v) => v === null)) continue;
        if (new Set(vs).size !== 1) continue;
        (w.derived ??= {})['कारक'] = vs[0]!;
        agreedSubject++;
      }
    }
    // A विशेषण agrees with its noun in लिङ्ग·विभक्ति·वचन (schema §6). विभक्ति is
    // authored on both, so only the other two are filled here from the target.
    for (const w of ws) {
      for (const rel of w.rel ?? []) {
        if (rel.kind !== 'विशेषण' || typeof rel.to !== 'number') continue;
        const target = ws[rel.to];
        if (!target) continue;
        // लिङ्ग: an author's own is final; a stem-DERIVED one yields to the
        // noun's — सर्व derived masculine still becomes the feminine of गोप्यः.
        if (!authoredLingaOf(w)) {
          const lg = lingaOf(target);
          if (lg && (w.derived ?? {})['लिङ्ग'] !== lg) { (w.derived ??= {})['लिङ्ग'] = lg; agreedLinga++; }
        }
        // वचन: the adjective's number is its noun's. This settles a form the
        // stem left ambiguous — इतरे is masculine-plural or neuter-dual until
        // जनाः fixes it — which विभक्ति alone cannot narrow. Like लिङ्ग, a
        // DERIVED value yields to the noun's: द्वे was derived बहुवचन while its
        // authored edge pointed at the dual विद्ये. Only the author's own is final.
        if (!authoredVacanaOf(w)) {
          const vc = vacanaOf(target);
          if (vc && (w.derived ?? {})['वचन'] !== vc) { (w.derived ??= {})['वचन'] = vc; agreedVacana++; }
        }
        // कारक: an adjective plays its noun's part — बुद्धिमान् in बुद्धिमान्
        // रामः गच्छति is the कर्तृ because रामः is. Only into a silence.
        if (!karakaOf(w)) {
          const k = karakaOf(target);
          if (k) { (w.derived ??= {})['कारक'] = k; agreedKaraka++; }
        }
        break;
      }
    }
  }

  // reader view: DIFFICULTY order by `segment` alone — never by length.
  // These are independent axes (see lengthOf): a long passage built from
  // grammar the reader already owns is EASIER per-word than a short sentence
  // carrying a new rule. Sorting on length would push exactly the
  // consolidation passages we want mid-tier to the end of the reader.
  //
  // Ties break by `order` when authored (see below), then by id. Id order is
  // AUTHORING order and disagrees with pedagogical order on ~33% of pairs —
  // ex119-130 were written late but belong at tier 5 — so it is only ever a
  // stable-sort fallback, never a meaningful sequence.
  // Within one tier, keep a chapter's readings TOGETHER. 25 of 57 tiers have
  // more than one chapter in them, and the old fallback was `id` — authoring
  // order — so chapters interleaved arbitrarily: the reader got kāraka, then
  // sandhi, then kāraka again. That produced 70 topic switches across 223
  // readings, a change every 3.2 readings, 28 of them a single reading before
  // jumping away. Grouping by chapter inside the tier removes the thrash
  // without touching difficulty order, which `segment` still owns entirely.
  //
  // Chapter order within a tier follows the syllabus, so it is a pedagogical
  // decision rather than a filename artefact; chapters absent from the
  // syllabus sort last, alphabetically.
  const chapterRank = new Map<string, number>();
  syllabusOrder().forEach((id, i) => chapterRank.set(id, i));
  const rank = (ch: string) => chapterRank.get(ch) ?? 500;

  const cmpReading = (a: any, b: any) =>
    (a.segment ?? 9999) - (b.segment ?? 9999) ||
    (a.order ?? 0) - (b.order ?? 0) ||
    rank(a.chapter) - rank(b.chapter) ||
    String(a.chapter).localeCompare(String(b.chapter)) ||
    String(a.id).localeCompare(String(b.id));

  // A READ-THROUGH chapter — one whose readings are ALL attested text — is read
  // in its own order as a contiguous block, not shuffled verse-by-verse with six
  // other texts by difficulty. (The graded chapters still braid by difficulty;
  // that braid IS the grading, and it is left untouched.) Each block is anchored
  // at its easiest reading's segment — the text becomes available where its
  // gentlest verse would — and reads internally in (segment, id) order.
  const byCh = new Map<string, any[]>();
  for (const r of flat) (byCh.get(r.chapter) ?? byCh.set(r.chapter, []).get(r.chapter)!).push(r);
  const readThrough = new Set(
    [...byCh].filter(([, rs]) => rs.length && rs.every((r) => r.kind === 'attested')).map(([ch]) => ch)
  );

  type Unit = { anchor: number; chRank: number; chapter: string; firstId: string; items: any[] };
  const units: Unit[] = [];
  for (const r of flat) {
    if (readThrough.has(r.chapter)) continue; // handled as a block below
    units.push({ anchor: r.segment ?? 9999, chRank: rank(r.chapter), chapter: r.chapter, firstId: r.id, items: [r] });
  }
  for (const ch of readThrough) {
    const rs = byCh.get(ch)!.slice().sort(cmpReading);
    units.push({ anchor: rs[0].segment ?? 9999, chRank: rank(ch), chapter: ch, firstId: rs[0].id, items: rs });
  }
  units.sort(
    (a, b) =>
      a.anchor - b.anchor ||
      a.chRank - b.chRank ||
      a.chapter.localeCompare(b.chapter) ||
      a.firstId.localeCompare(b.firstId)
  );
  const graded = units.flatMap((u) => u.items);

  // The path (content/path.yaml) comes first, in its own order: each of its
  // readings carries its stage. Everything else follows as it always has.
  const stages = pathStages();
  const byId = new Map(graded.map((r) => [r.id, r]));
  const onPath: any[] = [];
  stages.forEach((s, i) => {
    for (const e of s.readings) {
      const r = byId.get(e.id);
      if (!r) throw new Error(`content/path.yaml: no reading ${e.id}`);
      if (r.stage) throw new Error(`content/path.yaml: ${e.id} is listed twice`);
      r.stage = i + 1;
      onPath.push(r);
    }
  });
  const sequence = [...onPath, ...graded.filter((r) => !r.stage)];

  /*
    The saṃhitā — the sentence as Sanskrit is written, with its sandhi.
    Readings are authored as padas; this joins them with vidyut-sandhi (see
    scripts/lib/sandhi.ts) and keeps, for each written word, the pada tokens
    it came from. Kept only where it differs from the padas. Vedic text is
    left alone: its accents and its sandhi are not the classical joiner's.
    Done last, once every word has its वचन: a dual in ई, ऊ or ए does not join.
  */
  for (const r of sequence) {
    const ws: any[] = r.words ?? [];
    delete r.samhita;
    // …nor a sandhi chapter display (वाक् अत्र → वाग् अत्र): joining it would
    // apply the very rule it shows, and print वागत्र → वागत्र.
    if (r.sentence && !/rigveda/.test(r.chapter ?? '') && !/[→=+]/.test(String(r.sentence))) {
      const anus = (x: string) => x.replace(/ं$/, 'म्');
      let cursor = 0;
      const sam = samhitaOf(String(r.sentence), (clean) => {
        let w: any = null;
        for (let k = cursor; k < ws.length; k++) if (anus(ws[k].form) === anus(clean)) { w = ws[k]; cursor = k + 1; break; }
        w ??= ws.find((x: any) => anus(x.form) === anus(clean));
        return w ? { lemma: w.lemma, vocative: (w.notes ?? []).some((n: any) => n.term === 'सम्बोधन'),
          dual: w.derived?.['वचन'] === 'द्विवचन' || (w.notes ?? []).some((n: any) => n.term === 'द्विवचन') } : null;
      });
      const padas = String(r.sentence).replace(/॥/g, ' ॥ ').replace(/।/g, ' । ').split(/\s+/).filter(Boolean);
      if (sam.map((x) => x.text).join(' ') !== padas.join(' ')) { r.samhita = sam; samhitaBuilt++; }
    }
  }

  // Gloss-coverage check. The reader matches each sentence token against the
  // `words` table by exact form; a miss renders the token bare with no gloss
  // and no error. That silence is the danger — it looks like a deliberate
  // ungloss. Long prose passages are where it bites (a trailing comma is
  // enough), so report it at build time rather than leaving it to be noticed.
  // Scoped to PROSE — see the skip below. Anusvāra is normalised because ग्रामं and
  // ग्रामम् are the same word — a corpus-wide orthographic split that silently
  // detached glosses in 12 readings before this check existed.
  const anusvara = (s: string) => s.replace(/ं$/, 'म्');
  const orphans: string[] = [];
  for (const r of sequence) {
    const forms = new Set((r.words ?? []).map((w: any) => anusvara(w.form)));
    if (!forms.size) continue;
    // Skip tables and the "क + ख → ग" sandhi display syntax: unglossed tokens
    // are correct in both. Tables are detected by SHAPE via the shared module,
    // not by the `kind` field — ex094 is a paradigm that never declared itself
    // one, so a kind-based test reported all 24 of its cells as missing glosses.
    if (isRectangular(parseGrid(r.sentence)) || String(r.sentence ?? '').includes('→')) continue;
    const toks = String(r.sentence ?? '')
      .replace(/[।॥,;—"“”?!]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
      .map(anusvara);
    const missed = toks.filter((t) => !forms.has(t));
    const unused = [...forms].filter((f: any) => !toks.includes(f));
    if (missed.length || unused.length) {
      orphans.push(
        `  ${r.id}: ${missed.length ? `${missed.length} token(s) with no gloss [${missed.slice(0, 4).join(' ')}]` : ''}` +
          `${missed.length && unused.length ? ', ' : ''}` +
          `${unused.length ? `${unused.length} gloss entr(ies) matching no token [${unused.slice(0, 4).join(' ')}]` : ''}`
      );
    }
  }
  if (orphans.length) {
    console.warn(`\n⚠ gloss/token mismatches in ${orphans.length} reading(s):`);
    for (const o of orphans.slice(0, 15)) console.warn(o);
    if (orphans.length > 15) console.warn(`  … and ${orphans.length - 15} more`);
    console.warn('');
  }

  // Dense display position, derived. `segment` is the AUTHORED tier and is
  // deliberately sparse (see the ×10 convention in _syllabus.yaml): tiers were
  // packed 1..57 with no gaps, so inserting a consolidation passage between
  // tiers 5 and 6 meant renumbering every reading above it. Authors now number
  // in 10s and insert freely; `position` is what the reader counts with, and it
  // is recomputed on every build so it can never drift from the authored order.
  sequence.forEach((r, i) => (r.position = i + 1));

  // each word's first appearance on the path, and each pattern's (scripts/lib/patterns.ts)
  const unlined = markFirsts(onPath);
  // build:quiz runs this twice: the first time usage.json is not there, and no
  // verb has its गण yet, so only the second can judge the file
  if (unlined.length && Object.keys(GANAS).length) throw new Error(`content/patterns.yaml:\n  ${unlined.join('\n  ')}`);

  // Written without indentation, and each reading once: Cloudflare Pages takes no
  // file over 25 MiB (scripts/check-size.ts). A chapter is its id and title; its
  // readings are those of the sequence that name it.
  const headings = chapters.map(({ readings: _, ...c }) => c);
  fs.writeFileSync(OUTPUT, JSON.stringify({ chapters: headings, path: stages.map(({ title, note, work, teaches, tale: t }) => ({ title, note, ...(work && { work }), teaches, ...(t && { tale: { text: t.text, part: t.part, from: t.from, title: t.title, note: t.note } }) })), sequence }));
  if (agreedLinga) console.log(`  ${agreedLinga} लिङ्ग taken from the noun a विशेषण agrees with`);
  if (agreedVacana) console.log(`  ${agreedVacana} वचन taken from the noun a विशेषण agrees with`);
  if (agreedSubject) console.log(`  ${agreedSubject} प्रथमा कारक taken from the verb the word agrees with (${impliedWins} clause(s) with अस्ति understood)`);
  if (agreedKaraka) console.log(`  ${agreedKaraka} कारक taken from the noun a विशेषण agrees with`);
  if (agreedVacanaFromVerb) console.log(`  ${agreedVacanaFromVerb} वचन taken from the verb a subject agrees with`);
  if (formed) console.log(`  ${formed} verb(s) given their formation`);
  console.log(`  ${samhitaBuilt} reading(s) given their saṃhitā by vidyut-sandhi`);
  console.log(
    `Wrote ${flat.length} readings — ${chapters.length} topical chapters + sequence view → ${path.relative(process.cwd(), OUTPUT)}`
  );
}

main();
