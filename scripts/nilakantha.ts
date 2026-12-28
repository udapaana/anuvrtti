#!/usr/bin/env bun
/**
 * nilakantha.ts — Nīlakaṇṭha's notes on a chapter, as far as the scan gives them.
 *
 *   bun scripts/nilakantha.ts mahabharata-01-adi            how many chapters are found, and which are not
 *   bun scripts/nilakantha.ts mahabharata-01-adi 1.3 …      the notes on these chapters
 *
 *   bun scripts/nilakantha.ts ramayana 3.41 --with govindaraja
 *
 * The Rāmāyaṇa is read the same way with Rāma's Tilaka (Nirṇaya Sāgara, Bombay, 1888), and with
 * Govindarāja's Bhūṣaṇa (Krishnacharya, 1911–13), which quotes others under his own notes.
 *
 * The edition (Chitrashala, Poona, 1929) prints the northern text with the notes under it, and
 * its chapters are not numbered as ours are. So a chapter is found by its verses: each line of
 * the OCR is matched to a line of ours by the runs of four letters they share, and the chapter
 * is where its lines stand thickest. What is left there, once the verses are taken out, is
 * the notes, with some verses the match missed or ours has not.
 */
import * as fs from 'fs';
import * as path from 'path';
import { ROOT, readText, partsOf, wordsOf } from './lib/texts';

/** the scan each work is read with: Nīlakaṇṭha for the Mahābhārata, Rāma's Tilaka for the Rāmāyaṇa */
const OCR = (id: string, by?: string) => path.join(ROOT, 'data/sources/ocr', by === 'govindaraja' ? 'ramayana-govindaraja-1913.txt' : id.startsWith('ramayana') ? 'ramayana-tilaka-1888.txt' : 'mahabharata-nilakantha-1929.txt');
const letters = (s: string) => s.replace(/[^\u0904-\u0939\u093e-\u094c]/g, '');
const runs = (t: string) => { const out = new Set<string>(); for (let i = 0; i + 4 <= t.length; i++) out.add(t.slice(i, i + 4)); return out; };

export function notes(id: string, by?: string): { of: (part: string) => string[] | null; parts: string[] } {
  const L = fs.readFileSync(OCR(id, by), 'utf-8').split('\n'), parts = partsOf(readText(id));
  const verse: number[] = [], total: number[] = [], index = new Map<string, number[]>();
  parts.forEach((p, pi) => {
    total[pi] = 0;
    for (const s of p.sections) {
      const lines: string[] = [];
      for (const w of wordsOf(s)) lines[w.line] = (lines[w.line] ?? '') + w.surface;
      for (const l of lines) {
        const t = letters(l ?? '');
        if (t.length < 14) continue;
        for (const r of runs(t)) { const a = index.get(r); if (a) a.push(verse.length); else index.set(r, [verse.length]); }
        verse.push(pi); total[pi]++;
      }
    }
  });
  const hits: number[][] = parts.map(() => []), taken = new Set<number>();
  // the Rāmāyaṇa's scan has a whole verse on a line, and ours are half verses
  const whole = id.startsWith('ramayana');
  L.forEach((l, j) => {
    for (const half of whole ? l.split(/[।॥|]+/) : [l]) {
      const t = letters(half);
      if (t.length < 14) continue;
      const rs = runs(t), n = new Map<number, number>();
      for (const r of rs) { const a = index.get(r); if (a && a.length < 40) for (const v of a) n.set(v, (n.get(v) ?? 0) + 1); }
      let best = -1, m = 0;
      for (const [v, c] of n) if (c > m) { best = v; m = c; }
      if (m >= Math.max(4, 0.3 * rs.size)) { hits[verse[best]].push(j); taken.add(j); }
    }
  });
  const span = hits.map((js, pi) => {
    let k = 0, best = [0, 0, 0];
    const width = Math.max(300, total[pi] * 9);
    js.forEach((j, i) => { while (j - js[k] > width) k++; if (i - k + 1 > best[0]) best = [i - k + 1, js[k], j]; });
    return best[0] >= 4 && best[0] >= 0.12 * total[pi] ? best : null;
  });
  return {
    parts: parts.map((p) => p.id),
    of: (part) => {
      const s = span[parts.findIndex((p) => p.id === part)];
      return s && L.slice(Math.max(0, s[1] - 5), s[2] + 45).filter((l, i) => letters(l).length > 4 && !taken.has(i + Math.max(0, s[1] - 5))).map((l) => l.trim());
    },
  };
}

if (import.meta.main) {
  const args = process.argv.slice(2), at = args.indexOf('--with'), by = at < 0 ? undefined : args.splice(at, 2)[1];
  const [id, ...want] = args, n = notes(id, by);
  if (want.length) for (const p of want) console.log(`\n# ${p}\n${(n.of(p) ?? ['(not found in the scan)']).join('\n')}`);
  else { const none = n.parts.filter((p) => !n.of(p)); console.log(`${id}: notes for ${n.parts.length - none.length} of ${n.parts.length} chapters; none for ${none.join(' ') || '—'}; ${n.parts.reduce((a, p) => a + (n.of(p)?.join('').length ?? 0), 0)} letters`); }
}
