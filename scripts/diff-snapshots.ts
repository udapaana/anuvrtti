#!/usr/bin/env bun
/**
 * diff-snapshots.ts — the review of a regenerated text snapshot: only what a
 * reader would see differently.
 *
 *   bun scripts/diff-snapshots.ts [<id> …]       every text, or these
 *       --base <ref>   compare against the snapshot committed at <ref> (default HEAD)
 *       --accept       record the current groups in content/snapshot-reviews/<rev>.yaml
 *       --json         machine output
 *
 * A snapshot (data/text-analyses/<id>/) keeps every analysis the kosha holds
 * for a pada; the reader shows one. That one is what build-texts.ts's
 * resolveText picks: alts[0] (not the `vidyut` index; see ordinaryParticiple
 * there for the one exception), unless an override's `fix` or `split` names
 * another. This script runs resolveText on both snapshots — the base one in a
 * scratch tree whose content/ is the live one, so the same overrides apply to
 * both — and reports:
 *
 *   - a pada whose shown analysis changed, where the engine decides it;
 *   - a word whose segmentation changed, where no `split` decides it;
 *   - override clashes: a check-texts.ts check that the new snapshot fails and
 *     the base one passed, a `fix` whose analysis vidyut no longer lists, and
 *     a `fix` on a word whose segmentation moved.
 *
 * Changes confined to lower-ranked alternatives, or to padas an override
 * decides, are counted in one line. Identical changes are grouped by
 * (form, old analysis, new analysis). Groups recorded by --accept in any file
 * of content/snapshot-reviews/ are folded into one count on later runs.
 *
 * A review aid, not a gate: it always exits 0.
 */
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { createHash } from 'crypto';
import { spawnSync } from 'child_process';
import { parse, stringify } from 'yaml';
import { slp } from './analyze-text';
import {
  ROOT, textIds, readText, readOverrides, wordKeys, wordsOf, snapDir, vidyutRev, encodeA, type Analysis
} from './lib/texts';
import { resolveText } from './build-texts';

const SELF = path.join(ROOT, 'scripts/diff-snapshots.ts');
const REVIEWS = path.join(ROOT, 'content/snapshot-reviews');

// ── one side: what the reader shows, from the snapshot under the cwd ────────
type PadaOut = { form: string; shown: string; source: string };
type WordOut = { sid: string; wi: number; surface: string; split: boolean; fix: string[]; alts: string; padas: PadaOut[] };
type Side = { ok: boolean; error?: string; words: WordOut[]; problems: string[]; picks: Record<string, string> };

function emit(id: string): Side {
  const r = resolveText(id);
  const t = readText(id);
  const ov = readOverrides(id);
  const textOf = new Map(t.sections.map((s) => [s.id, s]));
  const snapOf = new Map(r.snap.sections.map((s) => [s.id, s]));
  const problems = [...r.problems];
  const words: WordOut[] = [];
  const picks: Record<string, string> = {};
  for (const s of r.sections) {
    const ts = textOf.get(s.id)!;
    const ss = snapOf.get(s.id)!;
    const keys = wordKeys(ts);
    // resolveText drops a word the snapshot does not match; its problem says so
    if (s.words.length !== wordsOf(ts).length) continue;
    s.words.forEach((w, wi) => {
      const o = ov[s.id]?.[keys[wi]];
      const sw = ss.words[wi];
      const padas = w.padas.map((p, pi) => {
        const a = (p as any)._a as Analysis | undefined;
        if (p.source === 'pick' || p.source === 'author') picks[`${s.id}/${keys[wi]}#${pi + 1}`] = p.source;
        return { form: p.form, shown: a ? encodeA(a) : '—', source: p.source };
      });
      words.push({
        sid: s.id, wi, surface: w.surface, split: !!o?.split, fix: Object.keys(o?.fix ?? {}),
        alts: createHash('sha1').update(JSON.stringify(sw.padas)).digest('hex').slice(0, 12), padas
      });
      // the gate's per-pada checks, as check-texts.ts runs them
      if (!/[\u0904-\u0939\u093D\u0950\u0958-\u0961\u0972-\u097F]/.test(w.surface)) return;
      if (!w.padas.length) problems.push(`${s.id}/${w.surface} — not segmented`);
      for (const p of w.padas) {
        if (!p.lemma || (!p.a && !p.member)) problems.push(`${s.id}/${w.surface} — ${p.form} has no analysis`);
        if (!p.gloss && !p.mw) problems.push(`${s.id}/${w.surface} — ${p.form} (${p.lemma}) has neither a gloss nor an MW entry`);
      }
    });
  }
  // check-texts.ts's override checks (not exported there: it is a top-level script)
  for (const [sid, sec] of Object.entries(ov)) {
    const npadas = snapOf.get(sid);
    for (const [k, w] of Object.entries(sec ?? {})) {
      for (const p of [...(w.split ?? []), ...Object.values(w.fix ?? {})]) {
        if (p.lemma && !(slp(p.lemma) in r.snap.lexicon)) problems.push(`${sid}/${k}: override lemma ${p.lemma} not in the snapshot's lexicon`);
        if (w.split?.includes(p) && p.form && !p.member && !(slp(p.form).replace(/H$/, 's') in (r.snap.kosha ?? {})))
          problems.push(`${sid}/${k}: split pada ${p.form} not in the snapshot's kosha`);
      }
      if (w.fix && npadas) {
        const ts = textOf.get(sid);
        const wi = ts ? wordKeys(ts).indexOf(k) : -1;
        const n = wi >= 0 ? npadas.words[wi]?.padas.length ?? 0 : 0;
        for (const i of Object.keys(w.fix)) if (wi >= 0 && Number(i) > n) problems.push(`${sid}/${k}: fix names pada ${i}, vidyut gives ${n}`);
      }
    }
  }
  return { ok: true, words, problems: [...new Set(problems)], picks };
}

