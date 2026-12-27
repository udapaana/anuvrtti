#!/usr/bin/env bun
/**
 * check-grammar-voice.ts — flags the sentences of content/grammar/, of the
 * reader's explanations, on the path and off it, and of the sūtra paths, that
 * break the voice of docs/VOICE.md.
 *
 * Two faults recur, and neither is caught by reading for sense, because the
 * sentence says something true:
 *
 *  - A FIGURE where a fact would do: a rule is "machinery", "a piece we set up
 *    first", a rule "wins". The reader must translate the figure back.
 *  - A MIND given to the grammar: a rule "looks for" a sound and "finds" it, a
 *    वार्त्तिक "refuses" a suffix, an ending "wants" a stem. Rules do not
 *    search or decide; they apply, or they do not.
 *
 * Only prose is read: fenced blocks, tables, block quotations, list rows of
 * data, and anything in double quotation marks (glosses: "he finds study too
 * much for him") are blanked first, so a gloss of a Sanskrit verb is not a
 * fault.
 *
 * FIGURES are faults: the build fails on them. AGENCY is a list to review,
 * because a person may look and find ("the reader may find these forms"), and
 * only a reader can tell a grammarian's choice from a rule's.
 *
 *   bun scripts/check-grammar-voice.ts            report, fail on figures
 *   bun scripts/check-grammar-voice.ts --json     the flags, for an agent
 *
 * Add to the lists when a review finds a new kind of oddity; that is the
 * ratchet.
 */
import * as fs from 'fs';
import * as path from 'path';

const DIR = path.join(process.cwd(), 'content/grammar');
const JSON_OUT = process.argv.includes('--json');

// Figures and filler: never right in this book. \b fails next to Devanagari
// in a JS regex, so a word boundary there is written (?<![\p{L}\p{M}]).
const B = String.raw`(?<![\p{L}\p{M}])`;
const E = String.raw`(?![\p{L}\p{M}])`;
const fig = (src: string) => new RegExp(B + src + E, 'iu');
const FIGURES: [RegExp, string][] = [
  [fig(String.raw`machinery|mechanism|apparatus`), 'machinery: name the rule or the idea'],
  [fig(String.raw`toolkit|toolbox|building blocks?|moving parts|under the hood|heavy lifting`), 'engineering figure'],
  [fig(String.raw`magic|magician|trick|hack|superpower|unlock\w*|leverag\w*|powerful|elegant\w*`), 'salesmanship'],
  [fig(String.raw`(?:rules?(?: \d+)?|सूत्रs?|वार्त्तिकs?|the later|the second|the stronger|the weaker|name|कारकविभक्ति) (?:wins|beats|fires|kicks in|steps in|takes over|gives way)`), 'contest figure: "prevails" or "applies"'],
  [fig(String.raw`wins|kicks in|(?:rule|सूत्र|it) fires`), 'contest or engineering figure: "prevails" or "applies"'],
  [fig(String.raw`part(?:s|ed)? company|in the eyes of|the whole story|earns? its place|at full strength|by another road|come to the same thing|carved out|put to work|at (?:its|their) usual work|into play|sets? going|forestalls?|outlasts?|did no work|the business of|'s business|shrinks?|exploits?|pulls? in two directions|do(?:es)? (?:most of )?the work|carr(?:y|ies) (?:nearly )?all of it|what goes wrong|worth (?:knowing|seeing|a second look|noting|remembering|a look)`), 'decorative figure: say it plainly'],
  [fig(String.raw`a handful|simply|really`), 'filler'],
  // a meeting is between people; two sounds may meet, for that is only touching
  [fig(String.raw`(?:(?:we|you|readers?|learners?)(?: (?!who|he|she)[^\s.,;:]+){0,3}? (?:met|meets?)(?![a-z])(?! (?:her|his|him|their) )|(?:already|be|been|is|are|was|were|first|seldom|often|never) met|met (?:so far|with|before|again|already|earlier|elsewhere)|first meetings?)`), 'a word or a rule is seen, found or read; only people meet'],
  // a person tells someone something; a word or an ending says it, or shows it
  [new RegExp(String.raw`(?:${B}it|[\u0900-\u097f][,;]?|${B}(?:words?|endings?|affix(?:es)?|cases?|present|past|pair|verbs?|them)) tells? (?:when|where|how|what|who|whom|which|why|in|by|to whom|than|that|us|of|the time)${E}`, 'iu'), 'only people tell: a word "says when", an ending "gives the number"'],
  // found in the reader's older explanations: figures from engines, cameras, houses and war
  [fig(String.raw`engines?|machines?|operating system|workhorse|calendar|the doors? of|hinge|heartbeat|signature|ladder|rung|museum|toolbox|the grid|grid behind|front rank`), 'figure: name the thing'],
  [fig(String.raw`the camera|scene-?setting|the cast|new arrivals?|quietly|the gem|the sting|the knife|punch-?line|payoff|the hook|heart of|the climb|frame breaking|braids?|weav(?:es|ing)|volley|drill(?:s|ed)?|hands? off|steers?|steered|swallows?|collapses?|condens(?:es|ing)|folded into|dense(?:ly)?|crowded`), 'decorative figure: say it plainly'],
  [fig(String.raw`you (?:already )?(?:hold|own)|you now (?:hold|own|know)|the whole point|under(?:write|pin)s?|pins? (?:a|an|each|on)|at a stroke|falls? into place`), 'cheering or figure: say what the reader has learned'],
];

