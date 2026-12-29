#!/usr/bin/env bun
/**
 * mend-typing.ts — the misprints of a source that a rule can mend.
 *
 *   bun scripts/mend-typing.ts <id>            list them
 *   bun scripts/mend-typing.ts <id> --write    add them to content/texts/<id>/corrections.yaml
 *
 * The typing of the Mahābhārata goes wrong in a few regular ways, most of all in
 * the Vanaparvan: a vowel typed whole after ण (रणए for रणे), a doubled virāma
 * (राजेनद््र for राजेन्द्र), ङ्ग for ड्ग in खड्ग, and a final य or च lost (भीमस् for भीमस्य, लोकाश् for
 * लोकाश्च; the edition prints a true final स् or श् joined to the next word).
 * Mended before the draft is made, they are not left for the readers to write out.
 * Run it before the draft, never after: the draft goes by the words as mended.
 *
 * Only a part no reader has been given is touched (read.yaml, laid.txt), and a
 * word already corrected is left alone.
 */
import * as fs from 'fs';
import * as path from 'path';
import { stringify } from 'yaml';
import { draftParts, partsOf, readCorrections, readText, wordKeys, wordsOf, TEXTS_DIR } from './lib/texts';

const SIGN: Record<string, string> = { अ: '्', आ: 'ा', इ: 'ि', ई: 'ी', उ: 'ु', ऊ: 'ू', ए: 'े', ऐ: 'ै', ओ: 'ो', औ: 'ौ' };
const HALANT: [RegExp, string][] = [
  [/नद््र/g, 'न्द्र'], [/न््र/g, 'न्द्र'], [/स््र/g, 'स्त्र'], [/सत््व/g, 'सत्त्व'], [/स््व/g, 'स्त्व'], [/कत््व/g, 'क्त्व'], [/््/g, '्'],
  [/(?<![छभ])([इिेत])नद्र/g, '$1न्द्र'], [/स्कनद/g, 'स्कन्द'], [/ऱ्/g, 'र्'], [/ब्र्ह/g, 'ब्रह्'], [/खङ्ग/g, 'खड्ग'],
];
/** A final य or च lost from the type. */
const LOST: [RegExp, string][] = [
  [/([क-हऽा-ौ])स्$/, '$1स्य'], [/ां[शस]च्$/, 'ांश्च'], [/शच्$/, 'श्च'], [/श्$/, 'श्च'], [/पञ्$/, 'पञ्च'],
  [/गृह्$/, 'गृह्य'], [/भाष्$/, 'भाष्य'], [/समीक्ष्$/, 'समीक्ष्य'], [/श्रित्$/, 'श्रित्य'], [/समासाद्$/, 'समासाद्य'],
];

export function mended(word: string): string {
  let w = word.replace(/ण([अआइईउऊएऐओऔ])/g, (_, v) => 'ण' + SIGN[v]);
  for (const [re, to] of HALANT) w = w.replace(re, to);
  for (const [re, to] of LOST) w = w.replace(re, to);
  return w;
}

if (import.meta.main) {
  const [id] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  if (!id) { console.error('usage: bun scripts/mend-typing.ts <id> [--write]'); process.exit(1); }
  const dir = path.join(TEXTS_DIR, id), laidFile = path.join(dir, 'laid.txt');
  const laid = new Set(fs.existsSync(laidFile) ? fs.readFileSync(laidFile, 'utf-8').trim().split(/\s+/) : []);
  const draft = draftParts(id), corr = readCorrections(id);
  let n = 0;
  for (const p of partsOf(readText(id))) {
    if (!draft.has(p.id) || laid.has(p.id)) continue;
    for (const s of p.sections) {
      if (corr[s.id]) continue; // its keys are the printed words; leave a section someone has mended
      const keys = wordKeys(s);
      wordsOf(s).forEach(({ surface }, i) => {
        const to = mended(surface);
        if (to === surface) return;
        n++;
        console.log(`${s.id} ${surface} → ${to}`);
        (corr[s.id] ??= {})[keys[i]] = { to, note: 'a misprint of the edition' };
      });
    }
  }
  console.log(`${n} misprints`);
  if (process.argv.includes('--write') && n) fs.writeFileSync(path.join(dir, 'corrections.yaml'), stringify(corr, { lineWidth: 0 }));
}
