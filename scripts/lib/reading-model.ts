/**
 * reading-model.ts — how our settled texts read a word, as counts, and the most
 * likely reading of a line by them. Used by scripts/carry-readings.ts, which
 * says what it is for and scores it.
 *
 * Learnt from the texts an author has read word by word:
 *   - each compound member and each pada, with its analyses and how often;
 *   - the joins between them, by example: where रामः and अपि stand as रामोऽपि, the
 *     join aH + a → o' is seen; a join seen three times is a rule;
 *   - what case, person or particle follows what.
 * A noun or adjective seen in one case is known in all: its other forms come
 * from vidyut-prakriya, and weigh less than a form that was seen.
 *
 * A line is then read by the best path: for each word the likeliest cuts, and
 * among all the cuts and analyses of the line's words the likeliest run.
 */
import { slp } from '../analyze-text';

export type Pada = { form: string; lemma: string; a: string; member?: boolean; gloss?: string | null; glossBy?: string | null; source: string };
type Entry = { n: number; p: Pada; gloss: Map<string, number> };
type Piece = { s: string; member: boolean; readings: { p: Pada; lp: number }[]; lp: number };

/** a pada's form as the joins see it: SLP1, the final visarga kept */
const S = (f: string) => slp(f.replace(/-$/, ''));
/** what a tag is to its neighbours: case, number and gender; person; or the bare word of a common particle */
const cls = (p: Pada) => (p.member ? 'M' : p.a.replace(/ (परस्मैपद|आत्मनेपद|कर्तरि|णिच्|सन्|यङ्)/g, ''));

const MAXJOIN = 6; // letters either side of a join that it may change

/**
 * May this pada end the word so, before that next word? A visarga is lost after
 * अ only before another vowel, and after आ only before a vowel or a voiced
 * consonant (सञ्जय उवाच, but सञ्जय शृणु calls him): and there it must be lost.
 */
function endFits(surface: string, form: string, next: string | undefined): boolean {
  const w = slp(surface), f = S(form), n = next ? slp(next)[0] : '';
  const vowel = /[aAiIuUfFxeEoO]/.test(n), voiced = vowel || /[gGjJqQdDbBNYRnmyrlvh]/.test(n);
  if (/a$/.test(w) && /a[Hsr]$/.test(f)) return vowel && n !== 'a';
  if (/A$/.test(w) && /A[Hsr]$/.test(f)) return voiced;
  return true;
}
/** the gerund of a verb with a preverb is in ल्यप् (7.1.37); vidyut names it क्त्वा */
const mendGerund = (p: Pada): Pada => (p.a === 'अव्यय क्त्वा' && /य$/.test(p.form) ? { ...p, a: 'अव्यय ल्यप्' } : p);
const MISFIT = -5;
/** a preverb is part of its verb (अन्वचिन्तयन् is one word), and stands alone very seldom */
const PREVERB = new Set(['प्र', 'परा', 'अप', 'सम्', 'अव', 'निस्', 'निः', 'दुस्', 'दुः', 'वि', 'नि', 'अधि', 'उत्', 'अभि', 'परि', 'उप', 'अनु']);
const LOOSE = -4;

/** a gloss without what it says of the compound it stood in */
const bareGloss = (g: string) => g.replace(/\s*\([^)]*[\u0900-\u097f][^)]*\)/g, '').trim();
/** how many consonants stand in a run of SLP1 letters, a doubled one counted once; semivowels, which sandhi makes, are not counted */
const consonants = (s: string) => s.replace(/M[sSz]/g, 'M').replace(/[aAiIuUfFxXeEoOyvrl]/g, '').replace(/([kKgGN])[kKgGN]+|([cCjJY])[cCjJY]+|([wWqQR])[wWqQR]+|([tTdDn])[tTdDn]+|([pPbBm])[pPbBm]+/g, 'k').replace(/\|/g, '').length;