// Grammatical subjects: the nouns that must not be given a mind.
const SUBJ = String.raw`(?:steps?(?: \d+(?: and \d+)?)?|chapters?|rules?(?: \d+)?|sūtras?|सूत्रs?|वार्त्तिकs?|grammar|affix(?:es)?|suffix(?:es)?|endings?|terminations?|stems?|roots?|bases?|sounds?|vowels?|consonants?|augments?|compounds?|cases?|lists?|engine|vidyut|class(?:es)?|forms?|particles?|conjunctions?|definitions?|sentences?|syllables?|markers?|participles?|gerunds?|pairs?|declension|it|they|which|that)`;
const MIND = String.raw`(?:looks?(?! like| alike| unlike| strange| pointless| arbitrary| many| less| more)(?: for| at| back)?|finds?|searches|sees|wants?|needs? to(?: know)?|tries|refus(?:es?|ed|ing)|withh(?:olds?|eld)|insists?|knows?|remembers?|forgets?|prefers?|chooses?|chosen|asks?(?: for)?|calls? for|demands?|reach(?:es)?(?: back| for)?|borrows?|gives? up|hides?|claims?|accepts?|rejects?|obeys?|ignores?|notices?|cares?|expects?|waits?|wavers?|absorbs?|leans? on|fails?)`;
const AGENCY = new RegExp(B + SUBJ + String.raw`(?:\s+\S+){0,2}?\s+` + MIND + E, 'iu');
const OTHER: [RegExp, string][] = [
  [fig(String.raw`(?:does|do|cannot|can not|never) (?:not )?reach`), 'a rule that "reaches"'],
  [fig(String.raw`is defended by|are chosen by|is chosen by|(?:not )?claimed by|as (?:it|they) choose|may take or leave|(?:does|do|did) not touch|(?:does|do) nothing|leaves? (?:it |them )?alone`), 'the grammar given a will'],
  [fig(String.raw`(?:the|its|their) (?:\S+ )?(?:goes|falls? out|disappears?)(?=[.,:;]| too| between| with| by)`), 'a sound that "goes": "is dropped" or "is lost"'],
  [new RegExp(String.raw`(?:^|[.;:]\s+)(?:When|Where|What|Which|Why|How|Does|Do|Is|Are|Must|May)\b[^.?"]{3,120}\?`, 'u'), 'rhetorical question'],
];

