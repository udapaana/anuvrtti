/**
 * When has the path shown a word of a text? One rule, used by check-path.ts
 * (is a stage's passage prepared?) and audit-path.ts (how far does the path
 * carry a reader into a whole text?).
 */
// The texts name a verb with its preverb (प्रस्था), the readings name the root
// and note the preverb; and the texts take a compound apart, where a reading
// keeps it whole. So a verb is seen with the same preverb, and a member in any
// compound that begins or ends with it.
const PREVERB: Record<string, string[]> = {
  प्र: ['प्र'], आङ्: ['आ'], सम्: ['सं', 'सम्'], नि: ['नि'], निस्: ['निस्', 'निर्', 'निः'], अप: ['अप'], वि: ['वि', 'व्य'],
  अभि: ['अभि'], अनु: ['अनु', 'अन्व'], प्रति: ['प्रति'], उप: ['उप'], उद्: ['उद्', 'उत्'], अधि: ['अधि'], अव: ['अव'], परि: ['परि']
};
const vowelSign: Record<string, string> = { 'ि': 'इ', 'ी': 'ई' };
// the texts and the readings sometimes file one word under two headwords
const ALIAS: Record<string, string> = { एनद्: 'एतद्', शीघ्र: 'शीघ्रम्', क्षिप्र: 'क्षिप्रम्', मन्द: 'मन्दम्', मधुर: 'मधुरम्', मृत: 'मृ', प्राप्: 'आप्', परीक्ष्: 'ईक्ष्', अवेक्ष्: 'ईक्ष्', उत्था: 'स्था', प्रे: 'इ', परिष्वञ्ज्: 'स्वञ्ज्' };
/** One spelling for a nasal before a stop: the texts have संग्राम, the readings सङ्ग्राम. */
const spelt = new Map<string, string>();
export const spell = (s: string): string => {
  let r = spelt.get(s);
  if (r === undefined) spelt.set(s, (r = s.replace(/(?:ङ्(?=[क-घ])|ञ्(?=[च-झ])|ण्(?=[ट-ढ])|न्(?=[त-ध])|म्(?=[प-भ]))/g, 'ं')));
  return r;
};
const COMPOUND = ['तत्पुरुष', 'कर्मधारय', 'बहुव्रीहि', 'समास'];
const termsOf = new WeakMap<object, string[]>();
export const meets = (word: any, text: string): boolean => {
  const lemma = spell(text), l = spell(word.lemma ?? '');
  const w = l === word.lemma ? word : { ...word, lemma: l };
  if (w.lemma === lemma || w.lemma === spell(ALIAS[text] ?? text)) return true;
  if (!w.lemma) return false;
  if (lemma === 'चित्') return w.lemma === 'किम्' && /[चिञ्श्]चित्$/.test(w.form);
  let terms = termsOf.get(word);
  if (!terms) termsOf.set(word, (terms = (w.notes ?? []).map((n: any) => n.term ?? n.cite) as string[]));
  if (COMPOUND.some((t) => terms!.includes(t)))
    return lemma.length > 1 && (w.lemma.startsWith(lemma) || w.lemma.endsWith(lemma));
  for (const t of terms) for (const p of PREVERB[t] ?? []) {
    if (!lemma.startsWith(p)) continue;
    const rest = lemma.slice(p.length);
    if (rest === w.lemma || rest.replace(/^ष्ठा/, 'स्था') === w.lemma || (vowelSign[rest[0]] ?? '') + rest.slice(1) === w.lemma) return true;
  }
  return false;
};
