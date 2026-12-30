/* The text's name, for the page's title before the text itself has loaded.
   Offline, or if the list cannot be read, the page opens without it. */
import { redirect } from '@sveltejs/kit';

type Named = { title: string; title_en: string; place?: string };

/** Texts that have moved into another, with the same section ids. */
const MOVED: Record<string, string> = { 'vetala-1': 'vetala' };

export async function load({ params, fetch, url }): Promise<{ listed: Named | null }> {
  if (MOVED[params.id]) redirect(301, `/reader/text/${MOVED[params.id]}${url.search}`);
  try {
    const r = await fetch('/data/texts/index.json');
    const t = r.ok ? ((await r.json()) as (Named & { id: string })[]).find((x) => x.id === params.id) : undefined;
    return { listed: t ? { title: t.title, title_en: t.title_en, place: t.place } : null };
  } catch {
    return { listed: null };
  }
}