if (process.argv[2] === '--emit') {
  const [, , , id, out] = process.argv;
  let side: Side;
  try { side = emit(id); } catch (e: any) { side = { ok: false, error: String(e?.message ?? e), words: [], problems: [], picks: {} }; }
  fs.writeFileSync(out, JSON.stringify(side));
  process.exit(0);
}

// ── the review ──────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const bi = args.indexOf('--base');
const base = bi >= 0 ? args[bi + 1] : 'HEAD';
const asJson = args.includes('--json');
const accept = args.includes('--accept');
const ids = args.filter((a, i) => !a.startsWith('--') && !(bi >= 0 && i === bi + 1));

const git = (a: string[], opts: { cwd?: string } = {}) => spawnSync('git', a, { cwd: opts.cwd ?? ROOT, encoding: 'utf-8', maxBuffer: 1 << 26 });

type Group = { form: string; old: string; new: string; count: number; at: string[]; texts: Record<string, number> };
const groups = new Map<string, Group>();
const perText: Record<string, number> = {};
const notes: string[] = [];
const clashes: string[] = [];
let altsOnly = 0, overridden = 0, splitOnly = 0, changed = 0;

function runSide(id: string, cwd: string, tmp: string): Side {
  const out = path.join(tmp, `${id}.${cwd === ROOT ? 'new' : 'old'}.json`);
  const p = spawnSync(process.execPath, [SELF, '--emit', id, out], { cwd, encoding: 'utf-8', maxBuffer: 1 << 26 });
  if (!fs.existsSync(out)) return { ok: false, error: (p.stderr || `exit ${p.status}`).trim().split('\n').slice(-3).join(' '), words: [], problems: [], picks: {} };
  const side = JSON.parse(fs.readFileSync(out, 'utf-8')) as Side;
  fs.rmSync(out);
  return side;
}

const keyOf = (form: string, o: string, n: string) => `${form}\u0000${o}\u0000${n}`;
function add(id: string, sid: string, form: string, o: string, n: string) {
  const k = keyOf(form, o, n);
  const g = groups.get(k) ?? { form, old: o, new: n, count: 0, at: [], texts: {} };
  g.count++;
  g.texts[id] = (g.texts[id] ?? 0) + 1;
  if (g.at.length < 3) g.at.push(`${id} ${sid}`);
  groups.set(k, g);
  perText[id] = (perText[id] ?? 0) + 1;
}
const segOf = (w: WordOut) => w.padas.map((p) => `${p.form} [${p.shown}]`).join(' + ');

