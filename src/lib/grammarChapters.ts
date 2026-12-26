/*
  Which chapters of the grammar, rewritten (content/grammar/), treat a tag.

  The way there is through Kāle: content/grammar-refs/kale.yaml names the
  sections of Kāle that treat each tag (citesFor), and the grammar's build
  records which chapter rewrites each section (grammar-index.json, byKale).
  A tag's chapters are the chapters of its sections, in the order the sections
  are cited, each once.

  The index is fetched once, on first use; until it arrives, every tag has no
  chapters and the reader shows nothing in their place.
*/
import { dataUrl } from '$lib/dataUrl';
import { citesFor } from '$lib/jargon';

export type GrammarChapter = { slug: string; title: string };

type Index = { chapters: { slug: string; title: string }[]; byKale: Record<string, string> };

let pending: Promise<Index | null> | null = null;

export function loadGrammarIndex(): Promise<Index | null> {
  pending ??= fetch(dataUrl('/data/grammar-index.json'))
    .then((r) => (r.ok ? (r.json() as Promise<Index>) : null))
    .catch(() => null);
  return pending;
}

/**
 * The chapters that treat these tags, each once, in the order first seen.
 * `first` takes only each tag's first section: kale.yaml cites formation
 * first, then use, and a word wants the tag's main treatment, not every use
 * of it (कर्तृ's second section is the agent of a passive, which नरः is not).
 */
export function chaptersFor(index: Index | null, tags: string[], first = false): GrammarChapter[] {
  if (!index) return [];
  const title = new Map(index.chapters.map((c) => [c.slug, c.title]));
  const seen = new Set<string>();
  const out: GrammarChapter[] = [];
  for (const tag of tags)
    for (const c of (citesFor(tag)?.kale ?? []).slice(0, first ? 1 : undefined)) {
      const slug = index.byKale[String(c.s)];
      if (!slug || seen.has(slug) || !title.has(slug)) continue;
      seen.add(slug);
      out.push({ slug, title: title.get(slug)! });
    }
  return out;
}

/** The chapter that rewrites one Kāle section, if any. */
export function chapterOfKale(index: Index | null, s: string | number): GrammarChapter | null {
  const slug = index?.byKale[String(s)];
  const c = slug ? index!.chapters.find((x) => x.slug === slug) : undefined;
  return c ? { slug: c.slug, title: c.title } : null;
}

/**
 * The way back to the line in the reader or a text that linked here: a link
 * from the side pane carries `from`, the reader's own address for that line
 * and word. Anything not under /reader is ignored.
 */
export function backFrom(from: string | null): { href: string; label: string } | null {
  if (!from?.startsWith('/reader')) return null;
  const q = new URL(from, 'http://x').searchParams;
  const t = /^\/reader\/text\/([^?]+)/.exec(from)?.[1];
  return { href: from, label: t ? `${t} ${q.get('section') ?? ''}`.trim() : `the reader${q.get('reading') ? ', ' + q.get('reading') : ''}` };
}
