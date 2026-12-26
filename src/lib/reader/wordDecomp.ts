/**
 * wordDecomp.ts — what to show below the quiz for a word that is NOT in a grid.
 *
 * A paradigm table is the right exhibit only for सुबन्त and तिङन्त — words that
 * occupy a cell in a declension or conjugation. The other types are told apart
 * by a decomposition, not by coordinates (WORD-TYPES.md draws exactly this
 * grid/typology split):
 *
 *   - समास    → its विग्रह: राजपुरुषः resolves to राज्ञः पुरुषः
 *   - कृदन्त   → प्रकृति + affix: शूर + त्व → शूरत्वम्
 *   - तद्धित   →  "                       "
 *   - सन्धि    → the split at the join: वाक् + अत्र → वाग्
 *
 * All three are already authored in the corpus as free text — a `विग्रह:` note,
 * a cite `role` that ends "→ form", a सन्धि `en`/`text`. This module extracts the
 * decomposition from that text so the rail can show it as a structured strip
 * rather than leaving the slot empty for every non-declining word. Extraction is
 * deliberately conservative: a note it cannot parse yields nothing, so the strip
 * never shows a mangled analysis — the terms and cites already carry the fact.
 */

export interface Decomp {
  kind: 'सन्धि' | 'प्रत्यय'; // sandhi split · affix chain
  label: string; // the human tag shown before the strip
  parts: string; // the decomposition itself, in Devanagari
}

interface Note {
  term?: string;
  en?: string;
  text?: string;
  cite?: string;
  role?: string;
}

/** The kinds of compound. A word tagged with one of them has a विग्रह. */
export const COMPOUND = /^(?:समास|द्वन्द्व|बहुव्रीहि|अव्ययीभाव|कर्मधारय|द्विगु|नञ्|(?:\S+-)?तत्पुरुष)$/;

const DEVA_WORD = '[\\u0900-\\u0963\\u0970-\\u097f]+';
// two words or more of Sanskrit at the head of a note, after "compound — " or the
// like, and ending there: "प्रति + दिन" and "राजन् qualifies it" are not a विग्रह
const LEADING = new RegExp(`^(?:[a-z -]+(?: —|:) )?(${DEVA_WORD}(?: ${DEVA_WORD})+)(?=$|[:,;“"]| —| "| \\()`, 'i');

/**
 * How a compound comes apart: the विग्रह, and its English where a note gives one.
 * Notes write it in two ways, "विग्रह: राज्ञः पुरुषः — "the king's man"" and, on the
 * tag that names the kind, "महत् बलम् यस्य: whose strength is great". Null where
 * neither is found, so that nothing is shown sooner than something mangled.
 */
export function vigrahaOf(notes: Note[]): { parts: string; en: string } | null {
  for (const n of notes) for (const t of [n.text ?? '', n.en ?? '']) {
    const m = t.match(/विग्रह[:：]\s*([^—\-;]+)(?:— "([^"]+)")?/);
    if (m && m[1].trim()) return { parts: m[1].trim(), en: (m[2] ?? '').replace(/[.,]$/, '') };
  }
  for (const n of notes) {
    if (!COMPOUND.test(n.term ?? '')) continue;
    const m = (n.en ?? '').match(LEADING);
    if (m) return { parts: m[1], en: (n.en ?? '').slice(m[0].length).match(/^: "?([^"]+)"?$/)?.[1] ?? '' };
  }
  return null;
}

/** The affix chain for a कृदन्त/तद्धित, read off the citation role. Roles are
 *  authored as "<rule> — <prose> → <form>"; the tail after the last → is the
 *  derived form, and the prose often carries the "base + affix" shape. We show
 *  the rule's own arrow tail, which is the one reliable structured part. */
function affixChainOf(notes: Note[]): string | null {
  // Prefer a role that names an affix and ends in an arrow to the form.
  for (const n of notes) {
    const r = n.role ?? '';
    const arrow = r.lastIndexOf('→');
    if (arrow >= 0) {
      const tail = r.slice(arrow + 1).trim();
      // Pull the "X + affix" fragment if the role spells it out (… → base + aff → form)
      const chain = r.match(/([^\s—]+\s*\+\s*[^\s—→]+)\s*→\s*([^\s—]+)\s*$/);
      if (chain) return `${chain[1]} → ${chain[2]}`;
      if (tail && tail.length <= 24) return tail; // at least show the resulting form
    }
  }
  return null;
}

/** The सन्धि split: the "A + B (+ C …)" the join was built from. Authored in the
 *  सन्धि note's `en` or a विग्रह `text` as "X + Y", sometimes with more members.
 *
 *  A join is not always binary — तत्र + ऋषिः + उवाच and तयोः + गुरुः + आच्छादयति
 *  each fuse three words — so capture the WHOLE run of "A + B + C …" up to the
 *  first — / ; / , / . / daṇḍa that ends the split and begins the explanation.
 *  Matching only the first pair dropped every constituent past the second. */
function sandhiSplitOf(notes: Note[]): string | null {
  for (const n of notes) {
    const src = `${n.en ?? ''} ${n.text ?? ''}`;
    const m = src.match(/[^\s—:：]+(?:\s*\+\s*[^\s—;,.।]+)+/);
    if (m) return m[0].replace(/\s*\+\s*/g, ' + ').trim();
  }
  return null;
}

/**
 * Decide the one decomposition strip for a word, or null. Priority follows what
 * the word IS: a derivative shows its affix chain; a compound's विग्रह stands
 * under its meaning (vigrahaOf); a
 * plain joined word its सन्धि split. A सुबन्त/तिङन्त that is none of these gets
 * no strip — its paradigm grid is the exhibit instead.
 */
export function decompose(terms: string[], notes: Note[]): Decomp | null {
  const has = (t: string) => terms.includes(t);
  const isDerived = has('कृदन्त') || has('तद्धित') || has('तृच्') || has('त्व') || has('मतुप्') || has('क्त्वा') || has('घञ्') || has('ल्युट्') || has('क्तिन्') || has('शतृ') || has('क्त');
  const isSandhi = has('सन्धि');

  if (isDerived) {
    const c = affixChainOf(notes);
    if (c) return { kind: 'प्रत्यय', label: 'from', parts: c };
  }
  if (isSandhi) {
    const s = sandhiSplitOf(notes);
    if (s) return { kind: 'सन्धि', label: 'सन्धि', parts: s };
  }
  return null;
}
