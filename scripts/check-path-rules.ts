#!/usr/bin/env bun
/**
 * check-path-rules.ts — the sūtra paths must quote the sūtras that exist.
 *
 * A step is headed `## 6.4.65 - ईद्यति`. Several steps once carried the text of
 * another rule, or of no rule at all, under a true number, and nothing said so.
 * This compares each heading that quotes a sūtra with static/data/sutras.json,
 * and checks that every number a path cites is a sūtra.
 *
 * A heading with any roman letter in it is a title, not a quotation, and is
 * left alone. A quotation cut short has "..." where it is cut.
 *
 * It cannot tell whether a true rule is used for a job it does not do. Only a
 * reader who knows the grammar can.
 */
import * as fs from 'fs';
import * as path from 'path';

const DIR = path.join(process.cwd(), 'static/content/paths/vyakarana');
const sutras = new Map<string, string>(
  JSON.parse(fs.readFileSync(path.join(process.cwd(), 'static/data/sutras.json'), 'utf-8')).sutras.map((s: any) => [s.id, s.text])
);
// spacing, avagraha and the choice of nasal or anusvāra are editors' matters
const norm = (s: string) => s.replace(/[\s\u200c\u200dऽ,।.-]/g, '').replace(/[ङञणनम]्(?=[क-म])/g, 'ं');

const errors: string[] = [];
let quoted = 0;
for (const d of fs.readdirSync(DIR).sort()) {
  fs.readFileSync(path.join(DIR, d, 'path.md'), 'utf-8').split('\n').forEach((line, i) => {
    const at = `${d}:${i + 1}`;
    for (const [, id] of line.matchAll(/@(?:ref|sutra)\[(\d\.\d\.\d+)\]/g))
      if (!sutras.has(id)) errors.push(`${at}  cites ${id}, which is not a sūtra`);
    const h = line.match(/^## (?:@ref\[)?(\d\.\d\.\d+)\]? - (.*)$/);
    if (!h) return;
    const [, id, raw] = h;
    const text = sutras.get(id);
    if (text === undefined) { errors.push(`${at}  heading ${id} is not a sūtra`); return; }
    const title = raw.replace(/@\w+\[([^\]]*)\]/g, '$1').split(' — ')[0].trim();
    if (/[a-zāīūṛṃḥṅñṭḍṇśṣ]/i.test(title)) return;
    quoted++;
    const bare = (x: string) => x.replace(/[\s.…]/g, '');
    const right = /(?:\.\.\.|…)$/.test(title) ? bare(text).startsWith(bare(title))
      : /^(?:\.\.\.|…)/.test(title) ? bare(text).endsWith(bare(title))
      : norm(title) === norm(text);
    if (!right)
      errors.push(`${at}  ${id} is quoted as "${title}"; it is "${text}"`);
  });
}
for (const e of errors) console.log(`  ✗ ${e}`);
console.log(`sūtra paths: ${quoted} headings quote a sūtra, ${errors.length} wrong`);
if (errors.length) process.exit(1);