/** what shares a gloss: a noun in any case, but a verb only in the same kind of form */
function glossKind(p: Pada): string {
  if (p.member) return `${p.lemma}|M`;
  const verb = p.a.split(' ').filter((w) => !/^(प्रथमा|द्वितीया|तृतीया|चतुर्थी|पञ्चमी|षष्ठी|सप्तमी|सम्बोधन|एकवचन|द्विवचन|बहुवचन|पुंलिङ्ग|स्त्रीलिङ्ग|नपुंसकलिङ्ग|परस्मैपद|आत्मनेपद)$/.test(w) || (/पुरुष/.test(p.a) && /वचन/.test(w)));
  return `${p.lemma}|${verb.join(' ')}`;
}

const KIND: Record<string, string> = {};
for (const l of ['kKgGN', 'cCjJY', 'wWqQRz', 'tTdDnlLsSr', 'pPbBmv', 'y', 'h']) for (const c of l) KIND[c] = l[0];
const kinds = (s: string) => [...s.replace(/[|HM]/g, '')].map((c) => KIND[c]).filter(Boolean);
/**
 * May a seam so lose what it loses? Sandhi drops a final त्, न्, म् or स्, or one
 * of two like consonants; never a क् or a च्, nor a consonant with its vowel. A
 * line whose words an author mended by the sense (पूरकुम्भक, read as पूरक and
 * कुम्भक) shows such a seam, and it is no rule.
 */
export function lawfulJoin(mid: string, l: string, r: string): boolean {
  const kept = kinds(mid), lost = kinds(l + '|' + r).filter((k) => { const i = kept.indexOf(k); if (i < 0) return true; kept.splice(i, 1); return false; });
  // as many consonants as before: one has become another (तत् and शरीरम्, तच्छरीरम्)
  if (!lost.length || kinds(mid).length >= kinds(l + r).length) return true;
  if (lost.length > 1 || lost[0] === 'k' || lost[0] === 'c') return false;
  return kinds(l).length ? /^[aAiIuU]?[tdnmsSzrH]+$/.test(l) || /^tv/.test(l) : r.length === 1;
}

export class ReadingModel {
  private seen = new Map<string, Map<string, Entry>>();        // 'M' or 'F' + slp form → its analyses
  private lemmas = new Map<string, { n: number; p: Pada; lg: string }>(); // nominal lemma|gender, for its other forms
  private words = new Map<string, Map<string, { n: number; ps: Pada[]; gloss: Map<string, number>[] }>>();
  private joins = new Map<string, Map<string, number>>();      // joined middle → "left|right" → n
  private ends = new Map<string, Map<string, number>>();       // a word's printed ending → the pada's own
  private trans = new Map<string, Map<string, number>>(); private transN = new Map<string, number>();
  private cells = new Map<string, number>();
  private total = { M: 0, F: 0 }; private kinds = { MM: 1, MF: 1, FM: 1, FF: 1, 'F.': 1 };
  private lemmaGloss = new Map<string, Map<string, number>>();
  private table!: Map<string, Piece>; private maxLen = 0; private prefixes = new Set<string>();
  private offered = new Map<string, { p: Pada; n: number }[]>();
  private rules!: Map<string, { l: string; r: string; lp: number }[]>;
  private changed!: Map<string, number>;
  private fin!: { from: string; to: string; lp: number }[];

