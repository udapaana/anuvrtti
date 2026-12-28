#!/usr/bin/env bun
/**
 * build-sitemap.ts — static/sitemap.xml: the address of every page there is to
 * read, for search engines. Run last, from what the other builds have written.
 *
 * Left out: a reader's own pages (words, review, settings, signing in).
 */
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.resolve(import.meta.dir, '..'), SITE = 'https://anuvrtti.udapaana.in';
const json = (f: string) => JSON.parse(fs.readFileSync(path.join(ROOT, 'static', f), 'utf-8'));

const pages = ['', 'reader', 'texts', 'grammar', 'usage', 'workbook', 'ref', 'ref/tables', 'ref/systems', 'ref/pratyahara', 'ref/jargon', 'ref/prakriya', 'conjugate', 'index', 'about'];
const own = ['auth', 'review', 'settings', 'words'];
// a page added to the site is either listed or left out on purpose
const routes = [...new Bun.Glob('**/+page.svelte').scanSync(path.join(ROOT, 'src/routes'))].map((f) => path.dirname(f).replace(/^\.$/, '')).filter((r) => !r.includes('['));
const unknown = routes.filter((r) => !pages.includes(r) && !own.includes(r)), gone = pages.filter((p) => !routes.includes(p));
if (unknown.length || gone.length) { console.error(`sitemap: not listed in scripts/build-sitemap.ts: ${unknown.join(', ') || '—'}; listed but gone: ${gone.join(', ') || '—'}`); process.exit(1); }

const urls = pages.map((p) => `/${p}`);
for (const c of json('data/grammar.json').chapters) urls.push(`/grammar/${c.slug}`);
for (const t of json('data/texts/index.json')) {
  urls.push(`/reader/text/${t.id}`);
  const parts = json(`data/texts/${t.id}/index.json`).parts;
  if (parts.length > 1) for (const p of parts) urls.push(`/reader/text/${t.id}?part=${encodeURIComponent(p.id)}`);
}
for (const p of json('content/paths-index.json')) urls.push(`/workbook/${p.id}`);
for (const s of json('data/sutras.json').sutras) urls.push(`/ref/${s.id}`);

if (urls.length > 50000) { console.error(`sitemap: ${urls.length} addresses, and a sitemap holds 50,000`); process.exit(1); }
const esc = (u: string) => u.replace(/&/g, '&amp;');
fs.writeFileSync(path.join(ROOT, 'static/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...new Set(urls)].map((u) => `<url><loc>${SITE}${esc(u)}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`✓ static/sitemap.xml: ${new Set(urls).size} pages`);
