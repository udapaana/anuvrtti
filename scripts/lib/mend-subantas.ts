/**
 * mend-subantas.ts — two classes of noun vidyut declines wrongly from a bare
 * stem, put right where the scripts call it.
 *
 *   -इस्, -उस्   the स् is an affix's, so it is ष् before a vowel (8.3.59
 *                आदेशप्रत्यययोः): आयुषा, चक्षुषोः, ज्योतिषि. Given only the
 *                stem, vidyut cannot know that, and has आयुसा.
 *   आशिस्        आङ् + शासुँ + क्विप्, whose इ is long before a consonant and at
 *                the end (8.2.76): आशीः, आशीर्भिः.
 *   -राज्        ज् becomes ष् at the end of a pada (8.2.36
 *                व्रश्चभ्रस्जसृजमृजयजराजभ्राजच्छशां षः), and then ड् or ट्:
 *                सम्राट्, सम्राड्भिः. Vidyut has सम्राक्.
 *
 * Each is in content/vidyut-issues.yaml (bare-root-nouns). That check calls the
 * engine itself, without this file, and says when it can go.
 */
type Args = { pratipadika: any; linga: string; vibhakti: string; vacana: string };

const ASIS = { krdanta: { dhatu: { aupadeshika: 'SAsu~\\', gana: 'Adadi', sanadi: [], prefixes: ['AN'] }, krt: 'kvip' } };

export function mendForm(stem: string, f: string): string {
  if (/[iuo]s$/.test(stem) && f.startsWith(stem) && /^[aAiIuUfFxeEoO]/.test(f.slice(stem.length)))
    return stem.slice(0, -1) + 'z' + f.slice(stem.length);
  if (/rAj$/.test(stem) && f.startsWith(stem.slice(0, -1))) {
    const end = f.slice(stem.length - 1).replace(/^kzu$/, 'wsu').replace(/^k$/, 'w').replace(/^g(?=B|$)/, 'q');
    return stem.slice(0, -1) + end;
  }
  return f;
}

/** The same engine, with those forms put right. */
export function mendSubantas<T extends { deriveSubantas(a: any): any[] }>(v: T): T {
  const raw = v.deriveSubantas.bind(v);
  v.deriveSubantas = (a: Args) => {
    const stem: string | undefined = a.pratipadika?.basic;
    if (stem === 'ASis' || stem === 'ASiz') return raw({ ...a, pratipadika: ASIS });
    const out = raw(a);
    if (!stem || !/([iuo]s|rAj)$/.test(stem)) return out;
    return out.map((p: any) => ({ ...p, text: mendForm(stem, p.text) }));
  };
  return v;
}
