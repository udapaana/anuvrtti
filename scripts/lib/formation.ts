/** formation.ts — reads content/formation.yaml: how the irregular verbs are formed. */
import * as fs from 'fs';
import { parse } from 'yaml';

export const LAKARAS = ['लट्', 'लङ्', 'लिट्', 'लुट्', 'लृट्', 'लृङ्', 'लोट्', 'विधिलिङ्', 'आशीर्लिङ्', 'लुङ्'];

type Rule = { cite: string; does: string };
export type Account = { root: string; forms: string[]; as?: string; context?: Rule[]; rules: Rule[]; then?: Record<string, Rule[]> };

export function loadFormation(): Account[] {
  return parse(fs.readFileSync('content/formation.yaml', 'utf8')) as Account[];
}

/** root|form → what the reader shows: the sūtra, its text, and what it does here. */
export function formationIndex(): Map<string, { cite: string; role: string }[]> {
  const text = new Map<string, string>(
    JSON.parse(fs.readFileSync('static/data/sutras.json', 'utf8')).sutras.map((s: any) => [s.id, s.text])
  );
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