  /** a line an author has read: each word as printed, with its padas */
  learn(line: { surface: string; padas: Pada[] }[]) {
    let prev = '^';
    line = line.map((w) => ({ ...w, padas: w.padas.map(mendGerund) }));
    for (const w of line) {
      if (!w.padas.length || w.padas.some((p) => p.source === 'none' || !p.form)) { prev = '^'; continue; }
      const sig = JSON.stringify(w.padas.map((p) => [p.form, p.lemma, p.a]));
      const m = this.words.get(w.surface) ?? new Map(); this.words.set(w.surface, m);
      const e = m.get(sig) ?? { n: 0, ps: w.padas, gloss: w.padas.map(() => new Map()) }; m.set(sig, e); e.n++;
      w.padas.forEach((p, i) => {
        if (p.gloss && p.glossBy === 'author') e.gloss[i].set(p.gloss, (e.gloss[i].get(p.gloss) ?? 0) + 1);
        this.count(p);
        const c = cls(p);
        this.step(prev, c); prev = c;
        const next = w.padas[i + 1];
        (this.kinds as any)[(p.member ? 'M' : 'F') + (next ? (next.member ? 'M' : 'F') : '.')] = ((this.kinds as any)[(p.member ? 'M' : 'F') + (next ? (next.member ? 'M' : 'F') : '.')] ?? 0) + 1;
      });
      this.learnJoins(slp(w.surface), w.padas.map((p) => S(p.form)));
    }
    this.step(prev, '$');
  }
  private step(a: string, b: string) {
    const m = this.trans.get(a) ?? new Map(); this.trans.set(a, m); m.set(b, (m.get(b) ?? 0) + 1);
    this.transN.set(a, (this.transN.get(a) ?? 0) + 1);
  }
  private count(p: Pada) {
    const k = (p.member ? 'M' : 'F') + S(p.form);
    const m = this.seen.get(k) ?? new Map(); this.seen.set(k, m);
    const sig = `${p.lemma}|${p.a}`;
    const e = m.get(sig) ?? { n: 0, p, gloss: new Map() }; m.set(sig, e); e.n++;
    if (typeof p.gloss === 'string' && p.glossBy === 'author') {
      e.gloss.set(p.gloss, (e.gloss.get(p.gloss) ?? 0) + 1);
      const kind = glossKind(p), g = bareGloss(p.gloss), m = this.lemmaGloss.get(kind) ?? new Map<string, number>();
      if (g) { this.lemmaGloss.set(kind, m); m.set(g, (m.get(g) ?? 0) + 1); }
    }
    this.total[p.member ? 'M' : 'F']++;
    const lg = p.a.match(/^(\S+) (\S+वचन) (पुंलिङ्ग|स्त्रीलिङ्ग|नपुंसकलिङ्ग)$/);
    if (lg) {
      const x = this.lemmas.get(`${p.lemma}|${lg[3]}`) ?? { n: 0, p, lg: lg[3] }; this.lemmas.set(`${p.lemma}|${lg[3]}`, x); x.n++;
      this.cells.set(`${lg[1]} ${lg[2]}`, (this.cells.get(`${lg[1]} ${lg[2]}`) ?? 0) + 1);
    }
  }
  /** where each pada lies in the printed word, and what stands at each seam */
  private learnJoins(w: string, fs: string[]) {
    let at = 0; // where the current pada's letters begin in w; -k: k letters of it went into the last seam
    let cut = 0;
    for (let i = 0; i < fs.length; i++) {
      const f = fs[i];
      let k = cut;
      while (k < f.length && w[at + k - cut] === f[k]) k++;
      const from = at + k - cut; // the seam begins here
      if (i === fs.length - 1) {
        const a = w.slice(from), b = f.slice(k);
        // a changed ending, with the letter before it for a context
        if (a.length <= 3 && b.length <= 3) this.bump(this.ends, a === b ? '' : a, a === b ? '' : b);
        return;
      }
      const g = fs[i + 1], left = f.slice(k);
      if (left.length > MAXJOIN) return;
      // the seam ends where the next pada's letters begin again; its first
      // letters (0, 1 or 2) may be changed
      let best: [number, number] | null = null;
      for (let d = 0; d <= 2 && !best; d++) for (let m = 0; m <= 4; m++) {
        const rest = g.slice(d);
        // its last letter may be changed in its turn: च in चैव is only its च्
        const need = Math.min(3, Math.max(1, rest.length - 1));
        if (rest && w.startsWith(rest.slice(0, need), from + m)) { best = [m, d]; break; }
      }
      if (!best) return;
      const [m, d] = best;
      // give the seam one letter of context to its left, and one to its right
      // a seam that holds a consonant neither pada brings has swallowed a word: api in cāpyarthaḥ
      if (consonants(w.slice(from, from + m)) <= consonants(left + '|' + g.slice(0, d))) this.bump(this.joins, w.slice(from, from + m), `${left}|${g.slice(0, d)}`);
      at = from + m; cut = d;
    }
  }
  private bump(t: Map<string, Map<string, number>>, a: string, b: string) {
    const m = t.get(a) ?? new Map(); t.set(a, m); m.set(b, (m.get(b) ?? 0) + 1);
  }

