#!/usr/bin/env bun
/**
 * build-quiz.ts — quiz data derived from vidyut, not from hand-written tags.
 *
 * The first version asked "which विभक्ति?" using the word's `term` tags as the
 * answer. That was wrong twice over:
 *
 *   - वनम् is प्रथमा AND द्वितीया. Every neuter is. Asking for one marks the
 *     other wrong, contradicting the corpus's own text (ex172: "the प्रथमा and
 *     द्वितीया are always identical in the neuter").
 *   - The tags disagreed with each other: फलम् was asked as प्रथमा in ex182 and
 *     द्वितीया in ex008. Same form, same question, opposite answers.
 *
 * Patching around it with ending heuristics was the wrong fix. The right one is
 * to ask the grammar engine: derive every (linga, vibhakti, vacana) cell of a
 * stem and see which ones actually produce this surface form. If exactly one
 * does, the form determines its case and the question is fair. If several do,
 * the form does NOT determine its case and no amount of phrasing makes "which
 * विभक्ति?" answerable — so we ask what the word is doing instead, which the
 * sentence genuinely settles.
 *
 * Gender is an input to derivation, not an output, so vidyut cannot supply it.
 * Three sources narrow it, in this order of authority:
 *   1. the corpus — intersect the lingas that can produce EVERY attested form
 *      of the stem. ग्रामः only exists as Pum, so ग्राम is masculine and its
 *      ग्रामम् is unambiguously द्वितीया.
 *   2. static/data/vocabulary.json — `partOfSpeech: n.noun` etc., for stems the
 *      corpus does not disambiguate (वन appears only as वनम्/वने).
 *   3. data/mw-linga.tsv — Monier-Williams, the lexicon Ambuda seeds from.
 *      See scripts/import-mw.ts for how it is projected out of MW.
 *
 * WHY MW IS THIRD AND NOT FIRST. It is a union over every sense of a headword,
 * so it is generous where the corpus is exact: गृह comes back f,m,n and सुख
 * comes back m,n. Used as the answer it would assert a gender the text does not
 * support; used as a BOUND it is exactly right — it says which genders are
 * possible, and derivation against the annotated विभक्ति says which one is here.
 * That is the same shape as the dhātupāṭha fix for verbs: the dictionary
 * proposes, the derivation disposes.
 *
 * Where the corpus offers no evidence at all — a stem attested once, in a form
 * every gender produces — MW's own answer stands, but only when MW gives ONE
 * gender. This is what closes most of the backlog: of the 382 stems with no
 * settled गender, MW knows 344 and 199 of those are unambiguous in MW itself.
 *
 * A stem MW records with no gender is not a gap. `m:f:n` is the mfn adjective
 * pattern and `ind` is an indeclinable; neither has a gender of its own to
 * carry, so those stems are left unset deliberately rather than guessed at.
 *
 * Emits a cache so the reader build does not pay the WASM cost on every run.
 */
import { mendSubantas } from './lib/mend-subantas';
import { rememberTexts } from './lib/remember-texts';
import * as fs from 'fs';
import * as path from 'path';
import { deaccent, phraseAround } from '../src/lib/usage/normalize';
import {
  ALL_MARKERS as ALL_TYPE_MARKERS, KNOWN_VALUES, WORD_TYPES, typeOf
} from '../src/lib/usage/schema';
import { AVYAYA_BHEDA } from '../src/lib/usage/lexical';

/*
  Every tag that is legal on a कृदन्त — its own dimension values and names, plus
  any type marker, which is identity and legal anywhere.

  Used to stop a GUESS from contradicting the author. रd032 annotates the Vedic
  ग॒त as मध्यमपुरुष, a second-person imperative of गम् — and गत is also, as a
  string, the क्त participle of the same root. The derivation cannot tell them
  apart and happily called it a कृदन्त, which made the author's own मध्यमपुरुष a
  misplaced tag on a type that has no पुरुष. A derivation may fill a silence; it
  may not overrule a sentence someone has already read.
*/
const KRIDANTA_LEGAL = (() => {
  const t = WORD_TYPES.find((x) => x.id === 'kridanta')!;
  return new Set<string>([
    ...t.dimensions.flatMap((d) => d.values), ...t.dimensions.map((d) => d.name),
    ...ALL_TYPE_MARKERS
  ]);
})();
import {
  groupFor, sarvanamaGroupFor, isSarvanama, GANA_DEV, LAKARA_ORDER,
  SUBANTA_GROUPS, SARVANAMA_GROUPS, finalSound
} from '../src/lib/usage/taxonomy';

const CORPUS = path.join(process.cwd(), 'static/data/readings.json');
const VOCAB = path.join(process.cwd(), 'static/data/vocabulary.json');
const MW = path.join(process.cwd(), 'data/mw-linga.tsv');
const WASM_DIR = path.join(process.cwd(), 'static/wasm/vidyut-prakriya/');
const OUT = path.join(process.cwd(), 'static/data/quiz-cells.json');
const USAGE_OUT = path.join(process.cwd(), 'static/data/usage.json');

const LINGAS = ['Pum', 'Stri', 'Napumsaka'] as const;
const VIBHAKTIS = [
  'Prathama', 'Dvitiya', 'Trtiya', 'Caturthi',
  'Panchami', 'Sasthi', 'Saptami', 'Sambodhana'
] as const;
const VACANAS = ['Eka', 'Dvi', 'Bahu'] as const;

