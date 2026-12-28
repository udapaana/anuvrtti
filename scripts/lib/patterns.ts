/**
 * patterns.ts — the patterns of declension and conjugation a word shows, each
 * under a short name that content/patterns.yaml writes a line for.
 *
 * The build marks the first word of the path (content/path.yaml) that shows a
 * pattern. गुरुणा is the first noun in उ: its name is `उ पुं`. A finite verb has
 * a लकार with a पद, and in the tenses made on the present stem its class too.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { parse } from 'yaml';

const CASES = ['प्रथमा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'सम्बोधन'];
const LAKARAS = ['लट्', 'लङ्', 'लिट्', 'लोट्', 'लृट्', 'विधिलिङ्', 'लुङ्', 'आशीर्लिङ्', 'लुट्', 'लृङ्'];
const ON_PRESENT = ['लट्', 'लङ्', 'लोट्', 'विधिलिङ्'];
const GANAS = ['भ्वादि', 'अदादि', 'जुहोत्यादि', 'दिवादि', 'स्वादि', 'तुदादि', 'रुधादि', 'तनादि', 'क्र्यादि', 'चुरादि'];
const KRT = ['क्तवतु', 'क्त', 'शतृ', 'शानच्', 'क्त्वा', 'ल्यप्', 'तुमुन्', 'तव्य', 'अनीयर्', 'यत्', 'ण्यत्', 'क्यप्'];
const LINGA: Record<string, string> = { पुंलिङ्ग: 'पुं', स्त्रीलिङ्ग: 'स्त्री', नपुंसकलिङ्ग: 'नपुं' };
const VOWEL: Record<string, string> = { 'ा': 'आ', 'ि': 'इ', 'ी': 'ई', 'ु': 'उ', 'ू': 'ऊ', 'ृ': 'ऋ', 'ो': 'ओ', 'ौ': 'औ' };
/** pronouns and words declined by themselves, whatever their ending */
const ALONE = ['अस्मद्', 'युष्मद्', 'त्रि', 'चतुर्', 'श्वन्', 'पथिन्', 'अप्', 'दिव्', 'महत्', 'सखि', 'पति', 'अक्षि', 'पुंस्'];

function stem(lemma: string): string {
  if (!lemma.endsWith('्')) return VOWEL[lemma.slice(-1)] ?? 'अ';
  if (/िन्$/.test(lemma)) return 'इन्';
  if (/[मव]त्$/.test(lemma) || /यत्$/.test(lemma)) return 'मत्';
  if (/[^ािीुूृेैोौ्]न्$/.test(lemma)) return 'अन्';
  if (/[^ािीुूृेैोौ्]स्$/.test(lemma)) return 'अस्';
  return lemma.slice(-2);
}

export function patternsOf(word: any): string[] {
  const t = new Set<string>([...(word.notes ?? []).map((n: any) => n.term).filter(Boolean), ...(Object.values(word.derived ?? {}) as string[])]);
  const lemma = String(word.lemma ?? '');
  const has = (xs: string[]) => xs.find((x) => t.has(x));
  if (!lemma) return [];
  const krt = has(KRT);
  if (krt) return [['यत्', 'ण्यत्', 'क्यप्'].includes(krt) ? 'य (कृत्य)' : krt];
  const lakara = has(LAKARAS);
  if (lakara && !t.has('कृदन्त')) {
    const out = [`${lakara} ${t.has('आत्मनेपद') ? 'आत्मनेपद' : 'परस्मैपद'}`];
    const gana = has(GANAS);
    if (t.has('कर्मणि') || t.has('भावे')) out.push('कर्मणि');
    else if (t.has('सन्')) out.push('सन्');
    else if (t.has('णिच्') && gana !== 'चुरादि') out.push('णिच्');
    else if (gana && ON_PRESENT.includes(lakara)) out.push(gana);
    return out;
  }
  if (!has(CASES) || t.has('कृदन्त')) return [];
  const linga = LINGA[has(Object.keys(LINGA)) ?? ''];
  if (['अस्मद्', 'युष्मद्'].includes(lemma)) return [lemma];
  if (t.has('सर्वनाम')) return [lemma];
  if (/^(पञ्चन्|षष्|सप्तन्|अष्टन्|नवन्|.*दशन्)$/.test(lemma)) return ['पञ्चन्'];
  if (!linga) return [];
  if (lemma === 'सत्') return ['शतृ']; // from अस्, and declined as its शतृ
  if (lemma === 'सुमहत्') return [`महत् ${linga}`];
  if (lemma === 'बृहत्' && linga === 'स्त्री') return ['मत् स्त्री'];
  if (ALONE.includes(lemma)) return [`${lemma} ${linga}`];
  return [`${stem(lemma)} ${linga}`];
}

export type PatternLine = { says: string; like?: string; chapter?: string };
export const loadPatterns = (): Record<string, PatternLine> =>
  parse(fs.readFileSync(path.join(process.cwd(), 'content/patterns.yaml'), 'utf-8'));

const titleOf = (slug: string) => {
  const m = fs.readFileSync(path.join(process.cwd(), `content/grammar/${slug}.md`), 'utf-8').match(/^title: *(.+)$/m);
  if (!m) throw new Error(`content/grammar/${slug}.md has no title`);
  return m[1].trim().replace(/^"(.*)"$/, '$1');
};

/**
 * Marks, along the path in its order, each word met for the first time
 * (`first`) and each word that is the first to show a pattern (`fresh`, the
 * lines its sheet opens with). Returns what is wrong with patterns.yaml.
 */
export function markFirsts(onPath: any[]): string[] {
  const lines = loadPatterns();
  const bad: string[] = [];
  const words = new Set<string>();
  const met = new Set<string>();
  const before = new Map<string, any>();
  for (const r of onPath) {
    before.set(r.id, r);
    for (const w of r.words ?? []) {
      if (w.lemma && !words.has(w.lemma)) { words.add(w.lemma); w.first = true; }
      const fresh = patternsOf(w).filter((k) => !met.has(k));
      for (const k of fresh) {
        met.add(k);
        const l = lines[k];
        if (!l) { bad.push(`${r.id}: ${w.form} is the first ${k} on the path, and content/patterns.yaml has no line for it`); continue; }
        const [id, form] = (l.like ?? '').split(' ');
        if (id && !before.get(id)?.words?.some((x: any) => x.form === form)) bad.push(`${k}: ${form} is not in ${id}, or ${id} comes after ${r.id}`);
        (w.fresh ??= []).push({ says: l.says.trim(), ...(id && { like: { id, form } }), ...(l.chapter && { chapter: { slug: l.chapter, title: titleOf(l.chapter) } }) });
      }
    }
  }
  for (const k of Object.keys(lines)) if (!met.has(k)) bad.push(`${k}: no word of the path shows it`);
  return bad;
}