  /** a pada vidyut found in the text itself: a form nobody has read, but a form of the language */
  offer(form: string, readings: Pada[]) {
    const k = 'F' + S(form);
    if (!this.offered.has(k)) this.offered.set(k, readings.slice(0, 4).map((p, i) => ({ p: mendGerund(p), n: 0.15 / (i + 1) })));
  }

  /** settle the counts; `decline` gives a noun's forms: [case, number] → form */
  finish(decline: (lemma: string, lg: string) => [string, string][]) {
    this.table = new Map();
    const V = { M: 0, F: 0 };
    for (const k of this.seen.keys()) V[k[0] as 'M' | 'F']++;
    const add = (k: string, n: number, rs: { p: Pada; n: number }[]) => {
      const kind = k[0] as 'M' | 'F';
      const all = rs.reduce((a, x) => a + x.n, 0);
      this.table.set(k, { s: k.slice(1), member: kind === 'M', lp: Math.log(n / (this.total[kind] + V[kind])), readings: rs.sort((a, b) => b.n - a.n).slice(0, 8).map((x) => ({ p: x.p, lp: Math.log(x.n / all) })) });
      this.maxLen = Math.max(this.maxLen, k.length - 1);
    };
    const cellN = [...this.cells.values()].reduce((a, b) => a + b, 0);
    const made = new Map<string, { p: Pada; n: number }[]>();
    for (const x of this.lemmas.values()) for (const [cell, form] of decline(x.p.lemma, x.lg)) {
      const n = Math.max(0.02, (0.25 * x.n * (this.cells.get(cell) ?? 1)) / cellN);
      const k = 'F' + slp(form);
      const l = made.get(k) ?? []; made.set(k, l);
      l.push({ n, p: { form, lemma: x.p.lemma, a: `${cell} ${x.lg}`, source: 'made' } });
    }
    for (const [k, m] of this.seen) {
      const rs = [...m.values()].map((e) => ({ n: e.n, p: { ...e.p, gloss: [...e.gloss].sort((a, b) => b[1] - a[1])[0]?.[0] } }));
      const have = new Set(rs.map((r) => `${r.p.lemma}|${r.p.a}`));
      const extra = (made.get(k) ?? []).filter((r) => !have.has(`${r.p.lemma}|${r.p.a}`));
      const all = [...rs, ...extra];
      add(k, all.reduce((a, x) => a + x.n, 0), all);
    }
    for (const [k, rs] of this.offered) if (!this.table.has(k) && !made.has(k)) made.set(k, rs);
    for (const [k, rs] of made) if (!this.table.has(k)) add(k, rs.reduce((a, x) => a + x.n, 0), rs);
    for (const k of this.table.keys()) for (let i = 1; i <= k.length; i++) this.prefixes.add(k.slice(1, i));
    this.rules = new Map();
    const leftN = new Map<string, number>();
    for (const m of this.joins.values()) for (const [lr, n] of m) leftN.set(lr, (leftN.get(lr) ?? 0) + n);
    for (const [mid, m] of this.joins) this.rules.set(mid, [...m].filter(([lr, n]) => n >= 3 && lawfulJoin(mid, ...(lr.split('|') as [string, string]))).map(([lr, n]) => { const [l, r] = lr.split('|'); return { l, r, lp: Math.log(n / leftN.get(lr)!) }; }));
    this.fin = [];
    const endN = new Map<string, number>();
    for (const m of this.ends.values()) for (const [b, n] of m) endN.set(b, (endN.get(b) ?? 0) + n);
    for (const [a, m] of this.ends) for (const [b, n] of m) if ((a === '' && b === '') || (a.length <= 2 && n >= 20 && n >= 0.01 * [...m.values()].reduce((x, y) => x + y, 0))) this.fin.push({ from: a, to: b, lp: 0 });
    // an ending printed as it is, or changed: how often, of the padas that end so
    const same = new Map<string, number>();
    for (const m of this.words.values()) for (const e of m.values()) { const f = S(e.ps.at(-1)!.form); for (let i = 1; i <= 3; i++) same.set(f.slice(-i), (same.get(f.slice(-i)) ?? 0) + e.n); }
    for (const f of this.fin) if (f.to) f.lp = Math.log(Math.min(1, (this.ends.get(f.from)!.get(f.to)! + 1) / ((same.get(f.to) ?? 0) + 2)));
    this.changed = new Map(this.fin.filter((f) => f.to).map((f) => [f.to, 0]));
    for (const f of this.fin) if (f.to) this.changed.set(f.to, this.changed.get(f.to)! + Math.exp(f.lp));
  }

