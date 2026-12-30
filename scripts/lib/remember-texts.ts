/**
 * remember-texts.ts — vidyut's answers, kept from one run to the next.
 *
 * build-quiz asks vidyut for some hundred thousand forms and reads only the
 * finished word of each, but every answer comes with its whole derivation, and
 * handing that over took two thirds of the script's eleven minutes. So the
 * words are kept: the arguments, as JSON, → the texts, or null where vidyut
 * refused.
 *
 * The file is named by the sha256 of the engine itself, so a new engine finds
 * nothing remembered. It lives in node_modules/.cache, is never committed, and
 * may be deleted at any time: a run without it gives the same output, slowly.
 *
 * Only for a caller that reads `.text` and nothing else.
 */
import * as fs from 'fs';
import * as path from 'path';
import { createHash } from 'crypto';
import { gzipSync, gunzipSync } from 'zlib';

const DIR = path.join(process.cwd(), 'node_modules/.cache/vidyut-texts');
const METHODS = ['deriveSubantas', 'deriveTinantas', 'deriveKrdantas'] as const;

export function rememberTexts<T extends Record<(typeof METHODS)[number], (a: any) => any[]>>(v: T, engine: ArrayBuffer): { v: T; save: () => void } {
  const file = path.join(DIR, createHash('sha256').update(new Uint8Array(engine)).digest('hex') + '.json.gz');
  let known = new Map<string, string[] | null>();
  try { known = new Map(Object.entries(JSON.parse(gunzipSync(fs.readFileSync(file)).toString('utf-8')))); } catch { /* the first run */ }
  let added = 0;
  for (const m of METHODS) {
    const ask = v[m].bind(v);
    (v as any)[m] = (args: any) => {
      const key = m + JSON.stringify(args);
      let texts = known.get(key);
      if (texts === undefined) {
        try { texts = ask(args).map((p: any) => p.text as string); } catch { texts = null; }
        known.set(key, texts);
        added++;
      }
      if (texts === null) throw new Error('vidyut does not derive ' + key);
      return texts.map((text) => ({ text }));
    };
  }
  return {
    v,
    save() {
      if (!added) return;
      fs.mkdirSync(DIR, { recursive: true });
      // an older engine's answers are of no more use
      for (const f of fs.readdirSync(DIR)) if (!file.endsWith(f)) fs.rmSync(path.join(DIR, f));
      // written beside and moved, so that a run cut short leaves no half file
      fs.writeFileSync(file + '.' + process.pid, gzipSync(JSON.stringify(Object.fromEntries(known)), { level: 1 }));
      fs.renameSync(file + '.' + process.pid, file);
    }
  };
}
