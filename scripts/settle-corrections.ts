#!/usr/bin/env bun
/**
 * settle-corrections.ts — before apply-corrections.ts: write out in full the analysis of
 * every word corrections.yaml touches.
 *
 *   bun scripts/settle-corrections.ts <text id> [<section prefix>] [--mends <file>] [--write]
 *
 * An override that says `fix: {2: …}` counts padas in vidyut's cut of the printed word, and
 * a corrected word may be cut otherwise. So each touched word is given a `split` with the
 * padas the reader shows now (static/data/texts/<id>/, built BEFORE the corrections), and a
 * piece about to be joined to the next becomes a compound's member. Every mended word is
 * printed with its padas, since a mend may change the analysis too; --mends is a file of
 * "section corrected-word pada-number form|lemma|analysis|gloss" lines (an empty field
 * keeps what is there; `member` as the analysis makes it a member; the form `-` takes the pada
 * out, and the number after the last adds one) that puts those right; a dropped piece's own
 * padas are named by ~ and the whole word. The words to look at come last, each marked ?: the
 * padas, one or all together, nearer the misprint than the correction, or a word that ends
 * otherwise than its last pada. Some of those are only sandhi; the rest want a mend.
 */
import * as fs from 'fs';
import * as path from 'path';
import { TEXTS_DIR, ROOT, readSourceText, readCorrections, wordKeys } from './lib/texts';

const args = process.argv.slice(2), write = args.includes('--write');
const mi = args.indexOf('--mends'), mendFile = mi < 0 ? undefined : args.splice(mi, 2)[1];
const [id, prefix = ''] = args.filter((a) => !a.startsWith('--'));
if (!id) { console.error('usage: bun scripts/settle-corrections.ts <text id> [<prefix>] [--mends <file>] [--write]'); process.exit(1); }
const src = new Map(readSourceText(id).sections.map((s) => [s.id, s]));
const cor = readCorrections(id);
const mends = new Map<string, string[]>();
if (mendFile) for (const l of fs.readFileSync(mendFile, 'utf-8').split('\n').filter(Boolean)) {
  const m = l.match(/^(\S+) (\S+) (\d+) (.*)$/);
  if (!m) throw new Error(`mends: ${l}`);
  mends.set(`${m[1]} ${m[2]} ${m[3]}`, m[4].split('|'));
}
const used = new Set<string>();

/** The fewest letters to change for `p` to stand somewhere in `t`. */
function within(p: string, t: string): number {
  let m = new Array(t.length + 1).fill(0);
  for (let i = 1; i <= p.length; i++) {
    const q = m; m = [i];
    for (let j = 1; j <= t.length; j++) m.push(Math.min(q[j] + 1, m[j - 1] + 1, q[j - 1] + (p[i - 1] === t[j - 1] ? 0 : 1)));
  }
  return Math.min(...m);
}
/** The fewest letters to change to turn `p` into `t`. */
const apart = (p: string, t: string) => within(`^^^^^^^^${p}$$$$$$$$`, `^^^^^^^^${t}$$$$$$$$`);
/** Whether an analysis may still be the misprint's: `was` as printed, `to` as corrected. */
function doubtful(was: string, to: string, padas: { form: string; a?: string; member: boolean }[]): boolean {
  const anusvara = (s: string) => s.replace(/म्$/, 'ं');
  if (!padas.length) return false;
  if (padas.some((p) => {
    const forms = [p.form, anusvara(p.form), p.form.replace(/ः$/, 'ो'), p.form.replace(/ः$/, '')];
    const near = (t: string) => Math.min(...forms.map((f) => within(f, t)));
    return near(was) < near(to) || (!p.member && !p.a);
  })) return true;
  const whole = padas.map((p) => p.form.replace(/ः$/, '')).join('');
  if (apart(whole, was) < apart(whole, to)) return true;
  const last = anusvara(padas[padas.length - 1].form), t = anusvara(to), bare = last.replace(/ः$/, '');
  if (t.endsWith(last) || last.slice(-2) === t.slice(-2)) return false;
  return !(last !== bare && ['', 'ो', 'श्', 'र्', 'स्'].some((x) => t.endsWith(bare + x)));
}
type Row = { sid: string; was: string; to: string; padas: any[]; line: string };
const rows: Row[] = [];

const built = new Map<string, any>();
const dir = path.join(ROOT, 'static/data/texts', id);
for (const part of new Set(Object.keys(cor).filter((s) => s.startsWith(prefix)).map((s) => s.replace(/\.\d+$/, ''))))
  for (const s of JSON.parse(fs.readFileSync(path.join(dir, `${part}.json`), 'utf-8')).sections) built.set(s.id, s);