function prose(md: string): string[] {
  const out: string[] = [];
  let fence = false;
  for (const raw of md.replace(/^---[\s\S]*?\n---\n/, '').split('\n')) {
    if (/^```/.test(raw)) { fence = !fence; out.push(''); continue; }
    if (fence || /^\s*(?:>|\||- \{)/.test(raw)) { out.push(''); continue; }
    out.push(raw);
  }
  // a gloss may wrap: blank quotations across each paragraph, keeping lines
  // (a quotation never runs past a blank line)
  return out.join('\n')
    .replace(/"(?:[^"\n]|\n(?![ \t]*\n))*"|“(?:[^”\n]|\n(?![ \t]*\n))*”/g, (q) => q.replace(/[^\n]/g, ' '))
    .split('\n');
}

type Flag = { file: string; line: number; kind: 'figure' | 'agency'; why: string; text: string };
const flags: Flag[] = [];
const corpus = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'static/data/readings.json'), 'utf-8')).sequence as any[];
const PATHS = path.join(process.cwd(), 'static/content/paths/vyakarana');
// a sūtra path: of its frontmatter only the description is prose; the tags and
// the Key Terms lines go, and the lines stay where they are
const pathProse = (md: string) => {
  let front = false;
  return md.split('\n').map((l) => {
    if (l === '+++') { front = !front; return ''; }
    if (front) return l.match(/^description = "(.*)"$/)?.[1] ?? '';
    if (/^\*\*Key Terms|^@(?:sutra|prakriya)/.test(l)) return '';
    return l.replace(/@\w+\[([^\]]*)\](?:\{([^}]*)\})?/g, (_, a, b) => b || a);
  }).join('\n');
};
const sources: [string, string][] = [
  ...fs.readdirSync(PATHS).sort().map((d): [string, string] => [`paths/${d}`, pathProse(fs.readFileSync(path.join(PATHS, d, 'path.md'), 'utf-8'))]),
  ...fs.readdirSync(DIR).filter((f) => f.endsWith('.md')).sort().map((f): [string, string] => [f, fs.readFileSync(path.join(DIR, f), 'utf-8')]),
  // one sentence to a line, so that a flag names the sentence
  ...corpus.filter((r) => r.vyakhya_en).map((r): [string, string] => [r.id, String(r.vyakhya_en ?? '').trim().replace(/([.?!:;]"?) +/g, '$1\n')])
];
for (const [f, src] of sources) {
  const orig = src.replace(/^---[\s\S]*?\n---\n/, (m) => m).split('\n');
  const offset = src.split('\n').length - prose(src).length;
  prose(src).forEach((line, i) => {
    const n = i + 1 + offset;
    for (const [re, why] of FIGURES) if (re.test(line)) { flags.push({ file: f, line: n, kind: 'figure', why, text: orig[n - 1].trim() }); break; }
    for (const [re, why] of OTHER) if (re.test(line)) flags.push({ file: f, line: n, kind: 'agency', why, text: orig[n - 1].trim() });
    const m = line.match(AGENCY);
    if (m && !/\b(?:the reader|we|one|a speaker|the speaker|he|she|people|a student)\b/i.test(line.slice(0, m.index! + m[0].length)))
      flags.push({ file: f, line: n, kind: 'agency', why: m[0], text: orig[n - 1].trim() });
  });
}

if (JSON_OUT) { console.log(JSON.stringify(flags, null, 1)); process.exit(0); }
const figs = flags.filter((x) => x.kind === 'figure');
const agency = flags.filter((x) => x.kind === 'agency');
for (const x of agency) console.log(`  ? ${x.file}:${x.line}  [${x.why}]  ${x.text.slice(0, 120)}`);
for (const x of figs) console.log(`  ✗ ${x.file}:${x.line}  ${x.why}  ${x.text.slice(0, 120)}`);
console.log(`voice (grammar, explanations and sūtra paths): ${figs.length} figure(s), ${agency.length} sentence(s) giving the grammar a mind, to review`);
if (figs.length) process.exit(1);
