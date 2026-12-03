#!/usr/bin/env bun
/**
 * analyze-samples.ts — machine-annotate two whole tales from the pinned GRETIL
 * texts, as a test of scripts/analyze-text.ts on text nobody has hand-annotated:
 *
 *   panc-kilotpatin   Pañcatantra 1, kathā 1: the monkey and the wedge
 *                     (vānara-kīlotpāṭana), with its frame verse 1.21
 *   vetala-1          Vetālapañcaviṃśatikā, the first vetāla's tale (Vet_1)
 *
 *   bun run texts && bun scripts/analyze-samples.ts [--md N]
 *
 * Writes static/data/analyses/<name>.json (generated, git-ignored). With --md N
 * prints the first N sentences of each as a markdown table (word, padas, lemma,
 * analysis, gloss) — the samples in docs/AUTO-ANNOTATION-EVAL.md.
 */
import * as fs from 'fs';
import * as path from 'path';
import { pancKilotpatin, vetala1 } from './lib/samples';
import { Engine, analyzeSentence, iastToDeva, type Token, type Analysis } from './analyze-text';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'static/data/analyses');
// the samples, cut from Ambuda's TEI (scripts/lib/samples.ts)
const pancatantra = pancKilotpatin;

const fmt = (a: Analysis | null) => {
  if (!a) return '—';
  if (a.type === 'avyaya') return 'अव्यय' + (a.कृत् ? ` (${a.कृत्})` : '');
  if (a.type === 'tinanta')
    return [a.लकार, a.पुरुष, a.वचन, a.पद, a.प्रयोग !== 'कर्तरि' ? a.प्रयोग : '', a.उपसर्ग?.join('+')].filter(Boolean).join(' ');
  return [a.विभक्ति, a.वचन, a.लिङ्ग, a.कृत्].filter(Boolean).join(' ');
};

const engine = new Engine();
const mdN = (() => { const i = process.argv.indexOf('--md'); return i >= 0 ? Number(process.argv[i + 1]) : 0; })();
for (const [name, sents] of [['panc-kilotpatin', pancatantra()], ['vetala-1', vetala1()]] as const) {
  const sentences: { iast: string; text: string; tokens: Token[] }[] = [];
  for (const iast of sents) {
    const text = iastToDeva(iast);
    sentences.push({ iast, text, tokens: await analyzeSentence(engine, text) });
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify({ name, sentences }, null, 1));
  const nTok = sentences.reduce((n, s) => n + s.tokens.length, 0);
  const nNull = sentences.reduce((n, s) => n + s.tokens.filter((t) => !t.best).length, 0);
  console.error(`${name}: ${sentences.length} sentences, ${nTok} padas (${nNull} unanalysed) → static/data/analyses/${name}.json`);
  if (!mdN) continue;
  console.log(`\n#### ${name}\n`);
  sentences.slice(0, mdN).forEach((s, i) => {
    console.log(`\n**${i + 1}.** ${s.text}\n\n| # | word | padas | lemma | analysis | gloss (MW) |\n|---|---|---|---|---|---|`);
    const words = s.text.replace(/[।॥|/—–-]+/g, ' ').split(/\s+/).filter(Boolean);
    let last = -2;
    s.tokens.forEach((t, k) => {
      const w = t.word ?? -1;
      const word = w !== last ? (words[w] ?? '?') : '〃';
      last = w;
      const g = t.mw ? `${t.mw.senses[0].slice(0, 60)}` : '—';
      console.log(`| ${k + 1} | ${word} | ${t.form} | ${t.best?.lemma ?? '—'} | ${fmt(t.best)} | ${g.replace(/\|/g, '/')} |`);
    });
  });
}
engine.close();