const q = (s: string) => (/^[\u0900-\u097F ]+$/.test(s) ? s : JSON.stringify(s));
const files = fs.readdirSync(path.join(TEXTS_DIR, id, 'overrides')).filter((f) => f.endsWith('.yaml')).map((f) => path.join(TEXTS_DIR, id, 'overrides', f));
const text = new Map(files.map((f) => [f, fs.readFileSync(f, 'utf-8').split('\n')]));
let n = 0;
for (const [sid, words] of Object.entries(cor)) {
  if (!sid.startsWith(prefix)) continue;
  const b = built.get(sid), keys = wordKeys(src.get(sid)!);
  if (!b || b.words.length !== keys.length || b.words.some((w: any, i: number) => w.surface !== keys[i].replace(/#\d+$/, ''))) { console.error(`! ${sid}: the built text is not the printed one`); continue; }
  const f = files.find((x) => text.get(x)!.some((l) => l === `'${sid}':` || l === `${sid}:` || l === `"${sid}":`));
  if (!f) { console.error(`! ${sid}: no overrides`); continue; }
  const L = text.get(f)!;
  for (const [k, c] of Object.entries(words)) {
    const i = keys.indexOf(k), next = keys[i + 1], joined = c.to && next && words[next]?.to === '';
    const whole = c.to || words[keys[i - 1]]?.to || '';
    const padas = b.words[i].padas.map((p: any) => ({ form: p.form, lemma: p.lemma, a: (p.terms ?? []).join(' ') || p.a, gloss: p.glossBy === 'author' ? p.gloss : undefined, member: !!p.member || !!p.compound, note: p.note }));
    if (joined) { const z = padas[padas.length - 1]; if (!/अव्यय/.test(z.a ?? '')) { z.member = true; if (padas.length === 1) z.form = k.replace(/#\d+$/, ''); } }
    padas.forEach((p: any, j: number) => {
      const key = `${sid} ${c.to ? whole : `~${whole}`} ${j + 1}`, m = mends.get(key);
      if (!m) return;
      used.add(key);
      if (m[0]) p.form = m[0]; if (m[1]) p.lemma = m[1]; if (m[3]) p.gloss = m[3];
      if (m[2] === 'member') p.member = true; else if (m[2]) { p.a = m[2]; p.member = false; }
    });
    for (let j = padas.length + 1; mends.has(`${sid} ${whole} ${j}`) && c.to; j++) {
      const [form, lemma, an, gloss] = mends.get(`${sid} ${whole} ${j}`)!;
      used.add(`${sid} ${whole} ${j}`);
      padas.push({ form, lemma, a: an, gloss, member: an === 'member', note: undefined });
    }
    padas.splice(0, padas.length, ...padas.filter((p: any) => p.form !== '-'));
    const line = `${sid} ${k} → ${c.to || `(${whole})`}: ${padas.map((p: any) => `${p.form}|${p.lemma ?? ''}|${p.member ? 'member' : p.a ?? ''}|${p.gloss ?? ''}`).join('  +  ')}`;
    console.log(line);
    const row = { sid, was: k.replace(/#\d+$/, ''), to: c.to, padas: [...padas], line }, before = rows[rows.length - 1];
    // a dropped piece belongs to the word before it
    if (!c.to && before?.sid === sid) { before.was += row.was; before.padas.push(...row.padas); before.line += `\n    ${line}`; }
    else rows.push(row);
    const at = L.findIndex((l) => l === `'${sid}':` || l === `${sid}:` || l === `"${sid}":`);
    let end = at + 1; while (end < L.length && !/^\S/.test(L[end])) end++;
    let from = -1, to = -1, note = '';
    for (let j = at + 1; j < end; j++) if ([k, `"${k}"`, `'${k}'`].some((x) => L[j] === `  ${x}:` || L[j].startsWith(`  ${x}: {`))) {
      from = j; to = j + 1; while (to < end && /^ {3,}\S/.test(L[to])) to++;
      note = L.slice(from, to).find((l) => /^ {4}note:/.test(l)) ?? '';
      if (!note && /[{,] note:/.test(L[j].replace(/fix: \{.*?\} \}|split: \[.*?\]/, ''))) console.error(`! ${sid} ${k}: a note on one line, lost: ${L[j]}`);
    }
    const block = [`  ${k.includes('#') ? JSON.stringify(k) : k}:`, ...(note && !joined && c.to ? [note] : []), padas.length ? '    split:' : '    split: []', ...padas.map((p: any) =>
      `      - { form: ${q(p.form)}${p.lemma ? `, lemma: ${q(p.lemma)}` : ''}${p.member ? ', member: true' : p.a ? `, a: ${q(p.a)}` : ''}${p.gloss ? `, gloss: ${JSON.stringify(p.gloss)}` : ''}${p.note ? `, note: ${JSON.stringify(p.note)}` : ''} }`)];
    from < 0 ? L.splice(at + 1, 0, ...block) : L.splice(from, to - from, ...block);
    n++;
  }
}
for (const r of rows) if (doubtful(r.was, r.to, r.padas)) console.error(`? ${r.line}`);
for (const k of mends.keys()) if (!used.has(k)) console.error(`! mend for no word: ${k}`);
if (write) for (const [f, l] of text) fs.writeFileSync(f, l.join('\n'));
console.error(`${n} words ${write ? 'written out' : 'would be written out'}`);