function compare(id: string, oldS: Side, newS: Side) {
  const oldW = new Map(oldS.words.map((w) => [`${w.sid}\u0000${w.wi}`, w]));
  for (const nw of newS.words) {
    const ow = oldW.get(`${nw.sid}\u0000${nw.wi}`);
    if (!ow || ow.surface !== nw.surface) continue;
    if (nw.split) { if (ow.alts !== nw.alts) splitOnly++; continue; }
    const oForms = ow.padas.map((p) => p.form).join(' + '), nForms = nw.padas.map((p) => p.form).join(' + ');
    if (oForms !== nForms) {
      add(id, nw.sid, nw.surface, segOf(ow), segOf(nw));
      if (nw.fix.length) clashes.push(`${id} ${nw.sid}/${nw.surface}: fix ${nw.fix.join(',')} names padas of "${oForms}", vidyut now gives "${nForms}"`);
      continue;
    }
    let shown = false, decided = false;
    nw.padas.forEach((np, i) => {
      const op = ow.padas[i];
      const byOverride = [op.source, np.source].some((s) => s === 'pick' || s === 'author');
      if (op.shown === np.shown) return;
      if (byOverride) {
        decided = true;
        if (op.source === 'pick' && np.source === 'author')
          clashes.push(`${id} ${nw.sid}/${nw.surface}: fix ${i + 1} (${np.shown}) is no longer in vidyut's list; it was ${op.shown}`);
        return;
      }
      shown = true;
      add(id, nw.sid, np.form, op.shown, np.shown);
    });
    if (decided) overridden++;
    else if (!shown && ow.alts !== nw.alts) {
      // the shown analyses are equal: an override decides, or only lower alternatives moved
      if (nw.padas.some((p) => p.source === 'pick' || p.source === 'author')) overridden++;
      else altsOnly++;
    }
  }
  const before = new Set(oldS.problems);
  for (const p of newS.problems) if (!before.has(p)) clashes.push(`${id} ${p}`);
}

