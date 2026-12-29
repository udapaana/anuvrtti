#!/usr/bin/env bun
/**
 * run-on.ts — the words an edition printed without a space between them.
 *
 *   bun scripts/run-on.ts <text id>
 *
 * Two words are written as one where the end of the first and the beginning of the second
 * join: तत् + एव, तदेव. A word that ends in a vowel, ं or ः and is followed by a consonant
 * does not join, and should stand apart: कृतं चक्रं, not कृतंचक्रं. Each such word of the text is
 * printed as a line for scripts/put-right.ts, "section | printed | right". Read the list before
 * it is used: a compound whose first member keeps its ending (दिविस्पृक्) and a word whose
 * reading is wrong come out here too. Kept as one: a word said twice (पुनःपुनः), चित् and चन,
 * विशांपते, and what a preposition or a first member like नाना begins.
 */
import { resolveText } from './build-texts';

const id = process.argv[2];
if (!id) { console.error('usage: bun scripts/run-on.ts <text id>'); process.exit(1); }
const VOWEL = /^[अआइईउऊऋॠएऐओऔ]/;
const FIRST = new Set(['नाना', 'दुः', 'निः', 'स्वयम्', 'प्रति', 'अलम्', 'त्रिः', 'द्विः', 'पुरः', 'अन्तः', 'आ', 'अति', 'अनु', 'प्र', 'उप', 'वि', 'अभि', 'परि', 'नि', 'अधि', 'अपि', 'सर्वतः']);
const whole = (x: string, y: string) => x === y || /^(चित्|चन|स्वित्)$/.test(y) || (x === 'विशाम्' && y === 'पते') || /^भू[तय]/.test(y) && !/^(मा|न|हि|च)$/.test(x) || /^च(क्र|का)/.test(y) && /[ाय]म्$/.test(x) || FIRST.has(x) || /[ेि]$/.test(x) && /^स्(पृ|था)/.test(y);

for (const s of resolveText(id).sections) {
  const times = new Map<string, number>();
  for (const w of s.words) {
    const f = w.surface, n = (times.get(f) ?? 0) + 1;
    times.set(f, n);
    const at: number[] = [];
    let from = 0;
    for (let i = 0; i + 1 < w.padas.length; i++) {
      const { form: x, member } = w.padas[i], y = w.padas[i + 1].form;
      if (!x || !y || member || VOWEL.test(y) || (x.endsWith('्') && !x.endsWith('म्'))) continue;
      // a first vowel may have joined the word before: उत्कृत्य in पुनश्चोत्कृत्य
      const bare = x.replace(/(ः|म्)$/, ''), stem = f.indexOf(bare, from) < 0 && VOWEL.test(bare) && bare.length > 2 ? bare.slice(1) : bare, k = f.indexOf(stem, from);
      if (k < 0) continue;
      const end = f.slice(k + stem.length).match(/^[ंःोँ]?/)![0], p = k + stem.length + end.length, rest = f.slice(p);
      if (x.endsWith('म्') && end !== 'ं') continue;
      // what follows must begin as the next word does
      const m = Math.max(1, Math.min(y.length, rest.length, 3) - 1);
      if (!rest || rest.slice(0, m) !== y.slice(0, m)) continue;
      from = p;
      if (!whole(x, y)) at.push(p);
    }
    if (!at.length) continue;
    const parts = [...at, f.length].map((p, i) => f.slice(i ? at[i - 1] : 0, p));
    console.log(`${s.id} | ${f}${s.words.filter((z) => z.surface === f).length > 1 ? ` #${n}` : ''} | ${parts.join(' ')}`);
  }
}
