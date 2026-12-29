#!/usr/bin/env bun
/**
 * put-right.ts — put a text's misprints right, and keep the readings of the words they touch.
 *
 *   bun scripts/put-right.ts <text id> <file> [--write]
 *
 * A line of the file is "section | printed words | right words": one word for one
 * (द्रोणाद्धोरं | द्रोणाद्घोरं), two that are one (निः श्वसन् | निःश्वसन्), one that is two
 * (कृतंचक्रं | कृतं चक्रं), or any run for any other. "#2" after the printed words means
 * the second place they stand in the section. The printed words are those the line reads now.
 *
 * It writes corrections.yaml, and in the overrides it writes out each touched word's
 * reading as it now stands, dealt among the right words, and renumbers the section's other
 * keys. A word whose padas do not spell it is printed with a "?": some of those are sandhi,
 * the rest need a new analysis (scripts/read-text.ts apply, after the snapshot).
 * In a part no author has read (read.yaml) only corrections.yaml is written: its words are a
 * draft, to be made again from the corrected line (scripts/carry-readings.ts).
 * Run it on a text whose snapshot is fresh; then bun scripts/snapshot-text.ts <id>.
 */
import * as fs from 'fs';
import * as path from 'path';
import { parse, stringify } from 'yaml';
import { TEXTS_DIR, readSourceText, readCorrections, correctText, readText, readOverrides, wordKeys, type PadaSpec, type WordOverride } from './lib/texts';
import { resolveText, draftSections, type OutPada } from './build-texts';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--')), write = process.argv.includes('--write');
const [id, file] = args;
if (!id || !file) { console.error('usage: bun scripts/put-right.ts <text id> <file> [--write]'); process.exit(1); }

/** the fewest letters to change to turn `p` into `t` */
function apart(p: string, t: string): number {
  let m = Array.from({ length: t.length + 1 }, (_, i) => i);
  for (let i = 1; i <= p.length; i++) {
    const q = m; m = [i];
    for (let j = 1; j <= t.length; j++) m.push(Math.min(q[j] + 1, m[j - 1] + 1, q[j - 1] + (p[i - 1] === t[j - 1] ? 0 : 1)));
  }
  return m[t.length];
}
const bare = (s: string) => s.replace(/[ःंम्ऽ]+$/, '');
/** how far a word is from its padas run together */
const off = (ps: { form: string }[], word: string) => ps.length ? apart(bare(ps.map((p) => p.form).join('')), bare(word)) : 99;
/** deal `ps` among `words` in order, each word its own run, as near as can be */
function deal<T extends { form: string }>(ps: T[], words: string[]): T[][] {
  if (words.length === 1) return [ps];
  let best: T[][] = [], least = Infinity;
  for (let k = 1; k <= ps.length - words.length + 1; k++) {
    const rest = deal(ps.slice(k), words.slice(1));
    const cost = off(ps.slice(0, k), words[0]) + rest.reduce((n, r, i) => n + off(r, words[i + 1]), 0);
    if (cost < least) { least = cost; best = [ps.slice(0, k), ...rest]; }
  }
  return best.length ? best : [ps, ...words.slice(1).map(() => [])];
}
const spec = (p: OutPada): PadaSpec => ({ form: p.form, lemma: p.lemma, ...(p.member ? { member: true } : { a: p.a }), ...(p.gloss ? { gloss: p.gloss } : {}), ...(p.note ? { note: p.note } : {}) });