/** vidyut key → the Devanagari name the corpus and the reader use. */
const VIB_DEV: Record<string, string> = {
  Prathama: 'प्रथमा', Dvitiya: 'द्वितीया', Trtiya: 'तृतीया', Caturthi: 'चतुर्थी',
  Panchami: 'पञ्चमी', Sasthi: 'षष्ठी', Saptami: 'सप्तमी', Sambodhana: 'सम्बोधन'
};
const VIB_DEV_SET = new Set(['प्रथमा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'सम्बोधन']);
const LINGA_DEV: Record<string, string> = {
  Pum: 'पुंलिङ्ग', Stri: 'स्त्रीलिङ्ग', Napumsaka: 'नपुंसकलिङ्ग'
};
const VAC_DEV: Record<string, string> = {
  Eka: 'एकवचन', Dvi: 'द्विवचन', Bahu: 'बहुवचन'
};

// ── तिङन्त ──────────────────────────────────────────────────────────────
const PURUSHAS = ['Prathama', 'Madhyama', 'Uttama'] as const;
const PUR_DEV: Record<string, string> = {
  Prathama: 'प्रथमपुरुष', Madhyama: 'मध्यमपुरुष', Uttama: 'उत्तमपुरुष'
};
const LAK_KEY: Record<string, string> = {
  'लट्': 'Lat', 'लङ्': 'Lan', 'लिट्': 'Lit', 'लुट्': 'Lut', 'लृट्': 'Lrt',
  'लोट्': 'Lot', 'विधिलिङ्': 'VidhiLin', 'आशीर्लिङ्': 'AshirLin',
  'लुङ्': 'Lun', 'लृङ्': 'Lrn'
};

/**
 * Root → (aupadeśika, gaṇa), the dhātupāṭha spelling vidyut needs.
 *
 * The corpus records only the citation form (गम्), and a wrong gaṇa silently
 * derives a different verb rather than failing — so every entry here was
 * checked by deriving a form the corpus actually uses and comparing. Roots
 * whose spelling could not be confirmed are omitted rather than guessed;
 * they surface in the build's "root not in the dhātu table" count.
 */
/*
  A root's गण, as this file carries it, may name its अन्तर्गण after a colon:
  'Curadi:Akusmiya'. The engine needs the अन्तर्गण to conjugate such a root
  (घटादि roots shorten their causative vowel, कुटादि roots take no गुण), and
  dhatu-map.json holds it as an entry's third member. A dhātupāṭha can list one
  spelling twice in a गण, inside an अन्तर्गण and outside it, so the pair is
  one candidate string, not a lookup: the two entries stay two candidates.
  dhatu() builds the engine's input from it; bareGana() drops it where only the
  class is wanted.
*/
function dhatu(aup: string, g: string, sanadi: string[] = [], prefixes: string[] = []) {
  const [gana, antargana] = g.split(':');
  return { aupadeshika: aup, gana, ...(antargana ? { antargana } : {}), sanadi, prefixes };
}
const bareGana = (g: string) => g.split(':')[0];

const DHATU: Record<string, [string, string]> = {
  'भू': ['BU', 'Bhvadi'], 'वस्': ['vasa~', 'Bhvadi'], 'पठ्': ['paWa~', 'Bhvadi'],
  'पच्': ['qupaca~^', 'Bhvadi'], 'रक्ष्': ['rakza~', 'Bhvadi'], 'वद्': ['vada~', 'Bhvadi'],
  'क्रुध्': ['kruDa~', 'Divadi'], 'तुष्': ['tuza~', 'Divadi'], 'रुच्': ['ruca~\\', 'Bhvadi'],
  'नी': ['RI\\Y', 'Bhvadi'], 'ज्ञा': ['jYA\\', 'Kryadi'], 'श्रु': ['Sru\\', 'Bhvadi'],
  'कृ': ['qukf\\Y', 'Tanadi'], 'गम्': ['ga\\mx~', 'Bhvadi'], 'दा': ['qudA\\Y', 'Juhotyadi'],
  'दृश्': ['df\\Si~r', 'Bhvadi'], 'अस्': ['asa~', 'Adadi'], 'इष्': ['izu~', 'Tudadi'],
  'स्था': ['zWA\\', 'Bhvadi'], 'प्रच्छ्': ['pra\\Ca~', 'Tudadi'], 'खाद्': ['KAdf~', 'Bhvadi'],
  'चिन्त्': ['citi~', 'Curadi'], 'या': ['yA\\', 'Adadi'], 'पत्': ['patx~', 'Bhvadi'],
  'भी': ['YiBi\\', 'Juhotyadi'], 'इ': ['i\\R', 'Adadi'], 'हन्': ['ha\\na~', 'Adadi'],
  'लभ्': ['qula\\Ba~\\', 'Bhvadi'], 'मन्': ['ma\\na~\\', 'Divadi'], 'सद्': ['za\\dx~', 'Bhvadi']
};


/**
 * Preverbs tried when a form does not derive from the bare root.
 *
 * आगच्छति, प्रभवति and अधीते are गम्, भू and इ with an उपसर्ग fused on, and vidyut
 * takes the prefix as a separate input — without it the whole form derives to
 * nothing. Trying the common preverbs recovered 19 of the 45 forms that
 * otherwise fell out of the index.
 */
const UPASARGAS = [
  'A', 'pra', 'sam', 'vi', 'ni', 'anu', 'upa', 'aDi', 'ava',
  'ud', 'pari', 'prati', 'apa', 'aBi', 'nis', 'dus', 'su'
];

function toSlp1(dev: string): string | null {
  const map: Record<string, string> = {
    'अ':'a','आ':'A','इ':'i','ई':'I','उ':'u','ऊ':'U','ऋ':'f','ॠ':'F','ए':'e','ऐ':'E','ओ':'o','औ':'O',
    'क':'k','ख':'K','ग':'g','घ':'G','ङ':'N','च':'c','छ':'C','ज':'j','झ':'J','ञ':'Y',
    'ट':'w','ठ':'W','ड':'q','ढ':'Q','ण':'R','त':'t','थ':'T','द':'d','ध':'D','न':'n',
    'प':'p','फ':'P','ब':'b','भ':'B','म':'m','य':'y','र':'r','ल':'l','व':'v',
    'श':'S','ष':'z','स':'s','ह':'h',
    'ा':'A','ि':'i','ी':'I','ु':'u','ू':'U','ृ':'f','ॄ':'F','े':'e','ै':'E','ो':'o','ौ':'O','ं':'M','ः':'H'
  };
  let out = '';
  const chars = [...dev];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (c === '्') continue;
    const m = map[c];
    if (m === undefined) return null;
    out += m;
    const isCons = /[कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह]/.test(c);
    const next = chars[i + 1];
    if (isCons && next !== '्' && !(next && /[ािीुूृॄेैोौ]/.test(next))) out += 'a';
  }
  return out;
}

/**
 * SLP1 → Devanagari, for showing vidyut's own output.
 *
 * The cache only ever needed Devanagari → SLP1, because it asks "does this
 * corpus form derive?" and throws the engine's spelling away. The प्रयोग grid
 * shows the UNATTESTED cells too, and those forms exist only as vidyut emits
 * them, so they have to come back the other way.
 */
const SLP_VOWEL: Record<string, string> = {
  a: 'अ', A: 'आ', i: 'इ', I: 'ई', u: 'उ', U: 'ऊ', f: 'ऋ', F: 'ॠ',
  e: 'ए', E: 'ऐ', o: 'ओ', O: 'औ'
};
const SLP_MATRA: Record<string, string> = {
  a: '', A: 'ा', i: 'ि', I: 'ी', u: 'ु', U: 'ू', f: 'ृ', F: 'ॄ', x: 'ॢ',
  e: 'े', E: 'ै', o: 'ो', O: 'ौ'
};
const SLP_CONS: Record<string, string> = {
  k: 'क', K: 'ख', g: 'ग', G: 'घ', N: 'ङ', c: 'च', C: 'छ', j: 'ज', J: 'झ', Y: 'ञ',
  w: 'ट', W: 'ठ', q: 'ड', Q: 'ढ', R: 'ण', t: 'त', T: 'थ', d: 'द', D: 'ध', n: 'न',
  p: 'प', P: 'फ', b: 'ब', B: 'भ', m: 'म', y: 'य', r: 'र', l: 'ल', v: 'व',
  S: 'श', z: 'ष', s: 'स', h: 'ह'
};
function toDeva(slp: string): string {
  let out = '';
  let i = 0;
  while (i < slp.length) {
    const c = slp[i];
    if (SLP_CONS[c]) {
      out += SLP_CONS[c];
      const n = slp[i + 1];
      if (n !== undefined && SLP_MATRA[n] !== undefined) { out += SLP_MATRA[n]; i += 2; }
      else { out += '्'; i += 1; }
      continue;
    }
    if (SLP_VOWEL[c]) { out += SLP_VOWEL[c]; i++; continue; }
    if (c === 'M') { out += 'ं'; i++; continue; }
    if (c === 'H') { out += 'ः'; i++; continue; }
    i++;
  }
  return out;
}

async function loadVidyut() {
  console.error = () => {};
  const raw = await import(WASM_DIR + 'vidyut_prakriya.js');
  const bytes = await Bun.file(WASM_DIR + 'vidyut_prakriya_bg.wasm').arrayBuffer();
  await raw.default({ module_or_path: bytes });
  const { v, save } = rememberTexts(raw.Vidyut.init(), bytes);
  process.on('exit', save);
  return mendSubantas(v);
}

async function main() {
  const corpus = JSON.parse(fs.readFileSync(CORPUS, 'utf-8')).sequence as any[];
  const v = await loadVidyut();

  // Gender hints from the project's own lexicon.
  const lexGender = new Map<string, string>();
  if (fs.existsSync(VOCAB)) {
    const vocab = JSON.parse(fs.readFileSync(VOCAB, 'utf-8'));
    for (const w of vocab.words ?? []) {
      const g = /^m\./.test(w.partOfSpeech) ? 'Pum'
        : /^f\./.test(w.partOfSpeech) ? 'Stri'
          : /^n\./.test(w.partOfSpeech) ? 'Napumsaka' : null;
      if (g && w.stem) lexGender.set(w.stem, g);
    }
  }

  /*
    Monier-Williams, as a bound on which genders a stem can take.

    Two maps, because "MW says this stem is masculine or neuter" and "MW says
    this stem has no gender" are different facts and only the first is a
    candidate list. `mwNone` holds the adjectives and indeclinables — stems that
    correctly have no लिङ्ग — so a later report can tell them apart from stems
    MW has simply never heard of.
  */
  const mwGender = new Map<string, string[]>();
  const mwNone = new Set<string>();
  const MW_DEV: Record<string, string> = { m: 'Pum', f: 'Stri', n: 'Napumsaka' };
  if (fs.existsSync(MW)) {
    for (const line of fs.readFileSync(MW, 'utf-8').split('\n')) {
      if (!line || line.startsWith('#')) continue;
      const [stem, g, kind] = line.split('\t');
      const gs = (g ?? '').split(',').filter(Boolean).map((x) => MW_DEV[x]).filter(Boolean);
      /*
        Stems MW records both as a noun and as an mfn adjective still vote.

        They are the obvious thing to distrust, because the genders listed
        belong to the noun senses and the corpus may mean the adjective —
        पुस्तक is exactly that trap: MW gives `m.` for "a protuberant ornament"
        and `mf(ikA)n.` for "a manuscript, book", which is the only sense this
        corpus ever uses, so the m. broke a tie the wrong way and printed
        पुंलिङ्ग on a neuter.

        Excluding them was measured against scripts/check-linga.ts and is not
        worth it: 201/201 right and 66 stems left blank, against 227/228 right
        and 39 blank when they vote. Twenty-six true answers is a bad price for
        one false one, and the false one has a proper home — vocabulary.json is
        consulted BEFORE this and is where a stem MW is wrong about belongs.
        The fixture is what makes that a measurement instead of a preference.
      */
      if (gs.length) mwGender.set(stem, gs);
      else mwNone.add(stem);
    }
  } else {
    console.log(`  note: ${path.relative(process.cwd(), MW)} absent — gender falls back to corpus evidence alone`);
  }

  // Every surface form the corpus uses, grouped by stem.
  //
  // Deaccented on the way in. The Ṛgveda readings carry Vedic accents (दे॒वम्,
  // दे॒वेषु॑) and `toSlp1` has no mapping for those marks, so it returned null and
  // the form fell out of the cache entirely — all 196 accented (lemma, form)
  // pairs in the corpus were missing, including every oblique of देव. Accents are
  // display data; they never belong in a lookup key.
  const formsByStem = new Map<string, Set<string>>();
  /*
    Forms whose विसर्ग the sentence ate.

    रामः + इति is राम इति: before a vowel, the विसर्ग of a nominative singular
    simply goes (6.1.114 ससजुषो रुः, then 6.1.109's elision), and what stands in
    the text is a bare stem-shaped word. vidyut is asked to place अन्ध and
    answers सम्बोधन — correctly, for that string — while the sentence plainly
    means अन्धः, प्रथमा. Three of the five surviving disagreements were this, and
    one of them says so in its own note: "पुत्रः → पुत्र, visarga dropped before आ".

    So the विसर्ग is offered back as a SECOND candidate, and only where the
    sandhi could actually have happened: the word ends in a vowel and the next
    word in the sentence begins with one. Restoring unconditionally would let
    every vocative be read as a nominative and make the whole corpus vaguer;
    conditioned on the environment, it recovers exactly the words the rule ate.
  */
  const restorable = new Set<string>();
  const VOWEL_START = /^[अआइईउऊऋॠऌएऐओऔ]/;
  /*
    Vowel-final in SOUND, which is not the same as ending in a vowel SIGN.
    अन्ध ends in the letter ध and is "andha" — the inherent अ is there and
    unwritten. What makes a word consonant-final is the virāma, so that is what
    to test for. Getting this backwards excluded the very three words the
    restoration exists for.
  */
  const vowelFinal = (f: string) => !!f && !/[्ःं]$/.test(f);
  for (const r of corpus) {
    const ws = r.words ?? [];
    for (let i = 0; i < ws.length; i++) {
      const w = ws[i];
      if (!w.lemma) continue;
      const stem = deaccent(w.lemma);
      const form = deaccent(w.form);
      if (!formsByStem.has(stem)) formsByStem.set(stem, new Set());
      formsByStem.get(stem)!.add(form);

      const next = ws[i + 1] ? deaccent(ws[i + 1].form) : '';
      // A consonant-final form cannot have lost a विसर्ग; an अ-final one can.
      if (VOWEL_START.test(next) && vowelFinal(form)) {
        restorable.add(stem + '|' + form);
      }
      /*
        6.1.132 एतत्तदोः सुलोपोऽकोरनञ्समासे हलि — एतद् and तद् drop सु before a
        CONSONANT, which is why एष धर्मः is एषः धर्मः and सः is often स. A
        different environment from the विसर्ग rule above (that one needs a
        following vowel), and worth its own line because these two pronouns are
        the commonest subjects in the language.
      */
      if ((stem === 'तद्' || stem === 'एतद्') && next && !VOWEL_START.test(next) && vowelFinal(form)) {
        restorable.add(stem + '|' + form);
      }
    }
  }

  /**
   * Cells for a form, plus the ones its lost विसर्ग would have opened.
   *
   * Merged rather than substituted: अन्ध really is सम्बोधन as a string, and
   * अन्धः really is प्रथमा, so both belong in the candidate set and the
   * annotation chooses. Callers that have a (stem, form) pair use this; the raw
   * cellsFor stays for callers that only have a stem spelling to test.
   */
  function cellsWithSandhi(stemSlp: string, formSlp: string, key: string): Array<[string, string, string]> {
    const base = cellsFor(stemSlp, formSlp);
    if (!restorable.has(key)) return base;
    const extra = cellsFor(stemSlp, formSlp + 'H');
    if (!extra.length) return base;
    const seen = new Set(base.map((c) => c.join('|')));
    return [...base, ...extra.filter((c) => !seen.has(c.join('|')))];
  }

  /** Which (linga, vibhakti, vacana) cells of `stem` produce `form`? */
  const memo = new Map<string, Array<[string, string, string]>>();
  function cellsFor(stemSlp: string, form: string): Array<[string, string, string]> {
    const key = stemSlp + '|' + form;
    const hit = memo.get(key);
    if (hit) return hit;
    const out: Array<[string, string, string]> = [];
    const seen = new Set<string>();
    for (const pratipadika of pratipadikas(stemSlp))
      for (const lg of LINGAS) {
        /*
          An ā-final stem declined as a bare (basic) FEMININE is the paradigm no
          grammar has — सेना without टाप् gives सेनाः as a nominative singular
          (see pratipadikas). Offered alongside the real ṭāp declension it made
          every ā-feminine plural and dual look ambiguous in number: कन्याः
          "could be singular", कन्ये "could be singular", and वचन went
          underived on all of them. The masculine basic reading stays (गोपाः,
          विश्वपाः are real ā-stem masculines), as does the feminine basic
          ī-stem (धीः, श्रीः).
        */
        if ('basic' in pratipadika && /A$/.test(stemSlp) && lg === 'Stri') continue;
        for (const vb of VIBHAKTIS)
          for (const vc of VACANAS) {
            try {
              const res = v.deriveSubantas({ pratipadika, linga: lg, vibhakti: vb, vacana: vc });
              if (!res.some((p: any) => p.text === form)) continue;
              const k = `${lg}|${vb}|${vc}`;
              if (seen.has(k)) continue;
              seen.add(k);
              out.push([lg, vb, vc]);
            } catch { /* this cell does not derive */ }
          }
      }
    memo.set(key, out);
    return out;
  }

  // `vibhaktis` is what quizFor() in build-readings.ts reads, and it stays
  // exactly as it was. `cells` is added beside it: the (विभक्ति, वचन) pairs the
  // form fills, which the same derivation already computed and then threw away.
  // Number cannot come from the annotation — only 5% of case-tagged words carry
  // a वचन tag — so the प्रयोग grid's second axis has to come from here.
  /** (stem|form) → its (विभक्ति, वचन) pairs, for build-readings' वचन fallback. */
  const lemmaCells: Record<string, Array<[string, string]>> = {};
  const cells: Record<
    string,
    { linga: string | null; vibhaktis: string[]; cells: Array<[string, string]>; anyVibhaktis?: string[] }
  > = {};
  let resolved = 0, ambiguous = 0, underivable = 0;
  /** Genders MW supplied where the corpus had nothing to weigh, and the tie-breaks it settled. */
  const mwOnly = new Map<string, string>();
  const mwConflicts: string[] = [];
  /** Stems left without a लिङ्ग, split by whether MW says there is one to find. */
  const mwRightlyBlank: string[] = [];
  const mwStillUnknown: string[] = [];
  let mwBroke = 0;

  /** अस्मद् and युष्मद् have no gender at all — one paradigm, not three. */
  const GENDERLESS = new Set(['अस्मद्', 'युष्मद्']);

  /** Per-stem results the प्रयोग index reuses rather than recomputing. */
  const stemInfo = new Map<string, { stemSlp: string; linga: string | null; isPronoun: boolean; isSarvadi: boolean }>();
  /*
    A gender the FORM settles, for stems whose own gender is not settled.

    An adjective has no gender of its own — द्वितीय is masculine in द्वितीयः and
    feminine in द्वितीया — so its stem-level vote ties and the word went without.
    But द्वितीयः derives only as a masculine: that is a fact about the form, not a
    vote. Where every cell this form can fill (narrowed by the विभक्ति/वचन the
    corpus wrote on it) is one gender, that gender is the occurrence's. The same
    shape krtLinga already uses for participles, applied to every nominal.
  */
  const formLinga: Record<string, string> = {};

  // ── what the corpus itself says a form is ──────────────────────────────
  //
  // The annotation is the primary evidence and the engine is the secondary.
  // कूपे is ambiguous as a string — vidyut offers सप्तमी एक, प्रथमा द्वि, द्वितीया
  // द्वि, सम्बोधन एक/द्वि — but the reading it stands in says सप्तमी, and that is
  // not a guess. Intersecting the two settles 96% of forms; asking the engine
  // alone smeared one word across five cells.
  const annot = new Map<string, { vib: Set<string>; vac: Set<string> }>();
  /** Every annotated occurrence of a stem, kept separate — see the note below. */
  const annotOcc = new Map<string, Array<{ form: string; vib: string; vac: string | null }>>();
  const VIB_SET = new Set(Object.values(VIB_DEV));
  const VAC_SET = new Set(Object.values(VAC_DEV));

  /**
   * The कारक role a word is tagged with implies its विभक्ति, by 2.3.
   *
   * Many words carry only the role — गोकुले is tagged अधिकरण and nothing else —
   * and without this the form falls back to the engine's five candidates.
   * The mapping is the default assignment only; a role can take another case
   * under specific rules, so it is used strictly as a fallback where no
   * विभक्ति was recorded, never to override one.
   */
  const ROLE_VIB: Record<string, string> = {
    'कर्तृ': 'प्रथमा', 'कर्मन्': 'द्वितीया', 'करण': 'तृतीया',
    'सम्प्रदान': 'चतुर्थी', 'अपादान': 'पञ्चमी', 'सम्बन्ध': 'षष्ठी',
    'अधिकरण': 'सप्तमी'
  };

  /** Stems the corpus tags सर्वनाम anywhere — they inflect for all three genders. */
  const pronouns = new Set<string>();
  /*
    Stems the corpus tags विशेषण anywhere.

    An adjective's gender is a fact about the occurrence, not about the stem —
    सुन्दरः and सुन्दरी are the same word agreeing with different nouns. MW
    marks the obvious ones (`m:f:n`) and they are excluded already, but it also
    lists plenty of adjectives under a single gender because that is the sense
    it happened to record. Asserting that as the stem's gender would print
    "पुंलिङ्ग" beside a word standing next to a feminine noun. The corpus's own
    tag is the more reliable signal here, so it vetoes.
  */
  const adjectives = new Set<string>();
  /** stem → votes for a non-सुबन्त nominal type (taddhita, sankhya). */
  const stemTypeVotes = new Map<string, Map<string, number>>();
  const taddhitaAffix = new Map<string, string>();
  /** Stems the corpus types सर्वादि by marker — the सर्वनाम tag alone misses them. */
  const sarvadiStems = new Set<string>();
  /** indeclinables the corpus attests: stem → count, first gloss, भेद. */
  const avyayaWords = new Map<string, { count: number; gloss: string; bheda: string }>();
  const TADDHITA_AFFIXES = new Set(
    WORD_TYPES.find((t) => t.id === 'taddhita')!.dimensions.find((d) => d.name === 'तद्धित')!.values
  );
  const AVYAYA_BHEDA_VALUES = new Set(
    WORD_TYPES.find((t) => t.id === 'avyaya')!.dimensions.find((d) => d.name === 'अव्यय-भेद')!.values
  );
  for (const r of corpus) {
    for (const w of r.words ?? []) {
      if (!w.lemma) continue;
      if ((w.notes ?? []).some((n: any) => n.term === 'सर्वनाम')) {
        pronouns.add(deaccent(w.lemma));
      }
      if ((w.notes ?? []).some((n: any) => n.term === 'विशेषण')) {
        adjectives.add(deaccent(w.lemma));
      }
      /*
        Which word type the corpus says this stem is, so the प्रयोग index can
        file it there. तद्धित and संख्या stems decline exactly like nouns and
        the machinery below declines them — but filing धनवत् and एक under
        सुबन्त made /usage show three word types and silently absorb the rest,
        which read as "the corpus has no तद्धित" when it has ninety-four.
      */
      {
        const terms = new Set<string>([
          ...(w.notes ?? []).filter((n: any) => n.term).map((n: any) => n.term),
          ...(Object.values(w.derived ?? {}) as string[])
        ]);
        const t = typeOf(terms);
        const st = deaccent(w.lemma);
        if (t?.id === 'sarvadi') sarvadiStems.add(st);
        /*
          Every nominal type votes, not only the interesting ones. When only
          तद्धित occurrences voted, one ग्रामतः — lemma ग्राम, typed तद्धित —
          outvoted forty plain uses of ग्राम and filed the noun under secondary
          derivatives. A vote needs a denominator: the stem goes where MOST of
          its occurrences say it belongs.
        */
        if (t && ['subanta', 'taddhita', 'sankhya'].includes(t.id)) {
          const m = stemTypeVotes.get(st) ?? new Map<string, number>();
          m.set(t.id, (m.get(t.id) ?? 0) + 1);
          stemTypeVotes.set(st, m);
        }
        if (t?.id === 'taddhita') {
          const affix = [...terms].find((x) => TADDHITA_AFFIXES.has(x));
          if (affix) taddhitaAffix.set(st, affix);
        }
        if (t?.id === 'avyaya') {
          const e = avyayaWords.get(st) ?? { count: 0, gloss: '', bheda: '' };
          e.count++;
          if (!e.gloss && w.gloss) e.gloss = String(w.gloss);
          const bh = [...terms].find((x) => AVYAYA_BHEDA_VALUES.has(x)) ?? AVYAYA_BHEDA[st];
          if (bh) e.bheda = bh;
          avyayaWords.set(st, e);
        }
      }
    }
  }

  for (const r of corpus) {
    for (const w of r.words ?? []) {
      if (!w.lemma) continue;
      const notes = w.notes ?? [];
      const v = notes.find((n: any) => VIB_SET.has(n.term));
      const role = notes.find((n: any) => ROLE_VIB[n.term]);
      const vib = v ? v.term : role ? ROLE_VIB[role.term] : null;
      if (!vib) continue;
      const n = notes.find((x: any) => VAC_SET.has(x.term));
      const key = deaccent(w.lemma) + '|' + deaccent(w.form);
      if (!annot.has(key)) annot.set(key, { vib: new Set(), vac: new Set() });
      annot.get(key)!.vib.add(vib);
      if (n) annot.get(key)!.vac.add(n.term);

      /*
        The same annotation, kept per OCCURRENCE as well as unioned.

        `annot` answers "which cells can this form occupy anywhere in the
        corpus", which is the right question for the quiz cache. It is the wrong
        question for gender, and unioning actively destroys the evidence: सुखम्
        is tagged प्रथमा in one reading and द्वितीया in another, so the union is
        {प्रथमा, द्वितीया} — and a masculine सुख can make द्वितीया सुखम्, so the
        masculine survives a test the corpus had already failed it on. The one
        occurrence tagged प्रथमा settles it, because only a neuter has प्रथमा
        सुखम् at all. Scoring per occurrence keeps that.
      */
      const st = deaccent(w.lemma);
      if (!annotOcc.has(st)) annotOcc.set(st, []);
      annotOcc.get(st)!.push({ form: deaccent(w.form), vib, vac: n ? n.term : null });
    }
  }

  /**
   * The cells a form actually occupies, narrowing the engine's candidates by
   * what the corpus asserts. Returns the engine's raw list when the corpus is
   * silent — better a candidate set than nothing — and flags which happened.
   */
  function resolveCells(
    stem: string, form: string, cands: Array<[string, string, string]>
  ): { cells: Array<[string, string, string]>; byAnnotation: boolean } {
    const a = annot.get(stem + '|' + form);
    if (!a || !a.vib.size) return { cells: cands, byAnnotation: false };
    let keep = cands.filter((c) => a.vib.has(VIB_DEV[c[1]]));
    /*
      They DO disagree, and this silence is how a real bug hid for months.
      Falling back makes a wrong cell indistinguishable from an ambiguous one,
      so 44 ā-stem feminines declined by the wrong paradigm looked like ordinary
      under-determination. The fallback is still right — trusting neither is
      better than picking one — but it is no longer the only record:
      scripts/check-derivation.ts counts every disagreement out loud.
    */
    if (!keep.length) return { cells: cands, byAnnotation: false };
    if (a.vac.size) {
      const k = keep.filter((c) => a.vac.has(VAC_DEV[c[2]]));
      if (k.length) keep = k;
    }
    return { cells: keep, byAnnotation: true };
  }

  /*
    How to spell a stem for vidyut — which is not always how the corpus cites it.

    सेना is cited with its स्त्रीप्रत्यय already on it, but vidyut's प्रातिपदिक
    is what stands BEFORE टाप् (4.1.4 अजाद्यतष्टाप्), and it adds the आ itself
    once you say the gender is feminine. Handed `senA`, it declines an ā-final
    stem that never took टाप् at all, and produces a paradigm no grammar has:

        basic senA  →  सेनाः  सेनौ  सेनाः …   प्रथमा एकवचन is सेनाः
        basic sena  →  सेना   सेने  सेनाः …   प्रथमा एकवचन is सेना   ✓

    That was wrong for every ā-stem feminine in the corpus — कन्या, विद्या,
    कथा, सेना, गङ्गा, यशोदा, पूतना, सभा — which is the second declension every
    beginner learns. The quiz asked for the case of सेना and wanted तृतीया.

    Nothing caught it because the engine and the annotation never argue out
    loud: resolveCells falls back to the raw candidates whenever they disagree,
    so 44 wrong cells looked exactly like 44 ambiguous ones. The corpus was
    right every single time and had been saying so all along —
    scripts/check-derivation.ts now makes it say so where someone can hear.

    Rather than special-case the affix, offer both spellings and let the corpus
    choose: the one that derives more of the forms actually attested wins. That
    is the same generate-and-match used for roots and genders, and it degrades
    safely — a stem whose spelling was already right sees no change, and one
    that neither spelling derives keeps what it had.
  */
  /**
   * How to hand a stem to vidyut.
   *
   * A stem the corpus cites with its स्त्रीप्रत्यय already on it — सेना, नदी,
   * देवी — is a `nyap` प्रātipadika, not a `basic` one. vidyut's own word: the
   * flag says "this already ends in a नी/आप् pratyaya", so it declines from
   * there instead of trying to add one. Handed `senA` as `basic` it declines an
   * ā-final stem that never took टाप् and makes प्रथमा एकवचन सेनाः.
   *
   * This replaces a workaround that fed it `sena` — the pre-टाप् stem — and let
   * derivation choose between the two spellings. That got the ā-stems right and
   * could do nothing for the ī-stems, because there is no pre-ङीप् spelling
   * that derives नदी. `nyap` handles both and is what the API is for.
   */
  function pratipadikas(slp: string): Array<Record<string, string>> {
    // धी and स्त्री end in ī and are NOT ङीप् formations; सेना and नदी are.
    // Nothing about the spelling says which, and the gender that would hint at
    // it is what this derivation exists to find out — so offer both and let the
    // attested forms decide, exactly as with everything else here.
    return /[AI]$/.test(slp) && slp.length > 2
      ? [{ basic: slp }, { nyap: slp }]
      : [{ basic: slp }];
  }

  for (const [stem, forms] of formsByStem) {
    const spelt = toSlp1(stem);
    if (!spelt) continue;
    const stemSlp = spelt;

    // Narrow the gender: keep only lingas that can produce EVERY attested form
    // IN THE CASE THE CORPUS ASSIGNS IT.
    //
    // Requiring only that the linga produce the string was too weak. विश्वे is
    // derivable as a feminine of विश्वा, so विश्व came out स्त्रीलिङ्ग on the
    // strength of one Vedic dual — and then its whole expected-form grid was
    // the wrong declension. Demanding agreement with the annotated विभक्ति
    // removes that class of false narrowing.
    // Scored, not intersected. Requiring EVERY form to admit the same linga is
    // too brittle for a corpus with Vedic text in it: नरः, नरस्य, नरौ, नरेण are
    // all plainly masculine, but the Ṛgvedic vocative नरा derives only as a
    // feminine, and that one form emptied the intersection and left नर
    // genderless. Counting instead, a single odd form cannot outvote four.
    //
    // Counted per OCCURRENCE, not per distinct form. A form annotated two
    // different ways in two readings is two pieces of evidence and the stricter
    // one is usually the decisive one — see the note where `annotOcc` is built.
    const lingaScore = new Map<string, number>(LINGAS.map((l) => [l, 0]));
    const derivable: Array<[string, string]> = [];
    for (const form of forms) {
      const slp = toSlp1(form);
      if (!slp) continue;
      const cs = cellsWithSandhi(stemSlp, slp, stem + '|' + form);
      if (!cs.length) continue;           // not a subanta of this stem (verb, indeclinable)
      derivable.push([form, slp]);
    }
    for (const occ of annotOcc.get(stem) ?? []) {
      const slp = toSlp1(occ.form);
      if (!slp) continue;
      const cs = cellsWithSandhi(stemSlp, slp, stem + '|' + occ.form);
      if (!cs.length) continue;
      let fit = cs.filter((c) => VIB_DEV[c[1]] === occ.vib);
      // The engine and the annotation disagreeing is itself information we do
      // not have — fall back to the engine's candidates rather than scoring
      // nothing, exactly as resolveCells does.
      if (!fit.length) fit = cs;
      else if (occ.vac) {
        const k = fit.filter((c) => VAC_DEV[c[2]] === occ.vac);
        if (k.length) fit = k;
      }
      for (const lg of new Set(fit.map((c) => c[0]))) {
        lingaScore.set(lg, (lingaScore.get(lg) ?? 0) + 1);
      }
    }
    /*
      Forms the corpus never annotated still count, once each. Without this a
      stem whose every occurrence lacks a विभक्ति tag would score zero and lose
      the gender it used to have — the annotated evidence is better, not the
      only evidence.
    */
    if (![...lingaScore.values()].some((n) => n > 0)) {
      for (const [form, slp] of derivable) {
        const { cells: fit } = resolveCells(stem, form, cellsWithSandhi(stemSlp, slp, stem + '|' + form));
        for (const lg of new Set(fit.map((c) => c[0]))) {
          lingaScore.set(lg, (lingaScore.get(lg) ?? 0) + 1);
        }
      }
    }
    if (!derivable.length) {
      underivable++;
      /*
        No form of this stem derives as a सुबन्त, so there is no grid to build
        and no corpus evidence to weigh — but MW may still know what the word
        is. भगवत् appears seven times and its stem does not decline through
        vidyut's basic pratipadika; MW says masculine, and that is worth showing
        even though the paradigm is not. Recorded on its own so the paradigm
        pass below is untouched: this only reaches the लिङ्ग tag.
      */
      const only = mwGender.get(stem);
      if (only?.length === 1 && !isSarvanama(stem) && !pronouns.has(stem) && !adjectives.has(stem)) {
        mwOnly.set(stem, only[0]);
      }
      continue;
    }

    // A सर्वनाम has no gender of its own — it takes the gender of whatever it
    // points at, so तद् really does appear as सः, सा and तत् in one corpus. That
    // is a fact about the word, not missing evidence, and calling it "unsettled"
    // told the reader to expect an answer that does not exist.
    //
    // The corpus's सर्वनाम tag is not the test, though. It is applied — rightly,
    // by 1.1.27 — to सर्व, एक and अन्य, which take pronominal endings but are
    // adjectives with a gender of their own. Only the closed list counts as a
    // pronoun; the rest stay सुबन्त and are marked सर्वादि.
    const isPronoun = isSarvanama(stem);
    const isSarvadi = !isPronoun && pronouns.has(stem);

    const lex = lexGender.get(stem);
    const best = Math.max(...lingaScore.values());
    const top = LINGAS.filter((l) => (lingaScore.get(l) ?? 0) === best && best > 0);
    /*
      MW as the last tie-break, under the corpus and under our own lexicon.

      The ordering is the whole point. Derivation against the annotated विभक्ति
      is evidence about THIS text; MW is a union over every sense a headword ever
      had, so it is a wider net and a weaker claim. It gets consulted only where
      the corpus genuinely could not choose — and even then it must agree with
      one of the candidates derivation left standing, so it can narrow a tie but
      never overrule the text. A stem the corpus tags विशेषण is skipped: its
      gender belongs to the occurrence.
    */
    const mw = adjectives.has(stem) ? undefined : mwGender.get(stem);
    const mwTop = mw ? top.filter((l) => mw.includes(l)) : [];
    const linga = isPronoun
      ? null
      : top.length === 1
        ? top[0]
        // A tie the lexicon can break — vocabulary.json records the gender for
        // stems the corpus's own forms leave balanced.
        : lex && top.includes(lex)
          ? lex
          : mwTop.length === 1
            ? mwTop[0]
            : null;

    /*
      A blank is not always a gap. MW records some of these stems with no gender
      at all — they are mfn adjectives or indeclinables, and having no gender is
      the correct answer rather than a missing one. Counted apart so the backlog
      figure is not inflated by words that will never have a लिङ्ग to find.
    */
    if (!linga && !isPronoun) (mwNone.has(stem) ? mwRightlyBlank : mwStillUnknown).push(stem);

    // Where the corpus DID settle a gender and MW lists genders that exclude it,
    // one of the two is wrong about this stem. Neither is silently preferred —
    // the corpus wins, as it must, and the disagreement is reported so it can be
    // looked at rather than absorbed.
    if (linga && top.length === 1 && mw && !mw.includes(linga)) {
      mwConflicts.push(`${stem}: corpus ${LINGA_DEV[linga]}, MW ${mw.map((l) => LINGA_DEV[l]).join('/')}`);
    }
    // MW was the deciding vote: the corpus tied and our own lexicon was silent.
    if (!isPronoun && top.length > 1 && !(lex && top.includes(lex)) && mwTop.length === 1) mwBroke++;

    for (const [form, slp] of derivable) {
      const all = cellsWithSandhi(stemSlp, slp, stem + '|' + form);
      // A pronoun has no stem gender, but its form usually settles one: सः is
      // only masculine, सा only feminine. अस्मद्/युष्मद् have none to settle.
      if (!linga && stem !== 'अस्मद्' && stem !== 'युष्मद्') {
        const { cells: fit } = resolveCells(stem, form, all);
        const lg = new Set(fit.map((c) => c[0]));
        if (lg.size === 1) formLinga[stem + '|' + form] = LINGA_DEV[[...lg][0]];
      }
      // The stem's gender is the majority one, but an adjective / सर्वादि takes
      // the gender of the noun it qualifies — सर्व is masculine in सर्वे गोपाः
      // and feminine in सर्वाः गोप्यः. A form that derives NOTHING under the
      // locked gender is such a minority-gender occurrence; give it its own
      // cells across all genders rather than an empty grid, so सर्वाः still
      // determines a वचन. A true noun form always derives under its one gender,
      // so this never fires for it.
      const locked = linga ? all.filter((c) => c[0] === linga) : all;
      const cs = locked.length ? locked : all;
      // The quiz cache keeps the ENGINE's view: "does this form, by its shape
      // alone, determine a case?" That is the right question for a quiz gate,
      // and narrowing it by the annotation would make the answer trivially yes.
      const vibs = [...new Set(cs.map((c) => VIB_DEV[c[1]]))];
      const pairs = [...new Set(cs.map((c) => VIB_DEV[c[1]] + '|' + VAC_DEV[c[2]]))]
        .map((k) => k.split('|') as [string, string]);
      /*
        For a stem whose gender belongs to the occurrence (an adjective, a
        numeral, a सर्वादि), the cases its form could be in ANY gender — used by
        check-derivation only to absolve. Locked to the stem's majority gender,
        neuter एकम् ("one [honey]") could only be द्वितीया, as if masculine, and a
        correct प्रथमा read as an error. Nouns keep the locked list: for them a
        case possible only in another gender really is a mistake.
      */
      const variable = adjectives.has(stem) || isSarvadi || isPronoun
        || (stemTypeVotes.get(stem)?.has('sankhya') ?? false);
      const anyVibhaktis = variable ? [...new Set(all.map((c) => VIB_DEV[c[1]]))] : undefined;
      cells[form] = { linga: linga ? LINGA_DEV[linga] : null, vibhaktis: vibs, cells: pairs, ...(anyVibhaktis ? { anyVibhaktis } : {}) };
      // the same cells keyed by (stem, form): a surface form two lemmas share —
      // the noun नाम and the particle नाम — overwrote each other in cells[form]
      lemmaCells[stem + '|' + form] = pairs;
      if (vibs.length === 1) resolved++; else ambiguous++;
    }

    // Keep what the प्रयोग index needs: the narrowed gender and the SLP1 stem,
    // so the paradigm pass below does not have to re-derive either.
    stemInfo.set(stem, { stemSlp, linga, isPronoun, isSarvadi });
  }

  fs.writeFileSync(OUT, JSON.stringify(cells, null, 0));
  // build-time only (build-readings' वचन fallback) — kept out of usage.json,
  // which every reader downloads
  fs.writeFileSync(path.join(process.cwd(), 'static/data/lemma-cells.json'), JSON.stringify(lemmaCells));
  console.log(
    `Wrote ${Object.keys(cells).length} forms → ${path.relative(process.cwd(), OUT)}\n` +
      `  ${resolved} determine one विभक्ति, ${ambiguous} do not, ${underivable} stems not derivable as subantas` +
      '\n' +
      `  लिङ्ग from MW: ${mwBroke} tie(s) broken, ${mwOnly.size} stem(s) answered where nothing derived\n` +
      `  still unset: ${mwStillUnknown.length} stem(s) undetermined, ${mwRightlyBlank.length} that MW gives no gender (adjective or indeclinable)` +
      (mwConflicts.length
        ? `\n  ${mwConflicts.length} stem(s) where MW disagrees with the corpus (corpus kept): ` +
          mwConflicts.slice(0, 6).join('; ')
        : '')
  );

  // ── the प्रयोग index ───────────────────────────────────────────────────
  //
  // Same corpus, indexed the other way: by what the language declines rather
  // than by what the reader meets next. Built here because everything it needs
  // is already in hand — the WASM instance, the memoised derivations, and the
  // gender each stem was narrowed to.

  /** Every cell of a stem's paradigm, attested or not. Memoised per (stem, linga). */
  const paraMemo = new Map<string, Record<string, string[]>>();
  /*
    Which spelling of a stem to decline for its TABLE — the same question
    cellsFor answers for a single form, and the same arbiter.

    This declined every stem as \`basic\`, so every ā- and ī-feminine the corpus
    cites with its affix on got the paradigm no grammar has: the rail showed
    लता's nominative singular as लताः, its instrumental as लता, its dative as
    लतै, and नदी's nominative as नदीः — and the production quiz, which draws
    its answer from this table, would have marked लता wrong. A stem cited as
    सेना or नदी is a \`nyap\` प्रातिपदिक; धी and श्री are \`basic\`. Nothing in
    the spelling says which, so the one that reproduces more of the stem's
    attested forms is the table.
  */
  const attestedSlp = new Map<string, Set<string>>();
  for (const [st, fs] of formsByStem) {
    const k = toSlp1(st);
    if (!k) continue;
    attestedSlp.set(k, new Set([...fs].map((f) => toSlp1(f)).filter(Boolean) as string[]));
  }
  function paradigmOf(stemSlp: string, linga: string): Record<string, string[]> {
    const key = stemSlp + '|' + linga;
    const hit = paraMemo.get(key);
    if (hit) return hit;
    const tableFor = (pratipadika: Record<string, string>) => {
      const out: Record<string, string[]> = {};
      const slps = new Set<string>();
      for (const vb of VIBHAKTIS)
        for (const vc of VACANAS) {
          try {
            const res = v.deriveSubantas({ pratipadika, linga, vibhakti: vb, vacana: vc });
            const forms = [...new Set(res.map((p: any) => p.text))] as string[];
            forms.forEach((f) => slps.add(f));
            if (forms.length) out[VIB_DEV[vb] + '|' + VAC_DEV[vc]] = forms.map(toDeva);
          } catch { /* this cell does not derive for this stem */ }
        }
      return { out, slps };
    };
    const cands = pratipadikas(stemSlp).map(tableFor);
    const seen = attestedSlp.get(stemSlp) ?? new Set<string>();
    const score = (c: { slps: Set<string> }) => [...seen].filter((f) => c.slps.has(f)).length;
    // A tie goes to the affixed (nyap) reading for a feminine: a stem cited as
    // सेना or देवी is almost always a टाप्/ङीप् formation, and धी/श्री, which are
    // not, show forms that only the basic spelling produces. Otherwise the
    // first candidate, the basic spelling, stands.
    const best = cands.reduce((a, b, i) =>
      score(b) > score(a) || (score(b) === score(a) && linga === 'Stri' && i > 0) ? b : a);
    paraMemo.set(key, best.out);
    return best.out;
  }

  // Occurrences grouped by stem, carrying the reading each one came from.
  type Occ = {
    form: string; formRaw: string; reading: string; position: number;
    chapter: string; phrase: string | null; gloss: string;
    cites: Array<{ cite: string; role: string }>;
  };
  const occByStem = new Map<string, Occ[]>();
  let unlemmatized = 0;
  for (const r of corpus) {
    for (const w of r.words ?? []) {
      if (!w.lemma) { unlemmatized++; continue; }
      const stem = deaccent(w.lemma);
      if (!occByStem.has(stem)) occByStem.set(stem, []);
      occByStem.get(stem)!.push({
        form: deaccent(w.form),
        formRaw: String(w.form ?? ''),
        reading: String(r.id ?? ''),
        position: Number(r.position ?? 0),
        chapter: String(r.chapter ?? ''),
        phrase: phraseAround(String(r.sentence ?? ''), String(w.form ?? '')),
        gloss: String(w.gloss ?? ''),
        cites: (w.notes ?? [])
          .filter((n: any) => n.cite)
          .map((n: any) => ({ cite: String(n.cite), role: String(n.role ?? '') }))
      });
    }
  }

  const entries: any[] = [];
  for (const [stem, info] of stemInfo) {
    const occs = occByStem.get(stem) ?? [];
    if (!occs.length) continue;

    const grid: Record<string, any[]> = {};
    const unplaced: any[] = [];
    const distinct = new Set<string>();

    for (const o of occs) {
      const slp = toSlp1(o.form);
      const cs = slp
        ? cellsFor(info.stemSlp, slp).filter((c) => (info.linga ? c[0] === info.linga : true))
        : [];
      if (!cs.length) {
        // Attested but outside the classical paradigm — the Vedic forms
        // (देवासः, देवेभिः) Pāṇini's core rules do not produce. Kept and shown
        // apart rather than dropped: the Ṛgveda block is a third of the
        // attested corpus, and silently losing it would make a page whose
        // whole premise is corpus evidence quietly incomplete.
        unplaced.push({ ...o, ambiguous: false });
        continue;
      }
      distinct.add(o.form);
      // What the corpus says it is here, not everything its shape could be.
      const { cells: fit, byAnnotation } = resolveCells(stem, o.form, cs);
      const keys = [...new Set(fit.map((c) => VIB_DEV[c[1]] + '|' + VAC_DEV[c[2]]))];
      for (const k of keys) {
        (grid[k] ??= []).push({
          ...o,
          // Genuinely two cells — every neuter's प्रथमा/द्वितीया, the ऋ-stem's
          // पञ्चमी/षष्ठी. Not a failure to decide: the language does not decide.
          ambiguous: keys.length > 1,
          // False when the corpus never tagged this word's case, so the cell
          // rests on the engine alone and is weaker evidence.
          attested: byAnnotation
        });
      }
    }

    // One reading can use the same form twice; the cell wants distinct evidence.
    for (const k of Object.keys(grid)) {
      const seen = new Set<string>();
      grid[k] = grid[k].filter((a: any) => {
        const id = a.reading + ':' + a.formRaw;
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      });
    }

    // `ambiguous` is a fact about a FORM within this paradigm, not about one
    // occurrence of it. Two readings can resolve the same string differently —
    // ताः is द्वितीया बहुवचन in both places it occurs, but its candidate set was
    // wider — so the flag is recomputed from where the form actually landed.
    // Otherwise a cell reads "this fills more than one cell" while filling one.
    const placedIn = new Map<string, Set<string>>();
    for (const [k, list] of Object.entries(grid))
      for (const a of list as any[]) {
        if (!placedIn.has(a.form)) placedIn.set(a.form, new Set());
        placedIn.get(a.form)!.add(k);
      }
    for (const list of Object.values(grid))
      for (const a of list as any[]) a.ambiguous = (placedIn.get(a.form)?.size ?? 1) > 1;

    // A cell wants evidence, not an inventory. तद् alone occurs hundreds of
    // times, and shipping every occurrence put the index at 977KB — a payload
    // the reader downloads to look at one stem. Keep the earliest few per cell
    // (earliest = simplest, by the corpus's own difficulty order) and record
    // how many were dropped so the count stays honest.
    for (const k of Object.keys(grid)) {
      grid[k].sort((a: any, b: any) => a.position - b.position);
      const total = grid[k].length;
      grid[k] = grid[k].slice(0, 3);
      if (total > 3) grid[k][0].more = total - 3;
    }

    if (!distinct.size && !unplaced.length) continue;

    entries.push({
      subject: stem,
      kind: 'subanta',
      linga: info.linga ? LINGA_DEV[info.linga] : null,
      // Distinguishes "has no gender of its own" from "we could not tell".
      isPronoun: info.isPronoun,
      // Takes pronominal endings (सर्वस्मै) but has a gender and qualifies a
      // noun — an adjective under 1.1.27, not a pronoun. Worth showing, since
      // it explains why सर्वे declines unlike देवे.
      isSarvadi: info.isSarvadi,
      // Filed into the tradition's own classes — the same arrangement
      // /ref/tables uses, so the two views of the corpus agree.
      group: info.isPronoun
        ? sarvanamaGroupFor(stem).id
        : groupFor(stem, info.linga ? LINGA_DEV[info.linga] : null).id,
      // The matrix coordinate: which sound the stem ends in. Paired with
      // `linga` it names the declension — अकारान्त × पुंलिङ्ग is देव's paradigm.
      terminal: finalSound(stem),
      pinned: {},
      forms: distinct.size,
      filled: Object.keys(grid).length,
      total: VIBHAKTIS.length * VACANAS.length,
      grid,
      // For a noun, only meaningful once the gender is settled: an
      // expected-form grid without a liṅga would be three guesses stacked.
      //
      // A सर्वनाम is the opposite case. Its liṅga is null because it HAS no
      // gender of its own, not because the evidence is thin — and its
      // paradigms are the most regular in the language. Withholding them left
      // अस्मद् showing five attested forms and nothing else, when all 21 cells
      // derive. So a pronoun gets one grid per gender, and अस्मद्/युष्मद् (which
      // are genderless outright) get the single grid they actually have.
      paradigm: info.linga
        ? paradigmOf(info.stemSlp, info.linga)
        : info.isPronoun
          ? paradigmOf(info.stemSlp, 'Pum')
          : undefined,
      /** A pronoun's other two genders, when it has them. */
      paradigmByLinga: info.isPronoun && !GENDERLESS.has(stem)
        ? {
            'पुंलिङ्ग': paradigmOf(info.stemSlp, 'Pum'),
            'स्त्रीलिङ्ग': paradigmOf(info.stemSlp, 'Stri'),
            'नपुंसकलिङ्ग': paradigmOf(info.stemSlp, 'Napumsaka')
          }
        : undefined,
      unplaced: unplaced.slice(0, 6)
    });
  }

  entries.sort((a, b) => b.filled - a.filled || b.forms - a.forms);

  // 310 of the 409 stems are attested exactly once. A single form cannot show
  // what a paradigm looks like, and carrying all of them with their grids put
  // the payload near a megabyte. So the shipped index holds the stems with more
  // than one attested form, and the rest stay as a name and a count — enough to
  // list them, and to say honestly how much of the corpus is single-sighting.
  const summarise = (e: any) =>
    ({ subject: e.subject, linga: e.linga, forms: e.forms, filled: e.filled });


  // सर्वनाम takes सुप् endings but is not a सुबन्त class: the endings themselves
  // differ (तस्मै for देवाय, तस्मिन् for देवे) under rules that apply to pronouns
  // alone, and one lemma carries three genders where a noun carries one. It
  // gets its own section rather than a group inside a list keyed by gender.
  const pronouns2 = entries.filter((e: any) => e.isPronoun);
  /*
    The nominal entries, filed by what the corpus says each stem IS.

    धनवत् and एक decline exactly like देव, so one machine declines them all —
    but a reference has to file them apart, because a reader looking for the
    तद्धित formations will not think to open "nouns". The corpus's own type
    tags decide: a stem whose occurrences are typed तद्धित goes to the तद्धित
    section, संख्या likewise, सर्वादि by the 1.1.27 flag already computed, and
    everything else stays सुबन्त.
  */
  const dominantType = (stem: string): string | null => {
    const votes = stemTypeVotes.get(stem);
    if (!votes) return null;
    return [...votes].sort((a, b) => b[1] - a[1])[0][0];
  };
  const fileOf = (e: any): string =>
    e.isSarvadi || sarvadiStems.has(e.subject) ? 'sarvadi' : (dominantType(e.subject) ?? 'subanta');

  const nominals = entries.filter((e: any) => !e.isPronoun);
  for (const e of nominals) {
    const f = fileOf(e);
    if (f !== 'subanta') e.kind = f;
  }
  const nouns = nominals.filter((e: any) => fileOf(e) === 'subanta');
  const taddhitas = nominals.filter((e: any) => fileOf(e) === 'taddhita');
  for (const e of taddhitas) {
    const a = taddhitaAffix.get(e.subject);
    if (a) e.pinned = { ...e.pinned, 'तद्धित': a };
  }
  const sankhyas = nominals.filter((e: any) => fileOf(e) === 'sankhya');
  const sarvadis = nominals.filter((e: any) => fileOf(e) === 'sarvadi');

  const rich = nouns.filter((e) => e.forms >= 2);
  const sparse = nouns.filter((e) => e.forms < 2).map(summarise);
  const sarvaRich = pronouns2.filter((e) => e.forms >= 2);
  const sarvaSparse = pronouns2.filter((e) => e.forms < 2).map(summarise);
  // The same rich/sparse split as सुबन्त: a stem attested once cannot show a
  // paradigm, so it ships as a name and a count.
  const split = (xs: any[]) => ({
    rich: xs.filter((e) => e.forms >= 2),
    sparse: xs.filter((e) => e.forms < 2).map(summarise)
  });
  const tadS = split(taddhitas), sanS = split(sankhyas), srvS = split(sarvadis);

  // ── तिङन्त ─────────────────────────────────────────────────────────────
  //
  // The same shape one axis over: पुरुष × वचन, once लकार is pinned. The corpus
  // annotates लकार on every verb and पुरुष on 4% of them, so unlike सुबन्त there
  // is almost no annotation to intersect with — the cell comes from the engine
  // alone. That is sound here in a way it was not for nouns: a तिङ् ending is
  // far more distinctive than a सुप् one, and 237 of 286 derivable forms land in
  // exactly one cell with no help from the tags.

  /** Which (पुरुष, वचन) cells of a root+lakāra produce this form? */
  const tinMemo = new Map<string, Array<[string, string]>>();
  function tinCellsFor(
    aup: string, gana: string, lak: string, formSlp: string
  ): { cells: Array<[string, string]>; prefix: string } {
    const key = aup + '|' + gana + '|' + lak + '|' + formSlp;
    const hit = tinMemo.get(key);
    if (hit) return { cells: hit, prefix: '' };
    // Bare root first; only reach for preverbs when nothing derives, so a form
    // that works plainly is never attributed to a prefix it does not have.
    for (const pre of ['', ...UPASARGAS]) {
      const out: Array<[string, string]> = [];
      for (const pu of PURUSHAS)
        for (const vc of VACANAS)
          for (const pada of [null, 'Parasmaipada', 'Atmanepada']) {
            try {
              const res = v.deriveTinantas({
                dhatu: dhatu(aup, gana, [], pre ? [pre] : []),
                lakara: lak, prayoga: 'Kartari', purusha: pu, vacana: vc, pada,
                skip_at_agama: false
              });
              if (res.some((p: any) => p.text === formSlp)) {
                out.push([PUR_DEV[pu], VAC_DEV[vc]]);
              }
            } catch { /* this cell does not derive */ }
          }
      const uniq = [...new Set(out.map((c) => c[0] + '|' + c[1]))]
        .map((k) => k.split('|') as [string, string]);
      if (uniq.length) {
        if (!pre) tinMemo.set(key, uniq);
        return { cells: uniq, prefix: pre };
      }
    }
    tinMemo.set(key, []);
    return { cells: [], prefix: '' };
  }

  /**
   * Which पद a form belongs to — परस्मैपद or आत्मनेपद.
   *
   * पद is tagged 16 times in the whole corpus, so it is effectively unauthored,
   * and it is the one तिङन्त feature the cell coordinate does not carry: the
   * grid is पुरुष × वचन, and पद is a property of the form that fills it. Asking
   * separately keeps the grid shape unchanged.
   *
   * Only an unambiguous answer counts. A root that takes both padas produces the
   * same string in neither, so a form that derives under only one pada settles
   * it; a form that derives under both does not, and is left alone.
   */
  const padaMemo = new Map<string, string>();
  function padaFor(aup: string, gana: string, lak: string, formSlp: string): string | null {
    const key = aup + '|' + gana + '|' + lak + '|' + formSlp;
    if (padaMemo.has(key)) return padaMemo.get(key) || null;
    const hits = new Set<string>();
    for (const pada of ['Parasmaipada', 'Atmanepada'])
      for (const pu of PURUSHAS)
        for (const vc of VACANAS) {
          try {
            const res = v.deriveTinantas({
              dhatu: dhatu(aup, gana),
              lakara: lak, prayoga: 'Kartari', purusha: pu, vacana: vc, pada,
              skip_at_agama: false
            });
            if (res.some((p: any) => p.text === formSlp)) hits.add(pada);
          } catch { /* not this cell */ }
        }
    const ans = hits.size === 1
      ? (hits.has('Parasmaipada') ? 'परस्मैपद' : 'आत्मनेपद')
      : '';
    padaMemo.set(key, ans);
    return ans || null;
  }

  const DHATU_MAP: Record<string, [string, string][]> = fs.existsSync(
    path.join(process.cwd(), 'static/data/dhatu-map.json')
  )
    ? Object.fromEntries(
        Object.entries(
          JSON.parse(fs.readFileSync(path.join(process.cwd(), 'static/data/dhatu-map.json'), 'utf-8')) as Record<string, string[][]>
        ).map(([root, cs]) => [root, cs.map(([aup, gana, antar]) => [aup, antar ? `${gana}:${antar}` : gana] as [string, string])])
      )
    : {};

  /*
    A cheap pre-filter on which preverbs are worth trying for a given form.

    It matches the preverb's FIRST LETTER only, deliberately. Matching the whole
    preverb looks tighter and is wrong: अधि + इ fuses to अधीते, which does not
    start with "अधि" at all, so a literal test skipped the very word that
    prompted this. Sandhi rewrites the join — आ + गम् keeps आ, but अधि loses its
    इ, नि and वि become न्य and व्य before a vowel — and enumerating every
    surface form of every preverb is a second grammar to maintain.

    A first-letter test cannot produce a wrong answer, only wasted work: the
    candidate still has to actually DERIVE the attested form to be accepted. So
    the filter is allowed to be generous, and it costs one cached paradigm
    enumeration per false lead.
  */
  const PFX_FIRST: Record<string, string> = {
    A: 'आ', pra: 'प', sam: 'स', vi: 'व', ni: 'न', anu: 'अ', upa: 'उ', aDi: 'अ',
    ava: 'अ', ud: 'उ', pari: 'प', prati: 'प', apa: 'अ', aBi: 'अ', nis: 'न',
    dus: 'द', su: 'स', parA: 'प', api: 'अ', ati: 'अ'
  };
  const PFX_DEV: Record<string, string> = {
    A: 'आङ्', pra: 'प्र', sam: 'सम्', vi: 'वि', ni: 'नि', anu: 'अनु', upa: 'उप', aDi: 'अधि',
    ava: 'अव', ud: 'उद्', pari: 'परि', prati: 'प्रति', apa: 'अप', aBi: 'अभि', nis: 'निस्',
    dus: 'दुस्', su: 'सु', parA: 'परा', api: 'अपि', ati: 'अति'
  };

  /**
   * (aupadeśika|gaṇa|prefix|mode) → form → the cells that produce it.
   *
   * `mode` is the derived stem: '' the plain root, 'Ric' the causative
   * (धारयति), 'san' the desiderative (जिज्ञासते), 'Karmani' the passive
   * (पच्यते). Everything else about the paradigm is the same enumeration.
   */
  const paraCache = new Map<string, Map<string, { lak: string; pu: string; vc: string; pada: string }[]>>();
  function tinParadigm(aup: string, gana: string, pre: string, mode: '' | 'Ric' | 'san' | 'Karmani' = '') {
    const key = `${aup}|${gana}|${pre}|${mode}`;
    const hit = paraCache.get(key);
    if (hit) return hit;
    const m = new Map<string, { lak: string; pu: string; vc: string; pada: string }[]>();
    for (const [lakDev, lakKey] of Object.entries(LAK_KEY))
      for (const pu of PURUSHAS)
        for (const vc of VACANAS)
          for (const pada of ['Parasmaipada', 'Atmanepada'] as const) {
            let res: any[] = [];
            try {
              res = v.deriveTinantas({
                dhatu: dhatu(aup, gana, mode === 'Ric' || mode === 'san' ? [mode] : [], pre ? [pre] : []),
                lakara: lakKey, prayoga: mode === 'Karmani' ? 'Karmani' : 'Kartari',
                purusha: pu, vacana: vc, pada,
                skip_at_agama: false
              });
            } catch { continue; }
            for (const pr of res) {
              const dev = toDeva(pr.text);
              (m.get(dev) ?? m.set(dev, []).get(dev)!).push({
                lak: lakDev, pu: PUR_DEV[pu], vc: VAC_DEV[vc],
                pada: pada === 'Parasmaipada' ? 'परस्मैपद' : 'आत्मनेपद'
              });
            }
          }
    paraCache.set(key, m);
    return m;
  }

  const LAK_SET = new Set(Object.keys(LAK_KEY));
  type TinOcc = Occ & { lakara: string };
  const tinByRoot = new Map<string, Map<string, TinOcc[]>>();  // root → lakāra → occurrences
  let tinUnmapped = 0, tinUnderivable = 0, tinResolved = 0, tinAmbiguous = 0;
  const unmappedRoots = new Map<string, number>();

  for (const r of corpus) {
    for (const w of r.words ?? []) {
      if (!w.lemma) continue;
      const terms = (w.notes ?? []).filter((n: any) => n.term).map((n: any) => n.term);
      const lak = terms.find((t: string) => LAK_SET.has(t));
      if (!lak) continue;
      const root = deaccent(w.lemma);
      if (!tinByRoot.has(root)) tinByRoot.set(root, new Map());
      const byLak = tinByRoot.get(root)!;
      if (!byLak.has(lak)) byLak.set(lak, []);
      byLak.get(lak)!.push({
        form: deaccent(w.form),
        formRaw: String(w.form ?? ''),
        reading: String(r.id ?? ''),
        position: Number(r.position ?? 0),
        chapter: String(r.chapter ?? ''),
        phrase: phraseAround(String(r.sentence ?? ''), String(w.form ?? '')),
        gloss: String(w.gloss ?? ''),
        cites: (w.notes ?? [])
          .filter((n: any) => n.cite)
          .map((n: any) => ({ cite: String(n.cite), role: String(n.role ?? '') })),
        lakara: lak
      });
    }
  }

  /*
    Which dhātupāṭha entry each root actually is, settled by derivation.

    The grids used to come from DHATU alone — thirty roots transcribed by hand,
    because a wrong गण derives a different verb silently and guessing is worse
    than omitting. Everything else was reported as "root not in the dhātu table",
    which was never quite true: पूज्, त्यज्, हस् and विश् are all in
    dhatu-map.json. What was missing was not the entry but a way to choose
    between its candidates — धृ alone offers three — and to know which preverb
    the corpus's form carries.

    That is the same problem the tiṅanta rescue below already solves, and the
    same answer: enumerate each candidate's paradigm and keep the one that
    actually produces a form the corpus attests. The corpus is the arbiter, so
    nothing is guessed; a root whose candidates all fail to derive any attested
    form stays unmapped, exactly as before.

    A root the hand table names keeps that entry. It was checked by a person and
    outranks a match — and where both agree, nothing changes anyway.
  */
  const resolvedRoot = new Map<string, [string, string, string]>();
  let rootsResolved = 0;
  for (const [root, byLak] of tinByRoot) {
    if (DHATU[root]) continue;
    /*
      The corpus cites a root with a final virāma (कथ्, चुर्); the dhātupāṭha
      spells several of the Curādi ones without it (कथ = kaTa), because there the
      अ is part of the entry rather than an inherent vowel to be cut. Trying the
      bare stem costs one lookup and the candidate still has to derive an
      attested form, so a wrong match cannot get through.
    */
    const cands = DHATU_MAP[root] ?? DHATU_MAP[root.replace(/्$/, '')];
    if (!cands?.length) continue;
    const forms = new Set<string>();
    for (const list of byLak.values()) for (const o of list) forms.add(o.form);
    let hit: [string, string, string] | null = null;
    for (const form of forms) {
      // '' first, so a bare form is never credited with a preverb it lacks.
      const prefixes = ['', ...Object.keys(PFX_FIRST).filter((k) => form.startsWith(PFX_FIRST[k]))];
      for (const pre of prefixes) {
        for (const [aup, gana] of cands) {
          if (tinParadigm(aup, gana, pre).get(form)?.length) { hit = [aup, gana, pre]; break; }
        }
        if (hit) break;
      }
      if (hit) break;
    }
    if (hit) { resolvedRoot.set(root, hit); rootsResolved++; }
  }

  const tinEntries: any[] = [];
  for (const [root, byLak] of tinByRoot) {
    const resolved = resolvedRoot.get(root);
    const spec: [string, string] | undefined = DHATU[root] ?? (resolved ? [resolved[0], resolved[1]] : undefined);
    // The preverb the corpus's own forms needed, so the grid is built for the
    // verb the reader actually met — अधीते belongs in अधि+इ's paradigm, not इ's.
    const rootPre = DHATU[root] ? '' : (resolved?.[2] ?? '');
    if (!spec) {
      let n = 0; for (const list of byLak.values()) n += list.length;
      tinUnmapped += n;
      unmappedRoots.set(root, n);
      continue;
    }
    // One entry per (root, लकार): the लकार is the pinned feature that turns
    // पुरुष × वचन into a grid at all.
    for (const [lak, occs] of byLak) {
      const grid: Record<string, any[]> = {};
      const unplaced: any[] = [];
      const distinct = new Set<string>();

      for (const o of occs) {
        const fs = toSlp1(o.form);
        const { cells } = fs
          ? tinCellsFor(spec[0], spec[1], LAK_KEY[lak], fs)
          : { cells: [] as Array<[string, string]> };
        if (!cells.length) { tinUnderivable++; unplaced.push({ ...o, ambiguous: false }); continue; }
        distinct.add(o.form);
        if (cells.length === 1) tinResolved++; else tinAmbiguous++;
        for (const [pu, vc] of cells) {
          (grid[pu + '|' + vc] ??= []).push({ ...o, ambiguous: cells.length > 1, attested: false });
        }
      }
      if (!distinct.size && !unplaced.length) continue;

      for (const k of Object.keys(grid)) {
        const seen = new Set<string>();
        grid[k] = grid[k].filter((a: any) => {
          const id = a.reading + ':' + a.formRaw;
          if (seen.has(id)) return false;
          seen.add(id);
          return true;
        });
        grid[k].sort((a: any, b: any) => a.position - b.position);
        const total = grid[k].length;
        grid[k] = grid[k].slice(0, 3);
        if (total > 3) grid[k][0].more = total - 3;
      }

      // The full 3×3 for this लकार, so unattested cells can be shown too.
      const paradigm: Record<string, string[]> = {};
      for (const pu of PURUSHAS)
        for (const vc of VACANAS) {
          try {
            const res = v.deriveTinantas({
              // The preverb the corpus's forms needed. Without it the grid
              // beside अधीते would be इ's — एति, इतः, यन्ति — a different verb.
              dhatu: dhatu(spec[0], spec[1], [], rootPre ? [rootPre] : []),
              lakara: LAK_KEY[lak], prayoga: 'Kartari', purusha: pu, vacana: vc, pada: null,
              skip_at_agama: false
            });
            const forms = [...new Set(res.map((p: any) => p.text))] as string[];
            if (forms.length) paradigm[PUR_DEV[pu] + '|' + VAC_DEV[vc]] = forms.map(toDeva);
          } catch { /* not derivable for this root */ }
        }

      tinEntries.push({
        subject: root,
        kind: 'tinanta',
        linga: null,
        // Verbs group by गण — the class that decides how the stem is formed,
        // and the axis every dhātupāṭha is arranged on.
        group: bareGana(spec[1]),
        groupDev: GANA_DEV[bareGana(spec[1])] ?? bareGana(spec[1]),
        pinned: { 'लकार': lak },
        forms: distinct.size,
        filled: Object.keys(grid).length,
        total: PURUSHAS.length * VACANAS.length,
        grid,
        paradigm: Object.keys(paradigm).length ? paradigm : undefined,
        unplaced: unplaced.slice(0, 6)
      });
    }
  }
  // Within a गण, by root, then by the तradition's लकार order — लट् before लङ्
  // before लोट् — rather than by how much the corpus happens to attest.
  const lakRank = (e: any) => {
    const i = LAKARA_ORDER.indexOf(e.pinned?.['लकार']);
    return i < 0 ? LAKARA_ORDER.length : i;
  };
  tinEntries.sort(
    (a, b) => a.subject.localeCompare(b.subject) || lakRank(a) - lakRank(b)
  );

  /**
   * Every resolved cell, for every subject — including the ~310 stems attested
   * exactly once.
   *
   * The sections' `entries` carry only multi-form subjects, because one form
   * cannot show a paradigm and shipping all of them cost a megabyte. But the
   * reader still needs the cell for those words: सभा occurs five times in the
   * corpus and every one displayed without its वचन, purely because its stem sat
   * below the payload threshold.
   *
   * So the cells travel separately from the grids — a flat map small enough to
   * carry in full, with no phrases and no citations, just the coordinate.
   */
  const cellIndex: Record<string, string> = {};
  /** (root|form) → पद, for the तिङन्त the engine settles. */
  const padaIndex: Record<string, string> = {};
  /** stem → लिङ्ग, once the attested forms narrow it. Nouns only. */
  const lingaIndex: Record<string, string> = {};
  for (const [stem, info] of stemInfo) {
    if (info.linga && !info.isPronoun) lingaIndex[stem] = LINGA_DEV[info.linga];
  }
  // Stems with no derivable form, where MW alone answers. Added after the loop
  // above, and never over it: a gender the corpus settled always stands.
  for (const [stem, lg] of mwOnly) {
    if (!lingaIndex[stem]) lingaIndex[stem] = LINGA_DEV[lg];
  }
  // root → [गण, विकरण], straight from the dhātupāṭha spelling the DHATU table
  // already records. गण is a fixed property of the root, and its विकरण follows
  // from the गण, so both are derived here rather than authored per-verb. The
  // bare Devanagari name (भ्वादि, not "१ भ्वादि") matches the schema's value set.
  const GANA_BARE: Record<string, string> = {
    Bhvadi: 'भ्वादि', Adadi: 'अदादि', Juhotyadi: 'जुहोत्यादि', Divadi: 'दिवादि',
    Svadi: 'स्वादि', Tudadi: 'तुदादि', Rudhadi: 'रुधादि', Tanadi: 'तनादि',
    Kryadi: 'क्र्यादि', Curadi: 'चुरादि'
  };
  const VIKARANA_OF: Record<string, string> = {
    'भ्वादि': 'शप्', 'दिवादि': 'श्यन्', 'स्वादि': 'श्नु', 'तुदादि': 'श',
    'रुधादि': 'श्नम्', 'तनादि': 'उ', 'क्र्यादि': 'श्ना', 'चुरादि': 'णिच्'
    // अदादि takes लुक् (no विकरण) and जुहोत्यादि श्लु (reduplication) — no शप्-like
    // affix to name, so those गणs get गण but no विकरण.
  };
  const ganaIndex: Record<string, [string, string?]> = {};
  for (const [root, spec] of Object.entries(DHATU)) {
    const gana = GANA_BARE[bareGana(spec[1])];
    if (!gana) continue;
    const vik = VIKARANA_OF[gana];
    ganaIndex[root] = vik ? [gana, vik] : [gana];
  }
  // The 30-root DHATU table pins the common verbs exactly; the full dhātupāṭha
  // (dhatu-map.json, 1579 roots) carries the rest. Where every candidate for a
  // root agrees on one गण, that गण is certain — add it, so हस्, क्रीड्, धाव् and
  // the like get their गण/विकरण without a hand-table entry. A root whose
  // candidates disagree on गण is left out rather than guessed.
  for (const [root, cands] of Object.entries(DHATU_MAP)) {
    if (ganaIndex[root]) continue;
    const ganas = new Set(cands.map((c) => GANA_BARE[bareGana(c[1])]).filter(Boolean));
    if (ganas.size !== 1) continue;
    const gana = [...ganas][0];
    const vik = VIKARANA_OF[gana];
    ganaIndex[root] = vik ? [gana, vik] : [gana];
  }
  // A root the तिङन्त build RESOLVED against the dhātupāṭha has a known गण even
  // when its candidates disagree: resolvedRoot kept the one entry whose paradigm
  // actually produced a form the corpus attests. धृ is भ्वादि/जुहोत्यादि/चुरादि
  // in the dhātupāṭha, so candidate-unanimity leaves it गण-less — but the corpus's
  // धारयति is derived only by the चुरादि धृ, which settles it. This is the same
  // corpus-as-arbiter choice the grids already make, so the गण it stamps is the
  // गण the reader's own verb was built from; a wrong one could not have derived
  // the form in the first place.
  for (const [root, resolved] of resolvedRoot) {
    if (ganaIndex[root]) continue;
    const gana = GANA_BARE[bareGana(resolved[1])];
    if (!gana) continue;
    const vik = VIKARANA_OF[gana];
    ganaIndex[root] = vik ? [gana, vik] : [gana];
  }

  // stem → its FULL declension (all 24 cells, attested or not), so the reader's
  // rail can show the WORD'S OWN paradigm — नर's table for a नर-word — instead of
  // one of four fixed exemplars. Devanagari lemma key → {विभक्ति|वचन → form}.
  const nounParadigms: Record<string, Record<string, string>> = {};
  const nounVariants: Record<string, Record<string, string[]>> = {};
  for (const [stem, info] of stemInfo) {
    if (info.isPronoun || info.isSarvadi || !info.linga) continue;
    try {
      const grid = paradigmOf(info.stemSlp, info.linga); // {cell → forms[]}
      const flat: Record<string, string> = {};
      for (const [cell, forms] of Object.entries(grid)) if (forms[0]) flat[cell] = forms[0];
      // a cell with more than one correct form (रात्र्याम् / रात्रौ, 7.3.117–
      // 7.3.119 for इ-feminines) keeps the rest, so the rail can show the one
      // the word actually is
      for (const [cell, forms] of Object.entries(grid))
        if (forms.length > 1) ((nounVariants[stem] ??= {})[cell] = forms);
      if (Object.keys(flat).length) nounParadigms[stem] = flat;
    } catch { /* stem vidyut cannot decline — no table */ }
  }
  /*
    A stem with no gender of its own still declines in the gender its word is
    in. Pronouns (तद् 370 times, अस्मद्, यद्, किम्) and stems the corpus leaves
    ungendered (मरुत्, बुद्धिमत्) had no table at all — a quarter of the corpus's
    nouns. Keyed stem·लिङ्ग, by the gender each occurrence carries; अस्मद् and
    युष्मद्, which have none, under the bare stem.
  */
  const LINGA_EN = Object.fromEntries(Object.entries(LINGA_DEV).map(([e, d]) => [d, e]));
  for (const r of corpus) for (const w of r.words ?? []) {
    const stem = deaccent(w.lemma ?? '');
    if (!stem) continue;
    const terms = new Set<string>([...(w.notes ?? []).map((n: any) => n.term), ...Object.values(w.derived ?? {}) as string[]]);
    if (![...terms].some((t) => VIB_DEV_SET.has(t))) continue;
    // a stem with its own table is skipped — unless this word is in another
    // gender (an adjective: मधुरः beside the stem's feminine मधुरा)
    if (nounParadigms[stem]) {
      const own = stemInfo.get(stem)?.linga;
      const lgW = [...terms].find((t) => LINGA_EN[t]);
      if (!lgW || !own || LINGA_EN[lgW] === own) continue;
    }
    // a participle's lemma is its root — declined as a noun it made nonsense
    // (अस् → "āḥ, asau"); it gets its own table from the kṛt pass below
    if (terms.has('कृदन्त') || (w.derived ?? {})['कृत्']) continue;
    const personal = stem === 'अस्मद्' || stem === 'युष्मद्';
    const lgDev = [...terms].find((t) => LINGA_EN[t]);
    // a form that leaves its gender open (तस्य, किम्) gets every gender's table;
    // the reader picks the one that holds the form
    for (const lg of personal ? [null] : lgDev ? [lgDev] : Object.keys(LINGA_EN)) {
      const key = lg ? stem + '·' + lg : stem;
      if (nounParadigms[key]) continue;
      const slp = toSlp1(stem);
      if (!slp) continue;
      const flat: Record<string, string> = {};
      /*
        A feminine in -ā/-ī is usually a टाप्/ङीप् stem (basic declined बालिका as
        बालिकाः) — but not always: लक्ष्मीः, श्रीः, धीः keep the visarga. The word
        decides: basic when basic derives the word in its own cell.
      */
      const femCand = lg === 'स्त्रीलिङ्ग' && /[AI]$/.test(slp) && slp.length > 2;
      let fem = femCand;
      if (femCand) {
        const vbW = Object.keys(VIB_DEV).find((k) => terms.has(VIB_DEV[k]));
        const vcW = Object.keys(VAC_DEV).find((k) => terms.has(VAC_DEV[k])) ?? 'Eka';
        try {
          if (vbW && v.deriveSubantas({ pratipadika: { basic: slp }, linga: 'Stri', vibhakti: vbW, vacana: vcW })
            .some((x: any) => toDeva(x.text) === deaccent(w.form ?? ''))) fem = false;
        } catch { /* keep ṅyāp */ }
      }
      for (const vb of VIBHAKTIS)
        for (const vc of VACANAS) {
          try {
            const res = v.deriveSubantas({ pratipadika: fem ? { nyap: slp } : { basic: slp }, linga: lg ? LINGA_EN[lg] : 'Pum', vibhakti: vb, vacana: vc });
            const f = res[0]?.text as string | undefined;
            if (f) flat[VIB_DEV[vb] + '|' + VAC_DEV[vc]] = toDeva(f);
            // मम / मे, माम् / मा: every correct form, so the rail shows the word's
            const all = [...new Set(res.map((x: any) => toDeva(x.text)))] as string[];
            if (all.length > 1) ((nounVariants[key] ??= {})[VIB_DEV[vb] + '|' + VAC_DEV[vc]] = all);
          } catch { /* cell not derivable */ }
        }
      if (Object.keys(flat).length) nounParadigms[key] = flat;
    }
  }

  // root → लकार → its conjugation (पुरुष|वचन → form), so a verb-word shows its
  // OWN table in its OWN tense with its cell lit. Only लट् was shipped, and a
  // लङ् word (अगच्छः) showed the present table with गच्छसि lit — the right
  // person and number in the wrong tense. Every लकार the corpus uses for the
  // root is derived, plus लट् as the reference table.
  const verbParadigms: Record<string, Record<string, Record<string, string>>> = {};
  // The hand table, then every root the तिङन्त pass resolved against the
  // dhātupāṭha by derivation — 30 roots had tables; पूज्, यम्, हस् … had none.
  // The table is the bare root's: a preverb changes the word, not the grid.
  const tableRoots: [string, [string, string]][] = [
    ...Object.entries(DHATU),
    ...[...resolvedRoot].filter(([r]) => !DHATU[r]).map(([r, x]) => [r, [x[0], x[1]]] as [string, [string, string]])
  ];
  for (const [root, spec] of tableRoots) {
    const laks = new Set(['लट्', ...(tinByRoot.get(root)?.keys() ?? [])]);
    const byLak: Record<string, Record<string, string>> = {};
    /*
      Each पद is its own table: यजति and यजते are both यज्'s present, and a word
      in आत्मनेपद lit in the परस्मैपद grid points at a form it is not. The
      परस्मैपद table is keyed by the लकार alone (or the आत्मनेपद one, for a
      root that has only that), the आत्मनेपद one also as "लकार·आत्मनेपद".
    */
    for (const lak of laks) {
      if (!LAK_KEY[lak]) continue;
      const tables: Record<string, Record<string, string>> = {};
      for (const pada of ['Parasmaipada', 'Atmanepada']) {
        const flat: Record<string, string> = {};
        for (const pu of PURUSHAS)
          for (const vc of VACANAS) {
            try {
              const res = v.deriveTinantas({
                dhatu: dhatu(spec[0], spec[1]),
                lakara: LAK_KEY[lak], prayoga: 'Kartari', purusha: pu, vacana: vc, pada,
                skip_at_agama: false
              });
              const f = [...new Set(res.map((p: any) => p.text))][0] as string | undefined;
              if (f) flat[PUR_DEV[pu] + '|' + VAC_DEV[vc]] = toDeva(f);
            } catch { /* cell not derivable */ }
          }
        if (Object.keys(flat).length) tables[pada] = flat;
      }
      const first = tables.Parasmaipada ?? tables.Atmanepada;
      if (first) byLak[lak] = first;
      if (tables.Atmanepada) byLak[lak + '·आत्मनेपद'] = tables.Atmanepada;
    }
    if (Object.keys(byLak).length) verbParadigms[root] = byLak;
  }
  /*
    A verb word's OWN table. The tables above are the bare root's, so आगच्छति
    lit गच्छति, गमयति lit गच्छति, दृश्यते lit पश्यति — a cell that is not the word
    (scripts/check-paradigm-lit.ts). For each word the plain table does not
    hold, find the dhātu entry, preverb and derived stem (णिच्, सन्, the
    passive) whose paradigm DERIVES the form in the word's लकार — the corpus
    as arbiter, as everywhere here — and ship that table, keyed
    "लकार·पद·pre=…·mode=…", with verbByForm[root|form] pointing at it.
  */
  const verbByForm: Record<string, string> = {};
  const PFX_OF_DEV = Object.fromEntries(Object.entries(PFX_DEV).map(([k, d]) => [d, k]));
  const MODE_DEV: Record<string, string> = { Ric: 'णिच्', san: 'सन्', Karmani: 'कर्मणि' };
  const holdsForm = (t: Record<string, string> | undefined, f: string) => !!t && Object.values(t).some((x) => x.split(' / ').includes(f));
  for (const r of corpus) for (const w of r.words ?? []) {
    const root = deaccent(w.lemma ?? '');
    const form = deaccent(w.form ?? '').replace(/ं$/, 'म्');
    if (!root || !form || verbByForm[root + '|' + form]) continue;
    const terms = new Set<string>([...(w.notes ?? []).map((n: any) => n.term).filter(Boolean), ...Object.values(w.derived ?? {}) as string[]]);
    const lak = [...terms].find((t) => LAK_KEY[t]);
    if (!lak) continue;
    const own = verbParadigms[root];
    if (holdsForm(own?.[lak], form) || holdsForm(own?.[lak + '·आत्मनेपद'], form)) continue;
    const tagged = terms.has('णिच्') ? 'Ric' : terms.has('सन्') ? 'san' : terms.has('कर्मणि') || terms.has('भावे') || terms.has('यक्') ? 'Karmani' : '';
    const modes = [...new Set([tagged, '', 'Ric', 'Karmani', 'san'])] as ('' | 'Ric' | 'san' | 'Karmani')[];
    const cands: [string, string][] = [...(DHATU[root] ? [DHATU[root] as [string, string]] : []), ...(DHATU_MAP[root] ?? DHATU_MAP[root.replace(/्$/, '')] ?? [])];
    const pres = [...new Set(['', ...[...terms].map((t) => PFX_OF_DEV[t]).filter(Boolean), ...Object.keys(PFX_FIRST).filter((k) => form.startsWith(PFX_FIRST[k]))])];
    const wantPada = terms.has('आत्मनेपद') ? 'आत्मनेपद' : terms.has('परस्मैपद') ? 'परस्मैपद' : null;
    let done = false;
    for (const mode of modes) {
      for (const pre of pres) {
        for (const [aup, gana] of cands) {
          const m = tinParadigm(aup, gana, pre, mode);
          const cells = (m.get(form) ?? []).filter((c) => c.lak === lak);
          if (!cells.length) continue;
          const pada = (wantPada && cells.find((c) => c.pada === wantPada)?.pada) || cells[0].pada;
          const flat: Record<string, string> = {};
          for (const [f, cs] of m) for (const c of cs) {
            if (c.lak !== lak || c.pada !== pada) continue;
            const k = c.pu + '|' + c.vc;
            if (!flat[k]) flat[k] = f;
            else if (!flat[k].split(' / ').includes(f)) flat[k] += ' / ' + f;
          }
          const key = [lak, pada, pre ? 'pre=' + PFX_DEV[pre] : '', mode ? 'mode=' + MODE_DEV[mode] : '', 'gana=' + gana].filter(Boolean).join('·');
          (verbParadigms[root] ??= {})[key] = flat;
          verbByForm[root + '|' + form] = key;
          done = true;
          break;
        }
        if (done) break;
      }
      if (done) break;
    }
  }
  for (const [root, byLak] of tinByRoot) {
    const spec = DHATU[root];
    if (!spec) continue;
    for (const [lak, occs] of byLak) {
      for (const o of occs) {
        const fs2 = toSlp1(o.form);
        if (!fs2) continue;
        const p = padaFor(spec[0], spec[1], LAK_KEY[lak], fs2);
        if (p) padaIndex[root + '|' + o.form] = p;
      }
    }
  }
  /*
    ── कृदन्त ──────────────────────────────────────────────────────────────

    A participle is the one place where लिङ्ग really is a fact about the
    occurrence rather than the stem. गच्छन् declines in all three genders,
    because it agrees with whatever it describes, so गच्छन्तम् IS masculine and
    गच्छन्तीम् IS feminine — the form settles it, and the stem cannot.

    Nothing was settling it. 204 of 250 कृदन्त had no लिङ्ग and 209 no वचन,
    because the सुबन्त pass keys on the lemma and a participle's lemma is a
    ROOT: it tried to decline गम् as a प्रातिपदिक, which is not a word. The
    missing step is the one vidyut entry point the build never used —
    deriveKrdantas, which turns (root, कृत्) into the stem that then declines.

        गम् + शतृ  →  गच्छत्  →  गच्छन्तम्   (पुंलिङ्ग द्वितीया एकवचन)

    So: derive the stem, decline it in every cell, and keep the cells that
    produce the attested form. Same generate-and-match as everywhere else, and
    the same rule about ambiguity — a form two cells produce settles neither.

    The अव्यय कृत् (क्त्वा, ल्यप्, तुमुन्, णमुल्) take no ending at all. For
    those the derived string IS the word, so a match confirms the affix and the
    preverb and stops there; asking for their विभक्ति would be asking what case
    an indeclinable is in.
  */
  const krtLinga: Record<string, string> = {};
  /**
   * (root, कृत्) → the derived stem and every attested occurrence, so /usage
   * can show the कृदन्त the way it shows a noun: subject, grid, full paradigm.
   * Collected here because this pass is the one place the affix, the stem and
   * the cell are all in hand at once.
   */
  /** (root|affix name) → the dhātupāṭha entry and affix that made it, for its paradigm. */
  const krtSpec = new Map<string, { aup: string; gana: string; pre: string; krt: string }>();
  const krtGroups = new Map<string, {
    root: string; affix: string; stemSlp: string;
    occs: Array<{ form: string; cell: string | null; reading: string }>;
    /** each dhātupāṭha entry that made one of its forms → how often */
    from: Map<string, { aup: string; gana: string; krt: string; n: number }>;
  }>();
  let krtResolved = 0, krtAvyaya = 0, krtUnderivable = 0, krtNoSlp = 0, krtNoRoot = 0, krtPlacedNoAgree = 0;
  let krtNamed = 0, krtNameAmbiguous = 0, krtContradicts = 0;
  /** (lemma|form) → the कृत् affix, where the author wrote none and derivation found exactly one. */
  const krtIndex: Record<string, string> = {};
  {
    /** corpus tag → vidyut's affix name. */
    const KRT_KEY: Record<string, string> = {
      'क्त': 'kta', 'क्तवतु': 'ktavatu', 'शतृ': 'Satf', 'शानच्': 'SAnac',
      'क्वसु': 'kvasu', 'कानच्': 'kAnac', 'तव्य': 'tavya', 'अनीयर्': 'anIyar',
      'ण्यत्': 'Ryat', 'यत्': 'yat', 'क्यप्': 'kyap', 'तृच्': 'tfc',
      'तृन्': 'tfn', 'ण्वुल्': 'Rvul', 'णिनि': 'Rini', 'घञ्': 'GaY',
      'ल्युट्': 'lyuw', 'क्तिन्': 'ktin', 'अच्': 'ac', 'अङ्': 'aN',
      'क्विप्': 'kvip', 'विच्': 'vic', 'क्त्वा': 'ktvA', 'तुमुन्': 'tumun',
      'णमुल्': 'Ramul',
      /*
        ल्यप् is the only one vidyut rejects by name, and rightly: by 7.1.37 it
        is not an affix you choose but what क्त्वा BECOMES after a preverb —
        प्रकृत्य, not *प्रकृत्वा. So it is asked for as क्त्वा, and the preverb
        the corpus's own form carries is what turns it into ल्यप्.
      */
      'ल्यप्': 'ktvA'
    };
    /** निष्ठा names the pair क्त + क्तवतु (1.1.26); try both. */
    const KRT_ALIAS: Record<string, string[]> = { 'निष्ठा': ['kta', 'ktavatu'],
      'कृत्य': ['tavya', 'anIyar', 'Ryat', 'yat', 'kyap'] };
    const AVYAYA_KRT = new Set(['ktvA', 'tumun', 'Ramul']);
    /*
      vidyut's affix name back to the corpus's, for reporting a guess.

      Only ktvA is not one-to-one, and the exception is the same 7.1.37 as
      before: क्त्वा after a preverb IS ल्यप्, so the prefix that made the form
      derive is exactly what tells the two apart.
    */
    const KRT_DEV: Record<string, string> = Object.fromEntries(
      Object.entries(KRT_KEY).filter(([dev]) => dev !== 'ल्यप्').map(([dev, k]) => [k, dev])
    );
    const krtName = (krt: string, pre: string) =>
      krt === 'ktvA' ? (pre ? 'ल्यप्' : 'क्त्वा') : KRT_DEV[krt] ?? krt;

    /** (aupadeśika|gana|prefix|krt) → the stems it makes. */
    const krtStems = new Map<string, string[]>();
    function stemsFor(aup: string, gana: string, pre: string, krt: string): string[] {
      const key = `${aup}|${gana}|${pre}|${krt}`;
      const hit = krtStems.get(key);
      if (hit) return hit;
      let out: string[] = [];
      try {
        const res = v.deriveKrdantas({
          dhatu: dhatu(aup, gana, [], pre ? [pre] : []), krt
        });
        out = [...new Set(res.map((p: any) => p.text))] as string[];
      } catch { /* this root does not take this affix */ }
      krtStems.set(key, out);
      return out;
    }

    for (const r of corpus) {
      for (const w of r.words ?? []) {
        if (!w.lemma) continue;
        const terms = new Set<string>((w.notes ?? []).filter((n: any) => n.term).map((n: any) => n.term));
        const named = [...terms].filter((t) => KRT_KEY[t] || KRT_ALIAS[t]);
        /*
          Which affix, when the author did not say.

          91 कृदन्त carry the bare `कृदन्त` marker and no कृत्, and the affix is
          the one thing everything else about the word hangs off — its प्रयोग
          comes from the affix table, and without it there is no stem to decline
          and so no लिङ्ग, no विभक्ति and no वचन either. But the affix is
          recoverable the same way everything else here is: derive all
          twenty-six from the root and see which one produces this form.

          Asserted only when the answer is UNIQUE. तृच् and तृन् both make कर्तृ
          and no form can tell them apart, so a word whose stem two affixes
          produce keeps its silence — the derivation says "one of these", which
          is not an annotation.
        */
        const guessing = !named.length;
        if (guessing) {
          if (!terms.has('कृदन्त') && [...terms].some((t) => ALL_TYPE_MARKERS.has(t))) continue;
          // Never guess against something the author already wrote.
          if ([...terms].some((t) => KNOWN_VALUES.has(t) && !KRIDANTA_LEGAL.has(t))) { krtContradicts++; continue; }
        }
        const root = deaccent(w.lemma), form = deaccent(String(w.form ?? ''));
        const formSlp = toSlp1(form);
        if (!formSlp) { krtNoSlp++; continue; }

        const cands = DHATU_MAP[root] ?? DHATU_MAP[root.replace(/्$/, '')]
          ?? (DHATU[root] ? [DHATU[root]] : []);
        if (!cands?.length) { krtNoRoot++; continue; }
        const krts = guessing
          ? [...new Set(Object.values(KRT_KEY))]
          : named.flatMap((t) => KRT_ALIAS[t] ?? [KRT_KEY[t]]);
        const prefixes = ['', ...Object.keys(PFX_FIRST).filter((k) => form.startsWith(PFX_FIRST[k]))];

        const key = root + '|' + form;
        /**
         * Record what the declined participle stem says about this occurrence.
         *
         * Narrowed by what THIS occurrence is annotated as. गतम् is neuter
         * प्रथमा, neuter द्वितीया and masculine द्वितीया all at once, so the
         * string alone settles neither gender nor case — 35 came back ambiguous
         * on exactly that. But the author has already written the विभक्ति, and
         * once it says प्रथमा only the neuter survives. The annotation is not
         * competing with the derivation here; it is the second coordinate the
         * derivation needs.
         */
        function place(stem: string): string | null {
          const raw = cellsFor(stem, formSlp!);
          if (!raw.length) return null;
          const aVib = [...terms].find((t) => VIB_SET.has(t));
          const aVac = [...terms].find((t) => VAC_SET.has(t));
          let cells = aVib ? raw.filter((c) => VIB_DEV[c[1]] === aVib) : raw;
          if (!cells.length) cells = raw;      // engine and author disagree — trust neither
          else if (aVac) {
            const k = cells.filter((c) => VAC_DEV[c[2]] === aVac);
            if (k.length) cells = k;
          }
          const lg = new Set(cells.map((c) => c[0]));
          const vb = new Set(cells.map((c) => VIB_DEV[c[1]] + '|' + VAC_DEV[c[2]]));
          // Only what every producing cell agrees on. गच्छन्तम् is masculine in
          // all of them; a form that is two cases is neither.
          if (lg.size === 1) krtLinga[key] = LINGA_DEV[[...lg][0]];
          if (vb.size === 1 && !(key in cellIndex)) cellIndex[key] = [...vb][0];
          if (lg.size === 1 || vb.size === 1) krtResolved++; else krtPlacedNoAgree++;
          return vb.size === 1 ? [...vb][0] : null;
        }

        /** File this occurrence under its (root, कृत्) for the प्रयोग section. */
        function record(affix: string, stemSlp: string, cell: string | null, spec?: { aup: string; gana: string; krt: string }): void {
          const k = root + '|' + affix;
          const g = krtGroups.get(k) ?? { root, affix, stemSlp, occs: [], from: new Map() };
          if (spec) {
            const f = g.from.get(spec.aup + '|' + spec.gana) ?? { ...spec, n: 0 };
            f.n++;
            g.from.set(spec.aup + '|' + spec.gana, f);
          }
          if (!g.stemSlp && stemSlp) g.stemSlp = stemSlp;
          g.occs.push({ form, cell, reading: r.id });
          krtGroups.set(k, g);
        }

        /** Affix name → the stem that produced this form ('' for an indeclinable). */
        const fits = new Map<string, string>();
        const fitSpec = new Map<string, { aup: string; gana: string; pre: string; krt: string }>();
        let placed = false;
        outer:
        for (const pre of prefixes) {
          for (const [aup, gana] of cands) {
            for (const krt of krts) {
              for (const stem of stemsFor(aup, gana, pre, krt)) {
                const indeclinable = AVYAYA_KRT.has(krt);
                /*
                  A stem fits only in the case the author wrote, when they wrote
                  one. कृतः is the क्त participle in the प्रथमा and the genitive of
                  the क्विप् stem कृत्; गते a क्त locative or a form of the क्तिन्
                  noun गति. As strings they tie and the guess was abandoned; the
                  annotated विभक्ति is the second coordinate that breaks it — the
                  same narrowing place() applies once the affix is known.
                */
                const aVibFit = [...terms].find((t) => VIB_SET.has(t));
                const fitCells = indeclinable ? [] : cellsFor(stem, formSlp);
                if (indeclinable ? stem !== formSlp
                  : !(aVibFit ? fitCells.filter((c) => VIB_DEV[c[1]] === aVibFit) : fitCells).length) continue;
                if (guessing) {
                  if (!fits.has(krtName(krt, pre))) { fits.set(krtName(krt, pre), indeclinable ? '' : stem); fitSpec.set(krtName(krt, pre), { aup, gana, pre, krt }); }
                  break;
                }
                if (indeclinable) {
                  krtAvyaya++; placed = true;
                  record(krtName(krt, pre), '', null);
                  break outer;
                }
                krtSpec.set(root + '|' + krtName(krt, pre) + '|' + pre, { aup, gana, pre, krt });
                record(krtName(krt, pre), stem, place(stem), { aup, gana, krt });
                /*
                  निष्ठा names a PAIR (1.1.26 क्तक्तवतू निष्ठा) and कृत्य a class of
                  five; the derivation has just said which member this is. Record
                  it, so the affix table can give the word its प्रयोग — a word
                  tagged only निष्ठा was owed one and never got it.
                */
                if (named.every((t) => KRT_ALIAS[t])) { krtIndex[key] = krtName(krt, pre); krtNamed++; }
                placed = true;
                break outer;
              }
            }
          }
        }
        /*
          The guess, resolved. One fitting affix is an answer; several is not —
          तृच् and तृन् both make कर्तृ and the word cannot say which it is.
          Recorded on (lemma|form) so build-readings can fill कृत्, which then
          feeds प्रयोग through the affix table like any authored one would; and
          the stem that produced it is declined here and now, since a word whose
          affix we have just worked out is owed its लिङ्ग and वचन as much as one
          whose affix was written down.
        */
        if (guessing) {
          if (fits.size === 1) {
            const [[name, stem]] = [...fits];
            krtIndex[key] = name;
            krtNamed++;
            if (stem) { krtSpec.set(root + '|' + name + '|' + fitSpec.get(name)!.pre, fitSpec.get(name)!); record(name, stem, place(stem), fitSpec.get(name)!); }
            else { krtAvyaya++; record(name, '', null); }
          } else if (fits.size > 1) krtNameAmbiguous++;
          continue;
        }
        if (!placed) krtUnderivable++;
      }
    }
    console.log(
      `  कृदन्त: ${krtResolved} placed, ${krtAvyaya} indeclinable, ${krtUnderivable} not derivable, ` +
        `${krtPlacedNoAgree} ambiguous, ${krtNoRoot} lemma not a dhātu\n` +
        `    कृत् recovered: ${krtNamed} affix(es) named by derivation, ${krtNameAmbiguous} form(s) fit more than one, ` +
        `${krtContradicts} refused (would contradict an authored tag)`
    );
  }

  /*
    A participle's own table. Its lemma is its ROOT, so looking the lemma up
    declined the root as a noun: सन्तम् (अस् + शतृ) showed अस् as "āḥ, asau,
    asam". The stem has to be declined AS a kṛdanta — a bare 'sat' loses the
    नुम् of the strong cases (सन्, सन्तौ) — so the table is built from the root
    and affix, in all three genders (a participle agrees), and keyed
    "root+affix·लिङ्ग" for the rail.
  */
  for (const [k, spec] of krtSpec) {
    if (['ktvA', 'tumun', 'Ramul'].includes(spec.krt)) continue;   // indeclinable: no table
    const pratipadika = { krdanta: { dhatu: dhatu(spec.aup, spec.gana, [], spec.pre ? [spec.pre] : []), krt: spec.krt } };
    const [root, affix] = k.split('|');
    for (const [lgEn, lgDev] of Object.entries(LINGA_DEV)) {
      const flat: Record<string, string> = {};
      for (const vb of VIBHAKTIS)
        for (const vc of VACANAS) {
          try {
            const f = v.deriveSubantas({ pratipadika, linga: lgEn, vibhakti: vb, vacana: vc })[0]?.text as string | undefined;
            if (f) flat[VIB_DEV[vb] + '|' + VAC_DEV[vc]] = toDeva(f);
          } catch { /* cell not derivable */ }
        }
      // गतः and आगतः are two tables: the preverb is part of the kṛdanta
      if (Object.keys(flat).length) nounParadigms[`${root}+${affix}${spec.pre ? '·pre=' + spec.pre : ''}·${lgDev}`] = flat;
    }
  }

  /*
    Paradigms vidyut cannot derive, constructed from Kāle's rule
    (content/paradigms-constructed.yaml): महत् (§115), आशिष् (§114). Each table
    is vidyut's base with the cells the rule decides put in, and remembers its
    section so the rail can cite it (nounSources).
  */
  const nounSources: Record<string, string> = {};
  const nounByForm: Record<string, string> = {};
  {
    const { parse } = await import('yaml');
    const cf = path.join(process.cwd(), 'content/paradigms-constructed.yaml');
    const spec = fs.existsSync(cf) ? (parse(fs.readFileSync(cf, 'utf-8')) ?? {}) : {};
    for (const [stem, byLg] of Object.entries(spec as Record<string, Record<string, any>>))
      for (const [lg, e] of Object.entries(byLg)) {
        const flat: Record<string, string> = {};
        if (e.base)
          for (const vb of VIBHAKTIS) for (const vc of VACANAS) {
            try {
              const fs2 = [...new Set(v.deriveSubantas({ pratipadika: e.base, linga: LINGA_EN[lg], vibhakti: vb, vacana: vc }).map((x: any) => toDeva(x.text)))];
              if (fs2.length) flat[VIB_DEV[vb] + '|' + VAC_DEV[vc]] = fs2.join(' / ');
            } catch { /* cell not derivable */ }
          }
        // a rule that rewrites every cell (ṣatva: युस → युष)
        if (e.replace) for (const c of Object.keys(flat)) flat[c] = flat[c].split(e.replace[0]).join(e.replace[1]);
        Object.assign(flat, e.cells ?? {});
        nounParadigms[`${stem}·${lg}`] = flat;
        nounSources[`${stem}·${lg}`] = `Kāle §${e.kale}`;
      }
    /*
      Indefinite pronouns, Kāle §141: चित्, चन, अपि added to each case of किम्
      in every gender — कश्चित्, कस्मिंश्चित्, केनापि, कयाचन. Each cell is the
      किम् form joined to the particle by sandhi (vidyut-sandhi, as the reader's
      saṃhitā is), keyed किम्+चित्·लिङ्ग.
    */
    const { samhitaOf } = await import('./lib/sandhi');
    for (const lg of Object.keys(LINGA_EN)) {
      const base = nounParadigms['किम्·' + lg];
      if (!base) continue;
      for (const part of ['चित्', 'चन', 'अपि']) {
        const flat: Record<string, string> = {};
        for (const [cell, f] of Object.entries(base))
          flat[cell] = f.split(' / ').map((x) => samhitaOf(`${x} ${part}`, () => null).map((w) => w.text).join('').replace(/\s+/g, '')).join(' / ');
        nounParadigms[`किम्+${part}·${lg}`] = flat;
        nounSources[`किम्+${part}·${lg}`] = 'Kāle §141';
      }
    }
  }

  /*
    The last resort for a word still without a table whose lit cell is the
    word (scripts/check-paradigm-lit.ts). Declined as a plain stem, vidyut
    gets several stem types wrong — भगवत् as *भगवतम्, दातृ as *दातरम्, दिश् as
    *दिट् — and a kṛdanta the corpus never tagged (कर्तव्यम्, श्रान्तः) gets its
    root declined as a noun. Each wants its real derivation: -मत्/-वत् is the
    taddhita मतुप्, a stem that is a root (or a root + affix) is a kṛdanta. Try
    those, and keep one only if its cell IS the word — the corpus as arbiter.
  */
  {
    const { paradigmIndex, resolve } = await import('../src/lib/reader/wordParadigm');
    const RESCUE_KRT = ['kta', 'ktavatu', 'Satf', 'SAnac', 'tavyat', 'anIyar', 'yat', 'Ryat', 'kyap', 'tfc', 'Rvul', 'lyuw', 'GaY', 'Rini', 'kvip', 'kvin', 'kvasu', 'ac', 'ap', 'ka', 'ktin', 'lyu', 'u', 'yuc'];
    const KRT_NAME: Record<string, string> = {
      kta: 'क्त', ktavatu: 'क्तवतु', Satf: 'शतृ', SAnac: 'शानच्', tavyat: 'तव्यत्', anIyar: 'अनीयर्', yat: 'यत्',
      Ryat: 'ण्यत्', kyap: 'क्यप्', tfc: 'तृच्', Rvul: 'ण्वुल्', lyuw: 'ल्युट्', GaY: 'घञ्', Rini: 'णिनि', kvip: 'क्विप्',
      kvin: 'क्विन्', kvasu: 'क्वसु', ac: 'अच्', ap: 'अप्', ka: 'क', ktin: 'क्तिन्', lyu: 'ल्यु', u: 'उ', yuc: 'युच्'
    };
    const KRT_NAME_REV: Record<string, string> = Object.fromEntries(Object.entries(KRT_NAME).map(([k, d]) => [d, k]));
    KRT_NAME_REV['निष्ठा'] = 'kta';
    const PFX_OF_DEV2: Record<string, string> = Object.fromEntries(Object.entries(PFX_DEV).map(([k, d]) => [d, k]));
    const decline = (pratipadika: any, lgEn: string) => {
      const flat: Record<string, string> = {};
      for (const vb of VIBHAKTIS) for (const vc of VACANAS) {
        try {
          const res = v.deriveSubantas({ pratipadika, linga: lgEn, vibhakti: vb, vacana: vc });
          const fs = [...new Set(res.map((x: any) => toDeva(x.text)))] as string[];
          if (fs.length) flat[VIB_DEV[vb] + '|' + VAC_DEV[vc]] = fs.join(' / ');
        } catch { /* cell not derivable */ }
      }
      return flat;
    };
    let rescued = 0, tried = 0;
    const idx = () => paradigmIndex({ nounParadigms, verbParadigms, nounVariants, verbByForm, nounByForm });
    for (const r of corpus) for (const w of r.words ?? []) {
      const lemma = deaccent(w.lemma ?? '');
      const form = deaccent(w.form ?? '').replace(/ं$/, 'म्');
      if (!lemma || !form || /[॒॑]/.test(w.form ?? '')) continue;
      const terms = [...(w.notes ?? []).filter((n: any) => n.term).map((n: any) => n.term), ...Object.values(w.derived ?? {})] as string[];
      const vib = terms.find((t) => VIB_DEV_SET.has(t));
      if (!vib || terms.some((t) => LAK_KEY[t]) || terms.includes('तसिल्') || terms.includes('तसि') || (terms.includes('अव्यय') && terms.includes('तद्धित'))) continue;
      if (resolve(idx(), lemma, form, terms)) continue;
      tried++;
      const vacTag = ['एकवचन', 'द्विवचन', 'बहुवचन'].find((t) => terms.includes(t));
      const vac = vacTag ?? 'एकवचन';
      const cell = vib + '|' + vac;
      const lgs = (() => { const l = terms.find((t) => LINGA_EN[t]); return l ? [l] : Object.keys(LINGA_EN); })();
      const slp = toSlp1(lemma) ?? '';
      // candidates: [table key, pratipadika]
      const cands: [string, any][] = [];
      // the lemma itself, as a plain stem and as a ṅyāp stem (लक्ष्मीः keeps its visarga; बालिका does not)
      if (slp) cands.push([lemma, { basic: slp }]);
      // पुंस् transliterates puMs; vidyut knows it as pums
      if (/M/.test(slp)) cands.push([lemma, { basic: slp.replace(/M(?=[sS])/g, 'm') }]);
      if (/[AI]$/.test(slp)) cands.push([lemma, { nyap: slp }]);
      // an a-stem adjective in the feminine: its ṭāp or ṅīp stem (शाश्वत → शाश्वती)
      if (/a$/.test(slp) && terms.includes('स्त्रीलिङ्ग')) for (const f of ['A', 'I']) cands.push([lemma, { nyap: slp.slice(0, -1) + f }]);
      const m = slp.match(/^(.+)([mv]at)$/);
      if (m) cands.push([lemma, { taddhitanta: { stem: m[1], taddhita: 'matup' } }]);
      // the lemma is a root (कृ for कर्तव्यम्), or a root + an agent/action affix (दातृ, दिश्)
      // the lemma as a root, or a root under an agent or participle stem:
      // दातृ → दा, विद्वस् → विद्, परा-जि → जि
      const lem = lemma.split('-').at(-1)!;
      const agent = lem.replace(/तृ$/, '');
      const roots: string[] = [lem, agent, lem.replace(/(ि|ी)?न्$/, ''), lem.replace(/्?वस्$/, '्'),
        // an agent noun shows the root in guṇa (कर्तृ, नेतृ, होतृ): undo it — कर् → कृ, ने → नी/नि, हो → हु/हू
        ...(lem.endsWith('तृ') ? [agent.replace(/र्$/, 'ृ'), agent.replace(/े$/, 'ी'), agent.replace(/े$/, 'ि'), agent.replace(/ो$/, 'ु'), agent.replace(/ो$/, 'ू')] : [])];
      for (const rt of [...new Set(roots)]) {
        const dh = DHATU_MAP[rt] ?? DHATU[rt] ? [...(DHATU[rt] ? [DHATU[rt] as [string, string]] : []), ...(DHATU_MAP[rt] ?? [])] : [];
        const pres = ['', ...Object.keys(PFX_FIRST).filter((k) => form.startsWith(PFX_FIRST[k]))];
        for (const [aup, gana] of dh) for (const pre of pres) for (const krt of RESCUE_KRT)
          // the lemma IS the root (कृ for कर्तव्यम्): a kṛdanta table, root + affix;
          // otherwise the lemma is the stem (दातृ, दिश्) and its table is its own
          cands.push([rt === lem ? `${rt}+${KRT_NAME[krt] ?? krt}${pre ? '·pre=' + pre : ''}` : lemma, { krdanta: { dhatu: dhatu(aup, gana, [], pre ? [pre] : []), krt } }]);
      }
      /*
        The word's own derivation, from its tags. A taddhita or compound whose
        lemma is its base (कौन्तेयः under कुन्ती, सत्यवादी under वद्) is declined
        as what it is: vidyut derives the base + the tagged taddhita (कुन्ती +
        ढक् → कौन्तेय), or the root + the tagged kṛt with its upapada (सत्य +
        वद् + णिनि → सत्यवादिन्) or preverbs (अनु-प्र-आप् + क्त). Reading a stem
        back from the form alone was tried and is wrong: वेदविदम् fits an
        a-stem वेदविद as well as वेदविद्.
      */
      const fs = toSlp1(form) ?? '';
      const tagSlp = (t: string) => toSlp1(t) ?? '';
      const tdTags = terms.filter((t) => /्$|^छ$|^त्व$|^विनि$|^इनि$/.test(t) && !LAK_KEY[t] && !KRT_NAME_REV[t] && !VIB_DEV_SET.has(t));
      for (const t of tdTags)
        for (const st of [...new Set([slp, slp.replace(/I$/, 'i').replace(/A$/, 'a')])])
          // (vidyut takes a ṅyāp base short: कुन्ति + ढक् → कौन्तेय)
          if (st) cands.push([`${lemma}+${t}`, { taddhitanta: { stem: st, taddhita: tagSlp(t) } }]);
      // a feminine whose nominative singular is its stem (लघ्वी, राक्षसी, आरम्भगुर्वी)
      if (vib === 'प्रथमा' && vac === 'एकवचन' && /[AI]$/.test(fs) && terms.includes('स्त्रीलिङ्ग'))
        cands.push([form, { nyap: fs }]);
      let krtTags = [...new Set(terms.map((t) => KRT_NAME_REV[t]).filter(Boolean))] as string[];
      // tagged only कृदन्त or निष्ठा: the participles a reader meets
      if (!krtTags.length && (terms.includes('कृदन्त') || terms.includes('निष्ठा') || /^(प्र|नि|उद्|सम्|वि|अनु|परि|आ)/.test(lem)))
        krtTags = terms.includes('निष्ठा') ? ['kta', 'ktavatu'] : ['kta', 'Satf', 'SAnac', 'ktavatu', 'yat', 'Ryat'];
      /*
        A lemma written with its preverb fused (उदि, प्रसिध्, नियम्, आरुह्): the
        root is what follows the preverb, and the preverb goes to vidyut.
      */
      const MATRA_V: Record<string, string> = { 'ा': 'आ', 'ि': 'इ', 'ी': 'ई', 'ु': 'उ', 'ू': 'ऊ', 'ृ': 'ऋ', 'े': 'ए', 'ो': 'ओ' };
      const fused: [string, string][] = [];
      for (const [k, d] of Object.entries(PFX_DEV)) {
        const head = d.replace(/ङ्$/, '').replace(/्$/, '');
        if (lem.length > head.length && lem.startsWith(head)) {
          let rest = lem.slice(head.length);
          if (MATRA_V[rest[0]]) rest = MATRA_V[rest[0]] + rest.slice(1);
          else if (d.endsWith('्') && rest[0] === '्') rest = rest.slice(1);
          if (DHATU_MAP[rest] || DHATU[rest]) fused.push([rest, k]);
        }
      }
      // the corpus's spelling of a root against the dhātupāṭha's: दूष् (the
      // causative's vowel) → दुष्, मूर्च्छ् → मुर्छ्
      const spell = [...new Set([lem.replace(/ू/g, 'ु'), lem.replace(/च्छ/g, 'छ'), lem.replace(/ू/g, 'ु').replace(/च्छ/g, 'छ')])]
        .filter((x) => x !== lem && (DHATU_MAP[x] || DHATU[x])).map((x) => [x, ''] as [string, string]);
      if (krtTags.length) for (const [rt, fixedPre] of [[lem, ''] as [string, string], ...fused, ...spell]) {
        const dh: [string, string][] = [...(DHATU[rt] ? [DHATU[rt] as [string, string]] : []), ...(DHATU_MAP[rt] ?? [])];
        // preverbs: one or two (अनु-प्र-आप्, वि-अति-इ), from the tags or the form's opening
        const p1 = [...new Set([...terms.map((t) => PFX_OF_DEV2[t]).filter(Boolean), ...Object.keys(PFX_FIRST).filter((k) => form.startsWith(PFX_FIRST[k]))])] as string[];
        const preSets: string[][] = fixedPre ? [[fixedPre], ...Object.keys(PFX_FIRST).map((y) => [fixedPre, y])]
          : [[], ...p1.map((x) => [x]), ...p1.flatMap((x) => Object.keys(PFX_FIRST).map((y) => [x, y]))];
        // अलम् is a gati, not an upasarga, but takes the same place (अलङ्कृत)
        if (/^अल[ंङ]/.test(form)) preSets.push(['alam'], ...Object.keys(PFX_FIRST).map((y) => [y, 'alam']), ...Object.keys(PFX_FIRST).map((y) => ['sam', y]).slice(0, 0));
        // an upapada: the form's opening, up to where the root's part begins
        const ups = terms.includes('उपपद-तत्पुरुष') ? [...Array(Math.max(0, fs.length - 2)).keys()].map((i) => fs.slice(0, i + 2)) : [];
        for (const [aup, gana] of dh) for (const krt of krtTags) {
          for (const pres of preSets)
            // plain, and causative (तारिताः is तॄ + णिच् + क्त)
            for (const sanadi of [[], ['Ric']]) {
              cands.push([`${rt}+${sanadi.length ? 'णिच्+' : ''}${KRT_NAME[krt] ?? krt}${pres.length ? '·pre=' + pres.join('+') : ''}`, { krdanta: { dhatu: dhatu(aup, gana, sanadi, pres), krt } }]);
              // the passive participle in -यमान (नीयमान): शानच् of the कर्मणि लट्
              if (krt === 'SAnac') cands.push([`${rt}+${sanadi.length ? 'णिच्+' : ''}कर्मणि+शानच्${pres.length ? '·pre=' + pres.join('+') : ''}`, { krdanta: { dhatu: dhatu(aup, gana, sanadi, pres), krt, lakara: 'Lat', prayoga: 'Karmani' } }]);
            }
          /*
            An upapada compound (वेदवित्, सत्यवादी, ग्रामवासी): vidyut's upapada
            input traps at this pin, so the stem is composed — the form's
            opening + the kṛt's own stem (विद् for क्विप्; वादिन् from वादी for
            णिनि) — and declined as a plain stem, which vidyut does right.
          */
          if (ups.length) {
            let kst = '';
            try {
              const nom = v.deriveSubantas({ pratipadika: { krdanta: { dhatu: dhatu(aup, gana), krt } }, linga: 'Pum', vibhakti: 'Prathama', vacana: 'Eka' })[0]?.text ?? '';
              kst = krt === 'kvip' || krt === 'kvin' ? (toSlp1(rt) ?? '') : /I$/.test(nom) ? nom.slice(0, -1) + 'in' : '';
            } catch { /* no kṛt stem */ }
            if (kst) for (const up of ups) cands.push([`${toDeva(up)}+${rt}+${KRT_NAME[krt] ?? krt}`, { basic: up + kst }]);
          }
        }
      }
      /*
        A participle, taddhita or compound that is an a-stem (क्त, शानच्, कृत्य,
        ष्यञ्, अण्, …) but which vidyut forms otherwise (तृषित with iṭ where it
        gives तृष्ट; जीवमान; लग्न): the stem the text attests, taken from the
        form by its a-stem ending, declined as an a-stem. Last, after every
        derivation; kept only if its cell is the word.
      */
      const A_ENDINGS = ['AnAm', 'eByaH', 'eByAm', 'ABiH', 'AByaH', 'ABis', 'AsAm', 'AyAH', 'AyAm', 'AyE', 'asya', 'ayoH', 'ezu', 'Asu', 'ena', 'Aya', 'At', 'AH', 'aH', 'am', 'Am', 'An', 'Ani', 'EH', 'O', 'e', 'A'];
      const derivedA = terms.some((t) => ['क्त', 'क्तवतु', 'शानच्', 'तव्यत्', 'अनीयर्', 'यत्', 'ण्यत्', 'ष्यञ्', 'अण्', 'यञ्', 'ढक्', 'तद्धित', 'कृदन्त', 'निष्ठा', 'तत्पुरुष', 'कर्मधारय', 'बहुव्रीहि'].includes(t) || /समास|तत्पुरुष/.test(t));
      if (derivedA) for (const e of A_ENDINGS) if (fs.endsWith(e) && fs.length > e.length + 2) {
        const st = fs.slice(0, -e.length);
        const key = KRT_NAME_REV ? `${lem}+${terms.find((t) => KRT_NAME_REV[t] || /्$|^त्व$/.test(t) && !LAK_KEY[t] && !VIB_DEV_SET.has(t)) ?? 'अ'}` : lem;
        cands.push([key, { basic: st + 'a' }], [key, { nyap: st + 'A' }]);
      }
      if (terms.includes('स्त्रीलिङ्ग') || !terms.some((t) => LINGA_EN[t]))
        for (const [base, pr] of [...cands]) {
          if (!pr.krdanta) continue;
          let nom = '';
          try { nom = v.deriveSubantas({ pratipadika: pr, linga: 'Pum', vibhakti: 'Prathama', vacana: 'Eka' })[0]?.text ?? ''; } catch { continue; }
          // गच्छन् → गच्छन्ती, रुदन् → रुदती, नीयमानः → नीयमाना, कृतवान् → कृतवती
          const fems = /aH$/.test(nom) ? [nom.slice(0, -2) + 'A'] : /vAn$/.test(nom) ? [nom.slice(0, -3) + 'vatI']
            : /an$/.test(nom) ? [nom.slice(0, -2) + 'antI', nom.slice(0, -2) + 'atI'] : [];
          for (const f of fems) cands.push([base, { nyap: f }]);
        }
      let hit = false;
      for (const [base, pr] of cands) {
        for (const lg of lgs) {
          // an untagged number is any number: the reader lights the one that holds the form
          let ok = false;
          for (const vc of vacTag ? [vacTag] : ['एकवचन', 'द्विवचन', 'बहुवचन']) {
            let f: string | undefined;
            try { f = v.deriveSubantas({ pratipadika: pr, linga: LINGA_EN[lg], vibhakti: Object.keys(VIB_DEV).find((k) => VIB_DEV[k] === vib)!, vacana: Object.keys(VAC_DEV).find((k) => VAC_DEV[k] === vc)! }).map((x: any) => toDeva(x.text)).join(' / '); } catch { continue; }
            if (f && f.split(' / ').some((x) => x.replace(/[ङञणनम]्(?=[क-ह])/g, 'ं') === form.replace(/[ङञणनम]्(?=[क-ह])/g, 'ं'))) { ok = true; break; }
          }
          if (!ok) continue;
          const key = `${base}·${lg}`;
          if (!nounParadigms[key] || !(nounParadigms[key][cell] ?? '').split(' / ').includes(form)) nounParadigms[key] = decline(pr, LINGA_EN[lg]);
          // a stem read from the form is not the lemma: point the word at it
          if (base !== lemma) nounByForm[`${lemma}|${form}`] = key;
          hit = true;
          break;
        }
        if (hit) break;
      }
      if (hit) rescued++;
    }
    console.log(`  paradigm rescue: ${rescued} of ${tried} words without a true table got one (मतुप्, or the kṛdanta that derives them)`);
  }

  const ambiguousKeys = new Set<string>();
  for (const e of [...entries, ...tinEntries]) {
    for (const [cell, list] of Object.entries(e.grid as any)) {
      for (const a of list as any[]) {
        const key = e.subject + '|' + a.form;
        if (ambiguousKeys.has(key)) continue;
        // Only unambiguous placements survive. फलम् is प्रथमा and द्वितीया both,
        // and asserting one would repeat the error the quiz was built to avoid.
        if (key in cellIndex && cellIndex[key] !== cell) {
          ambiguousKeys.add(key);
          delete cellIndex[key];
          continue;
        }
        cellIndex[key] = cell;
      }
    }
  }

  /*
    ── the कृदन्त entries ─────────────────────────────────────────────────
    A participle browses like a noun once you know which noun it is: the
    subject is the (root, affix) pair, the stem is derived rather than cited,
    and it declines in all three genders because it agrees. The अव्यय कृत्
    (क्त्वा, तुमुन्…) have one form each and no grid, so they ship the way a
    once-seen noun does — a name and a count.
  */
  const kridantaRich: any[] = [];
  const kridantaSparse: any[] = [];
  for (const g of krtGroups.values()) {
    const subject = `${g.root} + ${g.affix}`;
    const distinct = new Set(g.occs.map((o) => o.form));
    if (!g.stemSlp) {
      kridantaSparse.push({ subject, linga: null, forms: distinct.size, filled: 0 });
      continue;
    }
    /*
      Declined as a kṛdanta, from the root and the affix, and without a
      preverb: the entry is भू + क्त, so its table is भूतः and not the अभिभूतः
      its first reading happened to have. The bare stem will not do. Given
      'गच्छत्' vidyut cannot know the शतृ that brings नुम् (गच्छन्), nor given
      'दातृ' the तृच् that lengthens (दातारः). Where the readings use two entries
      of one root, both sets of forms stand (पूर्णः, पूरितः), the commoner first.
    */
    const tables: Record<string, Record<string, string[]>> = {};
    for (const [lgEn, lgDev] of Object.entries(LINGA_DEV)) {
      const out: Record<string, string[]> = (tables[lgDev] = {});
      for (const f of [...g.from.values()].sort((a, b) => b.n - a.n))
        for (const vb of VIBHAKTIS) for (const vc of VACANAS) {
          try {
            const got = v.deriveSubantas({ pratipadika: { krdanta: { dhatu: dhatu(f.aup, f.gana), krt: f.krt } }, linga: lgEn, vibhakti: vb, vacana: vc });
            const cell = (out[VIB_DEV[vb] + '|' + VAC_DEV[vc]] ??= []);
            for (const p of got) if (!cell.includes(toDeva(p.text))) cell.push(toDeva(p.text));
          } catch { /* cell not derivable */ }
        }
    }
    const grid: Record<string, any[]> = {};
    for (const o of g.occs) {
      if (!o.cell) continue;
      for (const a of (occByStem.get(g.root) ?? []).filter((x) => x.form === o.form && x.reading === o.reading)) {
        (grid[o.cell] ??= []).push({ ...a, ambiguous: false, attested: true });
      }
    }
    for (const k of Object.keys(grid)) {
      const seen = new Set<string>();
      grid[k] = grid[k].filter((a: any) => {
        const id = a.reading + ':' + a.formRaw;
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      });
      grid[k].sort((a: any, b: any) => a.position - b.position);
      const total = grid[k].length;
      grid[k] = grid[k].slice(0, 3);
      if (total > 3) grid[k][0].more = total - 3;
    }
    kridantaRich.push({
      subject,
      kind: 'kridanta',
      linga: null,
      group: g.affix,
      terminal: '',
      pinned: { 'कृत्': g.affix },
      forms: distinct.size,
      filled: Object.keys(grid).length,
      total: VIBHAKTIS.length * VACANAS.length,
      grid,
      // Agreement means all three genders are real; show them all, the way a
      // pronoun does.
      paradigm: tables['पुंलिङ्ग'],
      paradigmByLinga: tables,
      unplaced: []
    });
  }
  kridantaRich.sort((a, b) => b.filled - a.filled || b.forms - a.forms);
  const krtAffixGroups = [...new Set(kridantaRich.map((e) => e.group))]
    .map((a) => ({ id: a, dev: a, en: '' }));

  /* ── the अव्यय list ─────────────────────────────────────────────────────
     No paradigm exists to grid: an indeclinable is one form for life (1.1.37).
     What a reference wants instead is the inventory, filed by भेद, each word
     with its gloss and how often the corpus uses it. */
  const avyayaList = [...avyayaWords]
    .map(([stem, e]) => ({ subject: stem, bheda: e.bheda || null, gloss: e.gloss, forms: e.count }))
    .sort((a, b) => b.forms - a.forms);

  const index = {
    generated: new Date().toISOString(),
    cells: cellIndex,
    padas: padaIndex,
    lingas: lingaIndex,
    // Per-OCCURRENCE gender, for participles. Keyed (lemma|form) rather than by
    // stem, because a participle agrees and so has no one gender of its own.
    krtLingas: krtLinga,
    formLingas: formLinga,
    // (lemma|form) → कृत्, recovered by derivation where the author wrote none.
    krts: krtIndex,
    ganas: ganaIndex,
    nounParadigms,
    verbParadigms,
    verbByForm,
    nounByForm,
    nounSources,
    nounVariants,
    sections: [
      {
        kind: 'subanta',
        dev: 'सुबन्त',
        en: 'nouns',
        axes: [
          { feature: 'विभक्ति', values: VIBHAKTIS.map((k) => VIB_DEV[k]) },
          { feature: 'वचन', values: VACANAS.map((k) => VAC_DEV[k]) }
        ],
        entries: rich,
        sparse,
        // Only the classes the corpus actually populates, in the tradition's
        // order. An empty class is not worth a heading.
        groups: SUBANTA_GROUPS
          .filter((g) => rich.some((e: any) => e.group === g.id))
          .map((g) => ({ id: g.id, dev: g.dev, en: g.en, exemplar: g.exemplar })),
        groupBy: 'प्रातिपदिकान्त'
      },
      {
        kind: 'sarvanama',
        dev: 'सर्वनाम',
        en: 'pronouns',
        axes: [
          { feature: 'विभक्ति', values: VIBHAKTIS.map((k) => VIB_DEV[k]) },
          { feature: 'वचन', values: VACANAS.map((k) => VAC_DEV[k]) }
        ],
        entries: sarvaRich,
        sparse: sarvaSparse,
        groups: SARVANAMA_GROUPS
          .filter((g) => sarvaRich.some((e: any) => e.group === g.id))
          .map((g) => ({ id: g.id, dev: g.dev, en: g.en, exemplar: g.exemplar })),
        groupBy: 'प्रकार'
      },
      {
        kind: 'tinanta',
        dev: 'तिङन्त',
        en: 'verbs',
        axes: [
          { feature: 'पुरुष', values: PURUSHAS.map((k) => PUR_DEV[k]) },
          { feature: 'वचन', values: VACANAS.map((k) => VAC_DEV[k]) }
        ],
        entries: tinEntries,
        sparse: [],
        groups: Object.keys(GANA_DEV)
          .filter((g) => tinEntries.some((e: any) => e.group === g))
          .map((g) => ({ id: g, dev: GANA_DEV[g], en: '' })),
        groupBy: 'गण'
      },
      {
        kind: 'kridanta',
        dev: 'कृदन्त',
        en: 'participles & verbal derivatives',
        axes: [
          { feature: 'विभक्ति', values: VIBHAKTIS.map((k) => VIB_DEV[k]) },
          { feature: 'वचन', values: VACANAS.map((k) => VAC_DEV[k]) }
        ],
        entries: kridantaRich,
        sparse: kridantaSparse,
        groups: krtAffixGroups,
        groupBy: 'कृत्'
      },
      {
        kind: 'taddhita',
        dev: 'तद्धित',
        en: 'secondary derivatives',
        axes: [
          { feature: 'विभक्ति', values: VIBHAKTIS.map((k) => VIB_DEV[k]) },
          { feature: 'वचन', values: VACANAS.map((k) => VAC_DEV[k]) }
        ],
        entries: tadS.rich,
        sparse: tadS.sparse
      },
      {
        kind: 'sankhya',
        dev: 'संख्या',
        en: 'numerals',
        axes: [
          { feature: 'विभक्ति', values: VIBHAKTIS.map((k) => VIB_DEV[k]) },
          { feature: 'वचन', values: VACANAS.map((k) => VAC_DEV[k]) }
        ],
        entries: sanS.rich,
        sparse: sanS.sparse
      },
      {
        kind: 'sarvadi',
        dev: 'सर्वादि',
        en: 'pronominal adjectives',
        axes: [
          { feature: 'विभक्ति', values: VIBHAKTIS.map((k) => VIB_DEV[k]) },
          { feature: 'वचन', values: VACANAS.map((k) => VAC_DEV[k]) }
        ],
        entries: srvS.rich,
        sparse: srvS.sparse
      },
      {
        kind: 'avyaya',
        dev: 'अव्यय',
        en: 'indeclinables',
        axes: [
          { feature: 'अव्यय-भेद', values: [...new Set(avyayaList.map((x) => x.bheda).filter(Boolean))] as string[] },
          { feature: '', values: [] }
        ],
        entries: [],
        sparse: [],
        list: avyayaList,
        groupBy: 'अव्यय-भेद'
      }
    ],
    unlemmatized
  };

  fs.writeFileSync(USAGE_OUT, JSON.stringify(index, null, 0));

  // ── tiṅanta form → parse index ────────────────────────────────────────────
  // vidyut is a GENERATOR: to know what अगच्छन् IS, generate every cell of every
  // root and see what produces it. This inverts the whole verbal paradigm —
  // root × लकार × पुरुष × वचन × पद — into a form → features map, so a verb gets
  // its लकार, पुरुष, वचन and पद with NO authoring (the लकार tag included). A
  // feature is recorded only when every cell producing the form AGREES on it;
  // ambiguous features are left out rather than guessed.
  const TIN_OUT = path.join(process.cwd(), 'static/data/tin-forms.json');
  const tinIndex: Record<string, Record<string, string>> = {};
  const raw2: Record<string, { lak: Set<string>; pu: Set<string>; vc: Set<string>; pada: Set<string> }> = {};
  for (const [root, [aup, gana]] of Object.entries(DHATU)) {
    for (const [lakDev, lakKey] of Object.entries(LAK_KEY)) {
      for (const pu of PURUSHAS)
        for (const vc of VACANAS)
          for (const pada of ['Parasmaipada', 'Atmanepada'] as const) {
            let res: any[] = [];
            try {
              res = v.deriveTinantas({
                dhatu: dhatu(aup, gana),
                lakara: lakKey, prayoga: 'Kartari', purusha: pu, vacana: vc, pada,
                skip_at_agama: false
              });
            } catch { continue; }
            for (const p of res) {
              const dev = toDeva(p.text);
              const k = root + '|' + dev;
              const b = (raw2[k] ??= { lak: new Set(), pu: new Set(), vc: new Set(), pada: new Set() });
              b.lak.add(lakDev); b.pu.add(PUR_DEV[pu]); b.vc.add(VAC_DEV[vc]); b.pada.add(pada === 'Parasmaipada' ? 'परस्मैपद' : 'आत्मनेपद');
            }
          }
    }
  }
  for (const [k, b] of Object.entries(raw2)) {
    const out: Record<string, string> = {};
    if (b.lak.size === 1) out['लकार'] = [...b.lak][0];
    if (b.pu.size === 1) out['पुरुष'] = [...b.pu][0];
    if (b.vc.size === 1) out['वचन'] = [...b.vc][0];
    if (b.pada.size === 1) out['पद'] = [...b.pada][0];
    if (Object.keys(out).length) tinIndex[k] = out;
  }
  /*
    THE SECOND PASS: the verbs the first pass cannot see.

    The enumeration above walks the thirty hand-written roots with `prefixes:
    []`, so two whole classes of form fall out of the index and reach the reader
    with no लकार, no पुरुष, no वचन and no पद:

      A PREVERB FUSES INTO THE STEM. आगच्छति is आ + गम् and अधीते is अधि + इ;
      neither derives from the bare root, so neither is a key. 208 of 666 finite
      verbs were unmatched.

      THE ROOT IS NOT IN THE HAND TABLE, or is the wrong homonym of it. अधीते is
      the sharper case: `इ` is three dhātus — इण् gatau, इङ् adhyayane, इक्
      smaraṇe — and the hand table has only इण्, which is parasmaipada. अधि + इण्
      derives अध्येति. The form on the page is अधीते, and only इङ् produces it.

    So this pass takes the forms the index still misses and asks the Dhātupāṭha
    proper (static/data/dhatu-map.json, 1579 roots with every candidate kept)
    with the preverbs the form could plausibly carry. A candidate that produces
    the attested form is the right one — derivation settles the homonym, which
    is why build-dhatu-map refuses to choose and hands over the whole list.

    Cost is held down two ways: only prefixes whose surface the form actually
    starts with are tried, and each (candidate, prefix) paradigm is enumerated
    once and cached, since many forms share a root.
  */
  /*
    Every finite verb the corpus attests, as (lemma, form) — plus every word
    that might be one and was never asked.

    This pass used to consider only words the author had ALREADY marked as
    verbs, by a लकार or a पद tag. That is circular, and it is why 165 words are
    untyped: आगच्छति carries the single note [गम्] because its reading is
    teaching the preverb, गम्यते carries [यक्, गम्, कर्मणि] because its reading
    is teaching the passive, and neither ever reached the derivation that would
    have said what they are. A word with no type tag is precisely the word most
    worth asking about, and the derivation answers without being told:
    आगच्छति derives from आ + गम् in लट् and nothing else does, so it is a
    तिङन्त and its लकार, पुरुष, वचन and पद all follow.

    Candidates are still gated on having a lemma and on that lemma being a
    dhātu, so the extra work is bounded — and a word that derives from nothing
    simply gets no answer, exactly as before.
  */
  const wanted = new Map<string, { lemma: string; form: string }>();
  for (const r of corpus)
    for (const w of r.words ?? []) {
      if (!w.lemma) continue;
      const tags = [...(w.notes ?? []).map((n: any) => n.term).filter(Boolean),
                    ...Object.values(w.derived ?? {})] as string[];
      const saysVerb = tags.some((t) => LAK_KEY[t] !== undefined || t === 'परस्मैपद' || t === 'आत्मनेपद');
      // Untyped means no marker of ANY word type — not merely no verb marker.
      // A word already known to be a सुबन्त must not be re-litigated as a verb.
      const untyped = !tags.some((t) => ALL_TYPE_MARKERS.has(t));
      if (!saysVerb && !untyped) continue;
      const lemma = deaccent(w.lemma), form = deaccent(String(w.form ?? ''));
      if (!form || tinIndex[`${lemma}|${form}`]) continue;
      wanted.set(`${lemma}|${form}`, { lemma, form });
    }

  let rescued = 0, withPrefix = 0;
  const derivedStem: Record<string, number> = { Ric: 0, san: 0, Karmani: 0 };
  for (const { lemma, form } of wanted.values()) {
    const cands = DHATU_MAP[lemma] ?? (DHATU[lemma] ? [DHATU[lemma]] : []);
    if (!cands.length) continue;
    // '' first: a bare form should never be credited with a preverb
    const prefixes = ['', ...Object.keys(PFX_FIRST).filter((k) => form.startsWith(PFX_FIRST[k]))];
    /*
      The plain root first, then the derived stems a finite verb is most often
      built on: the causative (धारयति, शमयति), the passive (पच्यते, भुज्यन्ते)
      and the desiderative (जिज्ञासते). In that order, so a form that derives
      plainly is never credited with a णिच् it lacks — the same rule as '' first
      among the preverbs. These were the bulk of the verbs still unparsed once
      the dhātupāṭha was in: the root was found, the stem was not.
    */
    const MODES = ['', 'Ric', 'Karmani', 'san'] as const;
    let found: {
      cells: { lak: string; pu: string; vc: string; pada: string }[];
      pre: string; mode: typeof MODES[number]; gana: string;
    } | null = null;
    for (const mode of MODES) {
      for (const pre of prefixes) {
        for (const [aup, gana] of cands) {
          const cells = tinParadigm(aup, gana, pre, mode).get(form);
          if (cells?.length) { found = { cells, pre, mode, gana }; break; }
        }
        if (found) break;
      }
      if (found) break;
    }
    if (!found) continue;
    const agree = (f: (c: any) => string) => {
      const set = new Set(found!.cells.map(f));
      return set.size === 1 ? [...set][0] : undefined;
    };
    const out: Record<string, string> = {};
    const lak = agree((c) => c.lak); if (lak) out['लकार'] = lak;
    const pu = agree((c) => c.pu); if (pu) out['पुरुष'] = pu;
    const vc = agree((c) => c.vc); if (vc) out['वचन'] = vc;
    const pd = agree((c) => c.pada); if (pd) out['पद'] = pd;
    // The preverb the derivation NEEDED is a fact about the word, not a guess.
    if (found.pre && PFX_DEV[found.pre]) { out['उपसर्ग'] = PFX_DEV[found.pre]; withPrefix++; }
    // The derived stem it needed, and the root's गण — the root a causative or
    // passive is built on still has its class, even where candidate-unanimity
    // left it out of the गण index.
    if (found.mode === 'Ric') out['सनादि'] = 'णिच्';
    if (found.mode === 'san') out['सनादि'] = 'सन्';
    if (found.mode === 'Karmani') out['प्रयोग'] = 'कर्मणि';
    if (found.mode) derivedStem[found.mode]++;
    if (GANA_BARE[bareGana(found.gana)]) out['गण'] = GANA_BARE[bareGana(found.gana)];
    if (Object.keys(out).length) { tinIndex[`${lemma}|${form}`] = out; rescued++; }
  }

  fs.writeFileSync(TIN_OUT, JSON.stringify(tinIndex, null, 0));
  console.log(
    `  tiṅanta index: ${Object.keys(tinIndex).length} forms → parse, ` +
      `${Object.keys(DHATU).length} hand-checked roots + ${rootsResolved} resolved by derivation` +
      `\n    + ${rescued} of ${wanted.size} unmatched corpus form(s) resolved from the dhātupāṭha` +
      ` (${withPrefix} needed a preverb; ${derivedStem.Ric} causative, ${derivedStem.Karmani} passive, ${derivedStem.san} desiderative)`
  );

  const withGrid = rich.filter((e) => e.paradigm).length;
  const unplacedTotal = rich.reduce((n, e) => n + e.unplaced.length, 0);
  const kb = Math.round(fs.statSync(USAGE_OUT).size / 1024);
  const topUnmapped = [...unmappedRoots.entries()]
    .sort((a, b) => b[1] - a[1]).slice(0, 8).map(([r, n]) => `${r}:${n}`).join(' ');
  console.log(
    `Wrote → ${path.relative(process.cwd(), USAGE_OUT)} (${kb}KB)\n` +
      `  सुबन्त: ${rich.length} stems — ${withGrid} with a settled gender and a full grid,\n` +
      `          ${rich.length - withGrid} attested-forms-only, ${sparse.length} seen once,\n` +
      `          ${unplacedTotal} form(s) outside the classical paradigm (Vedic)\n` +
      `  सर्वनाम: ${sarvaRich.length} pronouns, ${sarvaSparse.length} seen once\n` +
      `  तिङन्त: ${tinEntries.length} (root, लकार) grids — ${tinResolved} form(s) resolve to one cell,\n` +
      `          ${tinAmbiguous} to several, ${tinUnderivable} do not derive\n` +
      `          ${tinUnmapped} occurrence(s) skipped: root not in the dhātu table (${topUnmapped})\n` +
      `  ${unlemmatized} annotated word(s) carry no lemma and cannot be indexed`
  );
}

main();