  /** the likeliest cuts of one printed word */
  cuts(surface: string, keep = 6): { pieces: Piece[]; lp: number }[] {
    const w = slp(surface), L = w.length;
    const kindN = { M: this.kinds.MM + this.kinds.MF, F: this.kinds.FM + this.kinds.FF + this.kinds['F.'] };
    const K = (a: 'M' | 'F', b: string) => Math.log((this.kinds as any)[a + b] / kindN[a]);
    type St = { at: number; pre: string; lp: number; ps: Piece[] };
    // a state: the letters of w used so far, and the first letters owed to the
    // next pada, which the seam has taken in
    const beam: St[][] = Array.from({ length: L + 1 }, () => []);
    beam[0].push({ at: 0, pre: '', lp: 0, ps: [] });
    const done: { pieces: Piece[]; lp: number }[] = [];
    for (let i = 0; i < L; i++) {
      const sts = beam[i].sort((a, b) => b.lp - a.lp).slice(0, 12);
      for (const st of sts) {
        const last = st.ps.at(-1);
        for (let j = i; j <= Math.min(L, i + this.maxLen); j++) {
          const body = st.pre + w.slice(i, j);
          if (!this.prefixes.has(body)) break;
          // ends here: the word's last pada
          for (const f of this.fin) {
            if (w.slice(j) !== f.from) continue;
            const p = this.table.get('F' + body + f.to);
            if (!p) continue;
            let e = f.lp;
            if (!f.to) for (let k = 3; k; k--) { const c = this.changed.get(p.s.slice(-k)); if (c) { e = Math.log(Math.max(0.02, 1 - c)); break; } }
            done.push({ pieces: [...st.ps, p], lp: st.lp + e + p.lp + (last ? K(last.member ? 'M' : 'F', 'F') : 0) + K('F', '.') });
          }
          // or a seam
          for (let m = 0; m <= 4 && j + m <= L; m++) for (const r of this.rules.get(w.slice(j, j + m)) ?? []) {
            if (j + m >= L && !r.r) continue;
            for (const kind of ['M', 'F'] as const) {
              const p = this.table.get(kind + body + r.l);
              if (!p) continue;
              const lp = st.lp + p.lp + r.lp + (last ? K(last.member ? 'M' : 'F', kind) : 0);
              const to = j + m;
              if (to === i) continue;
              if (to <= L) beam[to].push({ at: to, pre: r.r, lp, ps: [...st.ps, p] });
            }
          }
        }
      }
      beam[i] = [];
    }
    const uniq = new Map<string, { pieces: Piece[]; lp: number }>();
    for (const d of done.sort((a, b) => b.lp - a.lp)) { const k = d.pieces.map((p) => (p.member ? 'M' : 'F') + p.s).join('+'); if (!uniq.has(k)) uniq.set(k, d); if (uniq.size >= keep) break; }
    return [...uniq.values()];
  }