const src = readSourceText(id), cor = readCorrections(id), ov = readOverrides(id);
const was = correctText(src, cor), now = new Map(was.text.sections.map((s) => [s.id, s])), printed = new Map(src.sections.map((s) => [s.id, s]));
type Fix = { at: number; n: number; to: string[] };
const fixes = new Map<string, Fix[]>();
let bad = 0;
const say = (s: string) => { console.log(`! ${s}`); bad++; };
for (const l of fs.readFileSync(file, 'utf-8').split('\n').map((x) => x.trim()).filter((x) => x && !x.startsWith('//'))) {
  const [sid, a, b] = l.split('|').map((x) => x.trim());
  const nth = +(a?.match(/#(\d+)$/)?.[1] ?? 1), from = (a ?? '').replace(/\s*#\d+$/, '').split(/\s+/), to = (b ?? '').split(/\s+/).filter(Boolean);
  const s = now.get(sid);
  if (!s || !to.length) { say(`${l}: ${s ? 'no right words' : 'no such section'}`); continue; }
  const ws = wordKeys(s).map((k) => k.replace(/#\d+$/, ''));
  const at = ws.map((_, i) => i).filter((i) => from.every((w, j) => ws[i + j] === w));
  if (!at.length) { say(`${l}: not in the line: ${ws.join(' ')}`); continue; }
  if (at.length > 1 && !/#\d+$/.test(a)) { say(`${l}: stands ${at.length} times; say which with #n`); continue; }
  if (at[nth - 1] === undefined) { say(`${l}: does not stand ${nth} times`); continue; }
  const f = { at: at[nth - 1], n: from.length, to }, others = fixes.get(sid) ?? [];
  if (others.some((o) => f.at < o.at + o.n && o.at < f.at + f.n)) { say(`${l}: another line has these words`); continue; }
  fixes.set(sid, [...others, f]);
}

const shown = new Map(resolveText(id, new Set(fixes.keys())).sections.map((s) => [s.id, s]));
const dir = path.join(TEXTS_DIR, id, 'overrides');
const books = new Map((fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((f) => f.endsWith('.yaml')).map((f) => [f, parse(fs.readFileSync(path.join(dir, f), 'utf-8')) ?? {}] as [string, any]));
const touched = new Set<string>(), mine: Record<string, any> = {};
let n = 0;
const draft = draftSections(id);
for (const [sid, list] of fixes) {
  const keys = wordKeys(printed.get(sid)!), map = was.maps[sid]?.to ?? keys.map((_, i) => i);
  const old = ov[sid] ?? {}, oldKeys = wordKeys(now.get(sid)!), words = shown.get(sid)!.words;
  const c = { ...(cor[sid] ?? {}) };
  // the readings, word by word, as the section will stand
  const read: (WordOverride | undefined)[] = [];
  let ok = true;
  for (let i = 0; i < oldKeys.length;) {
    const f = list.find((x) => x.at === i);
    if (!f) { read.push(old[oldKeys[i]]); i++; continue; }
    const padas = words.slice(i, i + f.n).flatMap((w) => w.padas), dealt = deal(padas, f.to);
    const note = oldKeys.slice(i, i + f.n).map((k) => old[k]?.note).filter(Boolean).join(' ');
    f.to.forEach((w, j) => {
      const ps = dealt[j].map(spec), last = ps.at(-1);
      if (off(ps as { form: string }[], w) > 2 || last?.member) console.log(`? ${sid} ${words.slice(i, i + f.n).map((x) => x.surface).join(' ')} → ${w}: ${ps.map((p) => `${p.form}|${p.lemma}|${p.a ?? 'member'}|${p.gloss ?? ''}`).join(' + ')}`);
      read.push({ split: ps, ...(note && !j ? { note } : {}) });
    });
    // the printed words this run came from, those already dropped among them left as they are
    const from = map.map((m, k) => (m !== null && m >= i && m < i + f.n ? k : -1)).filter((k) => k >= 0);
    if (from.length !== f.n) { say(`${sid}: ${f.to.join(' ')}: the line was already divided here; mend corrections.yaml by hand`); ok = false; break; }
    const whole = f.to.join(' ');
    from.forEach((k, j) => {
      const p = keys[k].replace(/#\d+$/, '');
      if (!j && p === whole) delete c[keys[k]];
      else c[keys[k]] = j ? { to: '', note: `the end of ${whole}` } : { to: whole, note: f.to.length > f.n ? 'two words run together in the edition' : f.n > f.to.length ? 'one word, printed as two' : 'a misprint of the edition' };
    });
    n++; i += f.n;
  }
  if (!ok) continue;
  cor[sid] = c;
  const after = correctText({ ...src, sections: [printed.get(sid)!] }, { [sid]: c });
  for (const p of after.problems) say(p);
  const newKeys = wordKeys(after.text.sections[0]);
  if (newKeys.length !== read.length) { say(`${sid}: ${newKeys.length} words, ${read.length} readings`); continue; }
  const sec = Object.fromEntries(newKeys.map((k, i) => [k, read[i]] as const).filter(([, r]) => r && !r.carried));
  const f = [...books].find(([, b]) => b[sid])?.[0];
  if (!f && draft.has(sid)) continue;
  if (f) { books.get(f)![sid] = sec; touched.add(f); } else mine[sid] = sec;
}
console.log(`${n} put right, ${bad} not`);
if (write) {
  fs.writeFileSync(path.join(TEXTS_DIR, id, 'corrections.yaml'), stringify(cor, { lineWidth: 0 }));
  if (Object.keys(mine).length) {
    const f = path.basename(file).replace(/\.[^.]+$/, '') + '.yaml';
    books.set(f, { ...(books.get(f) ?? {}), ...mine }); touched.add(f);
  }
  for (const f of touched) fs.writeFileSync(path.join(dir, f), `# ${id}: the author's decisions (scripts/read-text.ts). Format: content/texts/OVERRIDES.md.\n` + stringify(books.get(f), { lineWidth: 0 }));
}
process.exit(bad ? 1 : 0);
