/**
 * A text's stories: its contents below the parts (content/texts/<id>/stories.yaml).
 *
 * The file lists, in reading order, where each story begins — `first`, a section
 * id — with its Sanskrit and English names; a story runs to the section before
 * the next one's `first`. A story may hold `stories` of its own (the Bhāgavata's
 * Kṛṣṇa, whose episodes the book heads one by one).
 *
 * resolveStories() checks the file against the text and places each story in its
 * part, so the reader can open a story without searching: `part` is the part's
 * id, `at` the section's index in it. A story's `first` that names no section,
 * or stories out of order, are errors: a contents that sends the reader to the
 * wrong verse is worse than none.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';

export type StoryIn = { first: string; title: string; title_en?: string; stories?: StoryIn[] };
export type Story = { title: string; title_en?: string; first: string; part: string; at: number; sections: number; stories?: Story[] };

export function readStories(id: string): StoryIn[] | null {
  const f = path.join(process.cwd(), 'content/texts', id, 'stories.yaml');
  return fs.existsSync(f) ? (parseYaml(fs.readFileSync(f, 'utf-8')) as StoryIn[]) : null;
}

/** Place each story in its part. `parts` in reading order, each with its section ids. */
export function resolveStories(id: string, list: StoryIn[], parts: { id: string; sections: string[] }[]): Story[] {
  const order: string[] = parts.flatMap((p) => p.sections);
  const where = new Map<string, { part: string; at: number }>();
  for (const p of parts) p.sections.forEach((s, at) => where.set(s, { part: p.id, at }));
  const problems: string[] = [];
  // every story's first, depth-first, must be in text order
  const flat: { s: StoryIn; depth: number }[] = [];
  const walk = (xs: StoryIn[], depth: number) => xs.forEach((s) => { flat.push({ s, depth }); if (s.stories) walk(s.stories, depth + 1); });
  walk(list, 0);
  let last = -1;
  for (const { s } of flat) {
    if (!s.title) problems.push(`a story at ${s.first} has no title`);
    const i = order.indexOf(String(s.first));
    if (i < 0) { problems.push(`“${s.title}”: first ${s.first} is no section of the text`); continue; }
    if (i < last) problems.push(`“${s.title}”: first ${s.first} comes before the story above it`);
    last = i;
  }
  for (const s of list) if (s.stories?.length && s.stories[0].first !== s.first) problems.push(`“${s.title}”: its first story must begin where it does (${s.first})`);
  if (problems.length) throw new Error(`content/texts/${id}/stories.yaml:\n  ${problems.join('\n  ')}`);

  // a story's length in sections: to the next story at its depth or above
  const starts = flat.map(({ s, depth }) => ({ i: order.indexOf(String(s.first)), depth }));
  const lengthOf = (k: number) => {
    const { i, depth } = starts[k];
    const next = starts.slice(k + 1).find((x) => x.depth <= depth);
    return (next ? next.i : order.length) - i;
  };
  let k = 0;
  const place = (xs: StoryIn[]): Story[] => xs.map((s) => {
    const n = lengthOf(k++);
    const w = where.get(String(s.first))!;
    const out: Story = { title: s.title, ...(s.title_en ? { title_en: s.title_en } : {}), first: String(s.first), part: w.part, at: w.at, sections: n };
    if (s.stories?.length) out.stories = place(s.stories);
    return out;
  });
  return place(list);
}
