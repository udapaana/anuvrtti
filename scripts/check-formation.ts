#!/usr/bin/env bun
/**
 * check-formation.ts — each account in content/formation.yaml, tested against
 * vidyut's own derivation of the form.
 *
 * Every rule an account gives must stand in ONE derivation of the form, with
 * the root, the लकार, the person and the number the corpus gives the word.
 * Rules under `context` (3.3.175 माङि लुङ्) are about the sentence, so vidyut
 * does not state them; they are read against the Kāśikā by the writer.
 */
import * as fs from 'fs';
import { loadDeriver } from './lib/derive-tin';
import { loadFormation, LAKARAS } from './lib/formation';

const accounts = loadFormation();
const derive = await loadDeriver();
const readings: any[] = JSON.parse(fs.readFileSync('static/data/readings.json', 'utf8')).sequence;

// root|form → the लकार, person and number of its occurrences
const seen = new Map<string, Set<string>>();
for (const r of readings) for (const w of r.words) {
  const t: string[] = [...(w.notes ?? []).map((n: any) => n.term).filter(Boolean), ...(Object.values(w.derived ?? {}) as string[])];
  const lak = t.find((x) => LAKARAS.includes(x));
  if (!lak) continue;
  const k = `${w.lemma}|${w.form}`;
  (seen.get(k) ?? seen.set(k, new Set()).get(k)!).add([lak, t.find((x) => x.endsWith('पुरुष')), t.find((x) => x.endsWith('वचन'))].join('|'));
}

const faults: string[] = [];
let forms = 0;
for (const a of accounts) for (const form of a.forms) {
  forms++;
  const uses = seen.get(`${a.root}|${form}`);
  if (!uses) { faults.push(`${form} (${a.root}): no reading has it as a finite verb`); continue; }
  for (const use of uses) {
    const [lak, purusha, vacana] = use.split('|');
    const all = derive(a.root, a.as ?? form, lak).filter((d) => (!purusha || d.purusha === purusha) && (!vacana || d.vacana === vacana));
    if (!all.length) { faults.push(`${form} (${use}): vidyut does not derive it`); continue; }
    const missing = all.map((d) => { const has = new Set(d.steps.map((s) => s.code.replace(/:\d+$/, ''))); return [...a.rules, ...(a.then?.[form] ?? [])].filter((r) => !has.has(r.cite)).map((r) => r.cite); });
    const best = missing.sort((x, y) => x.length - y.length)[0];
    if (best.length) faults.push(`${form} (${use}): vidyut's derivation does not use ${best.join(', ')}`);
  }
}
if (faults.length) { console.log(faults.map((f) => '✗ ' + f).join('\n')); console.log(`formation: ${faults.length} fault(s)`); process.exit(1); }
console.log(`formation: ${accounts.length} accounts of ${forms} forms, every rule in vidyut's derivation`);
