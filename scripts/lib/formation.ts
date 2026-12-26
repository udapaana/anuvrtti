/** formation.ts — reads content/formation.yaml: how the irregular verbs are formed. */
import * as fs from 'fs';
import { parse } from 'yaml';
import { parseVidvatSutra } from '../../src/lib/data/parser-vidvat';

export const LAKARAS = ['लट्', 'लङ्', 'लिट्', 'लुट्', 'लृट्', 'लृङ्', 'लोट्', 'विधिलिङ्', 'आशीर्लिङ्', 'लुङ्'];

const SUTRAS = 'src/lib/data/sutras';

type Rule = { cite: string; does: string };
export type Account = { root: string; forms: string[]; as?: string; context?: Rule[]; rules: Rule[]; then?: Record<string, Rule[]> };

export function loadFormation(): Account[] {
  return parse(fs.readFileSync('content/formation.yaml', 'utf8')) as Account[];
}

/** root|form → what the reader shows: the sūtra, its text, and what it does here. */
export function formationIndex(): Map<string, { cite: string; role: string }[]> {
  // the authored files, not static/data/sutras.json: that is generated, and a
  // fresh checkout builds the readings before it exists
  const text = new Map<string, string>();
  for (const file of fs.readdirSync(SUTRAS).filter((f) => f.endsWith('.yaml')))
    for (const r of parse(fs.readFileSync(`${SUTRAS}/${file}`, 'utf8'))?.sutras ?? []) {
      const { id, text: words } = parseVidvatSutra(r);
      text.set(id, words);
    }
  const out = new Map<string, { cite: string; role: string }[]>();
  for (const a of loadFormation()) {
    for (const f of Object.keys(a.then ?? {}))
      if (!a.forms.includes(f)) throw new Error(`formation.yaml: "then" of ${a.forms[0]} names ${f}, which is not among its forms`);
    for (const f of a.forms) {
      const rules = [...(a.context ?? []), ...a.rules, ...(a.then?.[f] ?? [])].map((r) => {
        if (!text.has(r.cite)) throw new Error(`formation.yaml: ${f} cites ${r.cite}, which is no sūtra`);
        return { cite: r.cite, role: `${text.get(r.cite)} — ${r.does}` };
      });
      const k = `${a.root}|${f}`;
      if (out.has(k)) throw new Error(`formation.yaml: two accounts of ${f} (${a.root})`);
      out.set(k, rules);
    }
  }
  return out;
}
