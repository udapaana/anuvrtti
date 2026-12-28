#!/usr/bin/env bun
/**
 * check-cut.ts — misprints a text's readers saw but did not report: words whose padas, joined
 * again, do not give the word as we show it.
 *
 *   bun scripts/check-cut.ts <text id> [<section prefix>] [--all]
 *
 * The word and its padas come from the built text (static/data/texts/<id>/). Both are reduced to
 * what sandhi leaves alone (no visarga, no avagraha, one nasal before a consonant) and compared;
 * each word that differs is printed with its padas, the padas joined, and the number of letters
 * between the two. One letter is sometimes a sandhi this does not know; read the verse before
 * correcting anything. The differences known to be sandhi or spelling are left out unless --all is
 * given: a final sound, a nasal, a doubled letter, and vowels that the joiner leaves apart.
 */
import * as fs from 'fs';
import * as path from 'path';
import { ROOT } from './lib/texts';
import { samhitaOf } from './lib/sandhi';
import { tr } from './analyze-text';

const all = process.argv.includes('--all');
const [id, prefix = ''] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (!id) { console.error('usage: bun scripts/check-cut.ts <text id> [<section prefix>] [--all]'); process.exit(1); }

const plain = (s: string) => s
  .replace(/[ँं]ल्ल/g, 'ल्ल').replace(/ः(?=[कपतस])/g, 'ष्').replace(/स्(?=[कप])/g, 'ष्').replace(/द्ह/g, 'द्ध').replace(/महद(?=[ुो])/g, 'महा').replace(/([ा])उ/g, 'ो').replace(/[ऽःँ\s-]/g, '').replace(/[ङञणनम]्(?=[क-भशषसहयरलव])/g, 'ं').replace(/म्$|न्$|ं$/, '')
  .replace(/ंं/g, 'ं').replace(/([क-ह])्\1/g, '$1').replace(/च्छ/g, 'छ').replace(/[सशषर]्$/, '').replace(/ञ्श|ंश|ञ्छ/g, 'ंछ');
/** The word's last sound depends on the next word, so the ending is compared only by its consonants. */
const ends = (s: string) => { const a = plain(s); return [a, a.replace(/[ा-ौंृ]+$|्$/, ''), a.replace(/.्$/, ''), a.replace(/[ा-ौंृ]*[रसशषयवन]्?$/, '')]; };
const least = (a: string, b: string) => { let k = 99; for (const x of ends(a)) for (const y of ends(b)) k = Math.min(k, apart(x, y)); return k; };
/** A member of a compound is given by its stem: महत् is महा there, and a stem in न् drops it (8.2.7). */
const member = (f: string, last: boolean) => last ? f : f === 'महत्' ? 'महा' : f.replace(/न्$/, '').replace(/[दध]्$/, 'त्').replace(/ज्$/, 'क्');
function apart(a: string, b: string): number {
  let m = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const q = m; m = [i];
    for (let j = 1; j <= b.length; j++) m.push(Math.min(q[j] + 1, m[j - 1] + 1, q[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
  }
  return m[b.length];
}

const latin = (s: string) => tr(s, 'devanagari', 'iast').normalize('NFC').replace(/[\s'’:\-]/g, '').replace(/ṁ/g, 'ṃ').replace(/r̥/g, 'ṛ');
/** the word with every sound that sandhi or the scribe may change made alike */
const consonants = (s: string) => latin(s).replace(/śrṛ/g, 'śṛ').replace(/kṣudhp/, 'kṣutp')
  .replace(/([tdcjnṃñṅm])(?=[cjśkgpbtdnmṭḍlsṣ])/g, 'T').replace(/T+/g, 'T').replace(/dh(?=ṛ)/g, 'gh').replace(/ch/g, 'ś').replace(/ddh/g, 'Th')
  .replace(/ḥ/g, '').replace(/[mṃ]$/, '').replace(/[sṣ]/g, 's');
const bare = (s: string) => consonants(s).replace(/[aāiīuūeoṛṝyvr]/g, '');
const HIATUS = /.[अआइईउऊऋएऐओऔ]/;
/** true where the two differ only as sandhi or spelling may make them differ */
const allowed = (a: string, b: string) => consonants(a) === consonants(b) || (bare(a) === bare(b) && HIATUS.test(b) && !HIATUS.test(a));

const dir = path.join(ROOT, 'static/data/texts', id);
const seen = new Map<string, string>();
let n = 0;
for (const f of fs.readdirSync(dir).filter((x) => x.startsWith(prefix) && x.endsWith('.json') && /\d\.json$/.test(x)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) {
  for (const s of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')).sections ?? []) for (const w of s.words) {
    const padas = w.padas as any[];
    if (!padas.length) continue;
    const forms = padas.map((p, i) => p.terms?.length ? p.form : member(p.form, i === padas.length - 1));
    const key = `${w.surface} ${forms.join(' ')}`;
    let whole = seen.get(key);
    if (whole === undefined) {
      try {
        whole = samhitaOf(forms.join(' '), (_, i) => ({ lemma: padas[i]?.lemma, vocative: /सम्बोधन/.test((padas[i]?.terms ?? []).join(' ')) })).map((x) => x.text).join(' ');
      } catch { whole = forms.join(' '); }
      seen.set(key, whole);
    }
    const k = least(w.surface, whole);
    if (!k || (!all && allowed(w.surface, whole))) continue;
    n++;
    console.log(`${s.id}\t${k}\t${w.surface}\t${whole}\t${forms.join(' + ')}`);
  }
}
console.error(`${n} words differ`);
