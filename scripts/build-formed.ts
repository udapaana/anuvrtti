#!/usr/bin/env bun
/**
 * build-formed.ts — how each word of the reader is formed, for its pane.
 *
 * vidyut makes the word from its stem or root (scripts/lib/form-steps.ts); the
 * steps that change it are kept, each with the word as it then stands and the
 * line content/rules-in-words.yaml has for its sūtra. A word with an account
 * written by hand (content/formation.yaml) keeps that, and is left out here. An
 * indeclinable has its steps from content/formed-indeclinables.yaml.
 *
 *   → static/data/formed.json
 *     { rules: [[cite, "sūtra — line"], …], words: [[[rule, state], …], …],
 *       at: { ex001: [word index or -1, one for each word], … } }
 *
 *   bun scripts/build-formed.ts [--list]     --list: the words left without steps
 */
import * as fs from 'fs';
import { parse } from 'yaml';
import { parseVidvatSutra } from '../src/lib/data/parser-vidvat';
import { loadStepper, type Step } from './lib/form-steps';

/** bookkeeping: the dropping of markers, and the names a thing is given on the way */
const SKIP = /^(1\.3\.[1-9]|1\.4\.\d+|1\.1\.(?!51$|53$)\d+|1\.2\.\d+|8\.4\.68|2\.4\.82|dhatupatha.*)$/;

const lines: Record<string, string> = parse(fs.readFileSync('content/rules-in-words.yaml', 'utf8'));
const ind = parse(fs.readFileSync('content/formed-indeclinables.yaml', 'utf8'));
const listed = new Set<string>(ind.listed.words);
const text = new Map<string, string>();
for (const f of fs.readdirSync('src/lib/data/sutras').filter((x) => x.endsWith('.yaml')))
  for (const r of parse(fs.readFileSync(`src/lib/data/sutras/${f}`, 'utf8'))?.sutras ?? []) {
    const { id, text: words } = parseVidvatSutra(r);
    text.set(id, words);
  }
const sutraOf = (code: string) => code.replace(/^varttika (\d+\.\d+\.\d+).*$/, '$1');
for (const c of Object.keys(lines)) if (!text.has(sutraOf(c))) throw new Error(`rules-in-words.yaml: ${c} is no sūtra`);

const rules: [string, string][] = [];
const ruleAt = new Map<string, number>();
function rule(code: string, does: string): number {
  const cite = sutraOf(code);
  if (!text.has(cite)) throw new Error(`${cite} is no sūtra`);
  const role = `${text.get(cite)}${code === cite || cite === '6.1.64' ? '' : ' (वार्त्तिक)'} — ${does}`;
  const k = cite + role;
  if (!ruleAt.has(k)) { ruleAt.set(k, rules.length); rules.push([cite, role]); }
  return ruleAt.get(k)!;
}

/**
 * Where vidyut's order or its sūtra is not the काशिका's. Each was found by the
 * second reader of the steps (docs/AUDITING.md).
 */
const FEMININE = ['4.1.4', '4.1.5', '4.1.6', '4.1.41', '4.1.45', '7.1.80', '7.1.81', '6.4.148'];
function mend(out: Step[], form: string) {
  for (let i = 0; i < out.length; i++) {
    const s = out[i], next = out[i + 1];
    // the case ending comes after the feminine affix (4.1.1); a pronoun's अ waits for the ending
    if (s.code === '4.1.2' && next && FEMININE.includes(next.code)) {
      const ending = s.state.slice(s.state.lastIndexOf(' + '));
      let j = i + 1;
      while (out[j] && FEMININE.includes(out[j].code) && out[j].state.endsWith(ending)) j++;
      const fem = out.slice(i + 1, j);
      if (fem.length) {
        const whole = fem[fem.length - 1].state;
        for (const f of fem) f.state = f.state.slice(0, -ending.length);
        out.splice(i, j - i, ...fem, { code: '4.1.2', state: whole });
      }
    }
    // तेषाम्: the pronoun ends in अ before the ending takes its स्
    if (s.code === '7.1.52' && (next?.code === '7.2.102' || next?.code === '7.2.103')) {
      const whole = next.state;
      out.splice(i, 2, { code: next.code, state: whole.replace(/साम्$/, 'आम्') }, { code: '7.1.52', state: whole });
    }
    if (s.code === '7.1.52' && next?.code === '7.1.33') out.splice(i, 1); // अस्माकम्
    if (s.code === '6.4.77' && next?.code === '1.1.53') { s.state = next.state; out.splice(i + 1, 1); } // उवङ् is put for the उ, not after it
    if (s.code === '6.4.32') s.code = '6.4.24'; // परिष्वज्य
    if (s.code === '6.1.75' && /आ \+ त्छ/.test(s.state)) s.code = '6.1.74'; // after the preverb आ
    if (s.code === '6.4.12' && form === 'त्रीणि') s.code = '6.4.8';
    if (s.code === '6.1.114' && /ो/.test(s.state)) { // मनउ + भ्याम्, then मनो
      const whole = s.state;
      s.state = whole.replace('ो', 'उ');
      out.splice(i + 1, 0, { code: '6.1.87', state: whole });
      i++;
    }
  }
  // अलंकारः, printed with its अनुस्वार, has not taken the nasal
  if (out[out.length - 1]?.code === '8.4.58' && /ं/.test(form)) out.pop();
}
/** forms vidyut makes by steps that are not sound, or of another word (आहुः is from ब्रू) */
const UNSOUND = new Set(['व्यधित्सत', 'परिषस्वजे', 'आहुः']);

