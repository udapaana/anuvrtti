/* The text's name, for the page's title before the text itself has loaded.
   Offline, or if the list cannot be read, the page opens without it. */
import { redirect } from '@sveltejs/kit';

type Named = { title: string; title_en: string; place?: string };

/** Texts that have moved into another, with the same section ids. The part is
    found again from the section: the old text was one part, the frame and the
    first tale together; the new one has them as parts 0 and 1. */
const MOVED: Record<string, { to: string; part: (section: string) => string }> = {
  'vetala-1': { to: 'vetala', part: (s) => (Number(s.split('.')[1]) >= 59 ? '1' : '0') }
};

export async function load({ params, fetch, url }): Promise<{ listed: Named | null }> {
  const moved = MOVED[params.id];
  if (moved) {
    const q = new URLSearchParams(url.search);
    const section = q.get('section');
    if (section) q.set('part', moved.part(section));
    else q.delete('part');
    redirect(301, `/reader/text/${moved.to}${q.size ? `?${q}` : ''}`);
  }
  try {
    const r = await fetch('/data/texts/index.json');
    const t = r.ok ? ((await r.json()) as (Named & { id: string })[]).find((x) => x.id === params.id) : undefined;
    return { listed: t ? { title: t.title, title_en: t.title_en, place: t.place } : null };
  } catch {
    return { listed: null };
  }
}