  /** the reading each word of a line most likely has; null where the model has none */
  read(surfaces: string[]): ({ padas: Pada[]; how: 'word' | 'cut' } | null)[] {
    const T = (a: string, b: string) => Math.log(((this.trans.get(a)?.get(b) ?? 0) + 0.3) / ((this.transN.get(a) ?? 0) + 60));
    type Cand = { padas: Pada[]; how: 'word' | 'cut'; lp: number };
    const fit = (s: string, i: number, cs: Cand[]) => { for (const c of cs) if (!endFits(s, c.padas.at(-1)!.form, surfaces[i + 1])) c.lp += MISFIT; return cs; };
    const cands: Cand[][] = surfaces.map((s, si) => {
      const seen = this.words.get(s);
      if (seen) {
        const all = [...seen.values()], tot = all.reduce((a, e) => a + e.n, 0);
        const out: Cand[] = all.sort((a, b) => b.n - a.n).slice(0, 8).map((e) => ({ how: 'word', lp: Math.log(e.n / (tot + 0.5)), padas: e.ps.map((p, i) => ({ ...p, gloss: [...e.gloss[i]].sort((a, b) => b[1] - a[1])[0]?.[0] })) }));
        // a pada alone has the other analyses its form has been given, and could have
        if (all[0].ps.length === 1) {
          const have = new Set(out.map((c) => `${c.padas[0].form}|${c.padas[0].lemma}|${c.padas[0].a}`));
          const f = all[0].ps[0].form;
          // …and the printed word may be another form with its ending lost: सर्व for सर्वे
          for (const c of this.cuts(s, 8)) if (c.pieces.length === 1 && c.pieces[0].s !== S(f)) for (const r of c.pieces[0].readings.slice(0, 4)) out.push({ how: 'word', lp: r.lp + Math.log(3 / (tot + 3)) - 1, padas: [r.p] });
          for (const r of this.table.get('F' + S(f))?.readings ?? []) if (!have.has(`${f}|${r.p.lemma}|${r.p.a}`)) out.push({ how: 'word', lp: r.lp + Math.log(0.5 / (tot + 0.5)), padas: [{ ...r.p, form: f }] });
        }
        return fit(s, si, out);
      }
      const out: Cand[] = [];
      for (const c of this.cuts(s)) {
        // the few likeliest combinations of the padas' readings
        let combos: { ps: Pada[]; lp: number }[] = [{ ps: [], lp: c.lp }];
        for (const pc of c.pieces) combos = combos.flatMap((x) => pc.readings.slice(0, 5).map((r) => ({ ps: [...x.ps, r.p], lp: x.lp + r.lp + (!r.p.member && PREVERB.has(r.p.form) ? LOOSE : 0) }))).sort((a, b) => b.lp - a.lp).slice(0, 12);
        out.push(...combos.map((x) => ({ padas: x.ps, how: 'cut' as const, lp: x.lp })));
      }
      return fit(s, si, out);
    });
    // the best run through the line
    let states: { lp: number; last: string; path: (Cand | null)[] }[] = [{ lp: 0, last: '^', path: [] }];
    for (const cs of cands) {
      if (!cs.length) { states = states.map((s) => ({ lp: s.lp, last: '^', path: [...s.path, null] })); continue; }
      const next = new Map<string, { lp: number; last: string; path: (Cand | null)[] }>();
      for (const s of states) for (const c of cs) {
        let lp = s.lp + c.lp, last = s.last;
        for (const p of c.padas) { const k = cls(p); lp += WEIGHT * T(last, k); last = k; }
        const o = next.get(last);
        if (!o || o.lp < lp) next.set(last, { lp, last, path: [...s.path, c] });
      }
      states = [...next.values()].sort((a, b) => b.lp - a.lp).slice(0, 40);
    }
    return states.sort((a, b) => b.lp - a.lp)[0].path.map((c) => (c ? { padas: c.padas, how: c.how } : null));
  }
  /**
   * The gloss of a pada whose own form no author has glossed: the commonest of
   * its lemma in the same kind of form, else the noun's as a compound member.
   */
  glossOf(p: Pada): string | undefined {
    const top = (k: string) => [...(this.lemmaGloss.get(k) ?? [])].sort((a, b) => b[1] - a[1])[0]?.[0];
    return top(glossKind(p)) ?? (p.member || /अव्यय|पुरुष|क्त|शतृ|शानच्/.test(p.a) ? undefined : top(`${p.lemma}|M`));
  }
  stats() { return `${this.table.size} forms (${this.seen.size} seen), ${[...this.rules.values()].flat().length} joins, ${this.fin.length} endings`; }
}
/** how far the neighbours count against the word itself */
export let WEIGHT = Number(process.env.READING_WEIGHT ?? 0.6);