/** the steps that change the word, each with its state after the bookkeeping that follows it */
function kept(steps: Step[], form: string): Step[] | null {
  const out: Step[] = [];
  let before = '', lakara = false;
  for (const s of steps) {
    const code = s.code.replace(/:\d+$/, '');
    // the लकार is shown by its name, लट् and not the ल् that is left of it
    if (SKIP.test(code)) { if (out.length && !lakara) out[out.length - 1].state = s.state; }
    else if (s.state !== before) {
      if (out.at(-1)?.code === code) out.pop();
      out.push({ code, state: s.state });
      lakara = / \+ ल[टङिुृो]\S*$/.test(s.state);
    }
    before = s.state;
  }
  for (let i = 0; i < out.length; i++) {
    // a sound changed and changed back (त् to द् to त्) is no step
    for (let j = i + 2; j > i; j--) if (out[j] && out[i].state === out[j].state) { out.splice(i + 1, j - i); break; }
  }
  mend(out, form);
  if (!out.length || out.some((s) => !lines[s.code])) return null;
  const last = out[out.length - 1];
  if (last.code === '8.3.23' && !/ं/.test(form)) out.push({ code: '8.4.59', state: form }); // सं + गृह्य, सङ्गृह्य
  else last.state = form;
  return out;
}

const readings: any[] = JSON.parse(fs.readFileSync('static/data/readings.json', 'utf8')).sequence;
const stepper = await loadStepper();
const words: [number, string][][] = [];
const wordAt = new Map<string, number>();
const at: Record<string, number[]> = {};
const left = new Map<string, number>();
let have = 0, all = 0;

/** कश्चित् is कः with चित् after it */
const CIT: [RegExp, string][] = [[/श्चित्$/, 'ः'], [/ञ्चित्$/, 'म्'], [/ंश्चित्$/, 'न्'], [/चित्$/, ''], [/श्चन$/, 'ः'], [/ञ्चन$/, 'म्']];

function form(lemma: string, w: string, terms: string[]): [number, string][] | null {
  const bare = w.replace(/[॒॑᳚꣡]/g, '');
  if (terms.includes('अव्यय') && !terms.includes('कृदन्त')) {
    if (ind.made[bare]) return ind.made[bare].map((s: any) => [rule(s.cite, s.does ?? lines[s.cite]), s.state]);
    return listed.has(bare) ? [[rule(ind.listed.cite, ind.listed.does), bare]] : null;
  }
  if (ind.numerals[bare]) return ind.numerals[bare].map((s: any) => [rule(s.cite, lines[s.cite]), s.state]);
  if (UNSOUND.has(bare)) return null;
  let r = stepper(lemma, w, terms);
  if (!r && lemma === 'किम्' && /(चित्|चन)$/.test(bare)) {
    const hit = [CIT[2], CIT[0], CIT[1], CIT[3], CIT[4], CIT[5]].find(([re]) => re.test(bare))!;
    const alone = bare.replace(hit[0], hit[1]);
    r = stepper(lemma, alone, terms);
    const steps = r && kept(r.steps, alone);
    if (!steps) return null;
    const out: [number, string][] = steps.map((s) => [rule(s.code, lines[s.code]), s.state]);
    if (hit === CIT[3]) out[out.length - 1][1] = `${/ं/.test(bare.slice(0, -3)) ? bare.slice(0, -4) : alone} + चित्`;
    if (hit === CIT[2]) out.push([rule('8.3.7', 'before च् the न् that ends a word becomes र्, with the अनुस्वार before it'), alone.slice(0, -2) + 'ंर् + चित्']);
    if (hit === CIT[1] || hit === CIT[5]) out.push([rule('8.3.23', lines['8.3.23']), alone.slice(0, -2) + 'ं + ' + bare.slice(-3 - Number(hit === CIT[1]))], [rule('8.4.59', lines['8.4.59']), bare]);
    else if (hit !== CIT[3]) out.push([rule('8.3.34', lines['8.3.34']), bare.replace(/श्(चित्|चन)$/, 'स् + $1')], [rule('8.4.40', lines['8.4.40']), bare]);
    return out;
  }
  const steps = r && kept(r.steps, bare);
  return steps ? steps.map((s) => [rule(s.code, lines[s.code]), s.state]) : null;
}

for (const r of readings) at[r.id] = (r.words ?? []).map((w: any) => {
  all++;
  if (w.formation?.length) { have++; return -1; }
  const terms: string[] = [...(w.notes ?? []).map((n: any) => n.term).filter(Boolean), ...(Object.values(w.derived ?? {}) as string[])];
  const key = [w.lemma, w.form, ...terms].join('|');
  if (!wordAt.has(key)) {
    const steps = w.lemma ? form(w.lemma, w.form, terms) : null;
    wordAt.set(key, steps ? words.push(steps) - 1 : -1);
  }
  const i = wordAt.get(key)!;
  if (i >= 0) have++; else left.set(`${w.form} (${w.lemma})`, (left.get(`${w.form} (${w.lemma})`) ?? 0) + 1);
  return i;
});
fs.writeFileSync('static/data/formed.json', JSON.stringify({ rules, words, at }));
console.log(`${have} of ${all} words show how they are formed; ${words.length} derivations, ${rules.length} rules`);
if (process.argv.includes('--list')) console.log([...left].sort((a, b) => b[1] - a[1]).slice(0, 200).map(([w, n]) => `${w} ${n}`).join(', '));
