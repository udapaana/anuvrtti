export const ssr = false;

import { error } from '@sveltejs/kit';

/* The grammar, rewritten (content/grammar/, built by scripts/build-grammar.ts):
   one chapter a page. Kāle's own text stays at /grammar?s=<§>. */
export type Section = { id: string; title: string; body: string };
export type Chapter = {
  slug: string; title: string; part: string; order: number; summary: string;
  kale: number[]; intro: string; sections: Section[];
};
export type Book = { chapters: Chapter[]; byKale: Record<string, string>; knownSutraIds: string[] };

let cache: Book | null = null;

export async function load({ params, fetch }) {
  if (!cache) {
    const resp = await fetch('/data/grammar.json');
    if (!resp.ok) throw error(resp.status, 'grammar.json');
    cache = (await resp.json()) as Book;
  }
  const chapter = cache.chapters.find((c) => c.slug === params.slug);
  if (!chapter) throw error(404, `No chapter "${params.slug}"`);
  return { book: cache, chapter };
}
