#!/usr/bin/env bun
/**
 * Words whose analysis no longer agrees with their letters.
 *
 *   bun scripts/check-stale.ts <text id>…
 *
 * A misprint is mended in corrections.yaml after the word has been read, and the
 * analysis may keep the misprint: शक्नोमि analysed as शक्नोति, a dropped letter
 * still listed as a word. Five things are reported:
 *   lost    a consonant of the word that none of its parts has
 *   extra   a consonant of a part that the word does not have
 *   stale   a part that fits the printed word and not the corrected one
 *   nearer  parts that, run together, are nearer the printed word than the corrected one
 *   letter  a word that begins with a vowel sign
 * `lost` and `extra` have false alarms, where sandhi changes more than they know.
 */
import { resolveText } from './build-texts';
import { tr } from './analyze-text';
import * as fs from 'fs';
import { parse } from 'yaml';

// a dotted letter of the edition (दृढ़ा) has no roman
const iast = (s: string) => tr(s.normalize('NFD').replace(/\u093c/g, ''), 'devanagari', 'iast').replace(/ṁ/g, 'ṃ').replace(/’/g, "'");
const bone = (s: string) => iast(s).toLowerCase().replace(/[kgṅ]h?/g, 'k').replace(/[cj]h?/g, 't').replace(/[ṭḍtd]h?/g, 't').replace(/[pb]h?/g, 'p').replace(/[aāiīuūṛeouyvrlḥsśṣmṃnñṇ':\u0310\u0901]/g, '').replace(/(.)\1+/g, '$1');
function within(a: string, b: string): boolean {
  let i = 0;
  for (const c of a) { i = b.indexOf(c, i) + 1; if (!i) return false; }
  return true;
}
/** the fewest letters to change to turn `p` into `t` */
function apart(p: string, t: string): number {
  let m = Array.from({ length: t.length + 1 }, (_, i) => i);
  for (let i = 1; i <= p.length; i++) {
    const q = m; m = [i];
    for (let j = 1; j <= t.length; j++) m.push(Math.min(q[j] + 1, m[j - 1] + 1, q[j - 1] + (p[i - 1] === t[j - 1] ? 0 : 1)));
  }
  return m[t.length];
}
const nasal = (z: string) => z.replace(/[ङञणनम]्(?=[क-ह])|म्$/g, 'ं');
const end = (w: string) => (/(ः|ो|[शषस]्)$/.test(w) ? 'ः' : /(ं|म्)$/.test(w) ? 'ं' : '');

for (const id of process.argv.slice(2)) {
  const file = `content/texts/${id}/corrections.yaml`;
  const mended: Record<string, Record<string, { to: string }>> = fs.existsSync(file) ? parse(fs.readFileSync(file, 'utf-8')) ?? {} : {};
  let n = 0;
  for (const s of resolveText(id, undefined, true).sections) {
    const fixes = Object.entries(mended[s.id] ?? {});
    for (const [i, w] of s.words.entries()) {
      const forms = w.padas.map((p: any) => p.form.replace(/-$/, '')), why: string[] = [];
      if (/^[\u0900-\u0903\u093e-\u094d]/.test(w.surface)) why.push('letter');
      if (!w.surface.includes('ॐ')) {
        // the छ् of भगवाञ्छापम् is the श् of शापम्, the त् of कुर्वन्त्सह is put in, the ध् of तद्धि is the ह् of हि
        const plain = bone(w.surface.replace(/ञ्छ/g, 'ञ्श').replace(/न्त्स/g, 'न्स')), all = forms.map((f: string) => f.replace(/[क-ह]्$/, '')).join('');
        if (!within(plain, bone(forms.join('')))) why.push('lost');
        if (![all, all.replace(/ह/g, 'ध'), all.replace(/ह/g, 'घ')].some((a) => within(bone(a), bone(w.surface)))) why.push('extra');
      }
      for (const [printed, c] of fixes) {
        if (!String(c.to).split(/\s+/).includes(w.surface)) continue;
        const P = nasal(printed.replace(/#\d+$/, '')), W = nasal(w.surface);
        const bad = forms.some((f: string) => {
          const g = nasal(f.replace(/(ः|म्|न्|त्|क्|ं)$/, '')), z = [g, g.slice(1), g.slice(0, -1), g.slice(1, -1)].filter(Boolean);
          return z.some((q) => P.includes(q)) && !z.some((q) => W.includes(q));
        });
        if (!/\s/.test(String(c.to)) && c.to) {
          const f = iast(forms.join('')), near = (z: string) => apart(f, iast(z).replace(/'/g, ''));
          if (near(printed.replace(/#\d+$/, '')) < near(w.surface)) why.push('nearer');
        }
        const last = forms.at(-1) ?? '', e = end(w.surface);
        if (bad || (e && last.endsWith('ः') !== (e === 'ः') && !/([सर]्|ो)$/.test(last))) why.push('stale');
      }
      if (why.length) { n++; console.log(`${s.id} ${i + 1} ${iast(w.surface)} = ${w.padas.map((p: any) => `${iast(p.form)}|${iast(p.lemma)}|${p.member ? '-' : p.a}|${p.gloss ?? ''}`).join(' + ')}   ← ${[...new Set(why)].join(', ')}`); }
    }
  }
  console.log(`== ${id}: ${n}`);
}