function main() {
  const all = textIds();
  const want = ids.length ? ids : all;
  for (const id of want) if (!all.includes(id)) notes.push(`${id}: no such text`);
  const baseSha = git(['rev-parse', '--short', base]).stdout.trim();
  if (!baseSha) { notes.push(`${base}: not a git ref`); return finish(base, []); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'diff-snapshots-'));
  const done: string[] = [];
  try {
    for (const id of want.filter((x) => all.includes(x))) {
      const rel = path.relative(ROOT, snapDir(id));
      const tracked = git(['diff', '--quiet', base, '--', rel]).status !== 0;
      const untracked = git(['ls-files', '--others', '--exclude-standard', '--', rel]).stdout.trim() !== '';
      if (!tracked && !untracked) { done.push(id); continue; }
      if (!git(['ls-tree', '-d', '--name-only', base, rel]).stdout.trim()) { notes.push(`${id}: no snapshot at ${base}`); continue; }
      // a scratch tree: the base snapshot, and the live content/ through a link
      const root = path.join(tmp, id);
      fs.mkdirSync(path.join(root, 'data'), { recursive: true });
      fs.symlinkSync(path.join(ROOT, 'content'), path.join(root, 'content'));
      fs.symlinkSync(path.join(ROOT, '.github'), path.join(root, '.github'));
      const arc = spawnSync('sh', ['-c', `git archive "$1" "$2" | tar -x -C "$3"`, 'sh', base, rel, root], { cwd: ROOT, encoding: 'utf-8' });
      if (arc.status !== 0) { notes.push(`${id}: could not read ${rel} at ${base}: ${arc.stderr.trim()}`); continue; }
      const oldS = runSide(id, root, tmp);
      fs.rmSync(root, { recursive: true, force: true });
      if (!oldS.ok) { notes.push(`${id}: base snapshot unreadable — ${oldS.error}`); continue; }
      const newS = runSide(id, ROOT, tmp);
      if (!newS.ok) { notes.push(`${id}: snapshot on disk unreadable — ${newS.error}`); continue; }
      compare(id, oldS, newS);
      changed++;
      done.push(id);
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  finish(baseSha, done);
}

// ── accepted groups ─────────────────────────────────────────────────────────
type Review = { vidyut_rev?: string; base?: string; accepted?: { form: string; old: string; new: string; count: number }[] };
function readReviews(): Map<string, Review> {
  const out = new Map<string, Review>();
  if (!fs.existsSync(REVIEWS)) return out;
  for (const f of fs.readdirSync(REVIEWS).filter((f) => f.endsWith('.yaml')).sort())
    out.set(f, (parse(fs.readFileSync(path.join(REVIEWS, f), 'utf-8')) ?? {}) as Review);
  return out;
}

function finish(baseSha: string, done: string[]) {
  const rev = vidyutRev();
  const reviews = readReviews();
  const known = new Set<string>();
  for (const r of reviews.values()) for (const a of r.accepted ?? []) known.add(keyOf(a.form, a.old, a.new));
  const sorted = [...groups.entries()].sort((a, b) => b[1].count - a[1].count || a[1].form.localeCompare(b[1].form));
  const fresh = sorted.filter(([k]) => !known.has(k)).map(([, g]) => g);
  const old = sorted.filter(([k]) => known.has(k)).map(([, g]) => g);
  const n = (gs: Group[]) => gs.reduce((s, g) => s + g.count, 0);
  const freshPerText: Record<string, number> = {};
  for (const g of fresh) for (const [id, c] of Object.entries(g.texts)) freshPerText[id] = (freshPerText[id] ?? 0) + c;

  let wrote = '';
  if (accept && sorted.length) {
    fs.mkdirSync(REVIEWS, { recursive: true });
    const file = path.join(REVIEWS, `${rev.slice(0, 7) || 'unpinned'}.yaml`);
    const prev = (fs.existsSync(file) ? parse(fs.readFileSync(file, 'utf-8')) : null) as Review | null;
    const acc = new Map((prev?.accepted ?? []).map((a) => [keyOf(a.form, a.old, a.new), a]));
    for (const [k, g] of sorted) acc.set(k, { form: g.form, old: g.old, new: g.new, count: g.count });
    const head = [
      `# Snapshot changes reviewed and accepted for VIDYUT_REV ${rev}.`,
      `# Written by \`bun scripts/diff-snapshots.ts --accept\`; each entry is one group`,
      `# (form, old shown analysis, new shown analysis) and how often it occurred.`,
      `# diff-snapshots.ts folds a recorded group into its "previously accepted" count.`,
      ''
    ].join('\n');
    fs.writeFileSync(file, head + stringify({ vidyut_rev: rev, base: baseSha, accepted: [...acc.values()] }, { lineWidth: 0 }));
    wrote = path.relative(ROOT, file);
  }

  if (asJson) {
    console.log(JSON.stringify({
      base: baseSha, vidyut_rev: rev, texts: done, changed_snapshots: changed,
      total: n(fresh), per_text: freshPerText,
      groups: fresh, previously_accepted: { groups: old.length, count: n(old) },
      not_shown: { lower_alternatives_only: altsOnly, override_decides: overridden + splitOnly },
      clashes, notes, ...(wrote ? { accepted_to: wrote } : {})
    }, null, 1));
    return;
  }
  const L: string[] = [];
  L.push(`snapshots: ${base} (${baseSha}) → working tree, VIDYUT_REV ${rev.slice(0, 7)}`);
  for (const id of Object.keys(freshPerText).sort()) L.push(`  ${id.padEnd(24)} ${String(freshPerText[id]).padStart(6)}`);
  L.push(`  ${'total'.padEnd(24)} ${String(n(fresh)).padStart(6)} shown change(s) in ${fresh.length} group(s); ${done.length} text(s) compared, ${changed} with a changed snapshot`);
  if (old.length) L.push(`  ${n(old)} previously accepted (${old.length} group(s))`);
  L.push(`  not shown: ${altsOnly} word(s) changed only in lower-ranked alternatives; ${overridden + splitOnly} where an override decides`);
  for (const g of fresh) {
    const more = g.count > g.at.length ? ', …' : '';
    L.push('', `${String(g.count).padStart(5)}× ${g.form}   ${g.at.join(', ')}${more}`, `       - ${g.old}`, `       + ${g.new}`);
  }
  if (clashes.length) { L.push('', `override clashes (${clashes.length}):`); for (const c of clashes) L.push(`  ${c}`); }
  if (notes.length) { L.push('', 'notes:'); for (const c of notes) L.push(`  ${c}`); }
  if (wrote) L.push('', `accepted ${sorted.length} group(s) → ${wrote}`);
  console.log(L.join('\n'));
}

try { main(); } catch (e: any) { console.log(`diff-snapshots: ${e?.message ?? e}`); }
process.exit(0);
