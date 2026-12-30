<script lang="ts">
  import Head from '$lib/components/Head.svelte';
  import { onMount } from 'svelte';
  import Shell from '$lib/components/ui/Shell.svelte';
  import Sanskrit from '$lib/components/Sanskrit.svelte';
  import { displayScript } from '$lib/stores/preferences';
  import { dataUrl } from '$lib/dataUrl';
  import { loadTextRead } from '$lib/progress';

  /*
    The whole texts, read from the first verse to the last: the shelf the
    reader's graded sequence leads to. The reader keeps its excerpts — a
    passage chosen for its level, with "read it all" pointing here — and this
    page holds the works themselves. A text opens at /reader/text/<id>, where it
    always has (saved copies and old links still work), read through the graded
    reader's own page, and this door lights there too.

    A work stands here once, in the order the path teaches towards them. Where
    there is a condensed text (the Natesan books: the poet's own verses, chosen
    and kept in order) it stands above the whole one, since it is read first. A
    long work's books are a grid under it; the Mahābhārata's are texts of their
    own, a parvan each. The edition, and what it lacks, is said on the text's page.
  */
  type Book = { n: string; title: string; part: string; parts: number };
  type T = { id: string; title: string; title_en: string; work?: string; place?: string; sections: number; verses: number; words: number; parts: number; stories?: number; books?: Book[] };
  type Story = { title: string; title_en?: string; first: string; part: string; stories?: Story[] };
  let texts = $state<T[]>([]);
  let failed = $state(false);
  /** where each text was left off: what to say, and the link straight there */
  let at = $state<Record<string, { label: string; dev?: string; href: string }>>({});
  /** sections read of each text (src/lib/progress.ts) */
  let readOf = $state<Record<string, number>>({});

  onMount(async () => {
    try {
      const r = await fetch(dataUrl('/data/texts/index.json'));
      if (!r.ok) throw new Error();
      texts = await r.json();
    } catch {
      failed = true;
      return;
    }
    // where each text was left off (the text page writes this)
    const marks: Record<string, { label: string; dev?: string; href: string }> = {};
    for (const t of texts) {
      try {
        const v = localStorage.getItem(`anuvrtti:text-progress:${t.id}`);
        if (!v) continue;
        const p = /^\d+$/.test(v) ? { s: Number(v) } : JSON.parse(v);
        // nothing to say until the reader has moved past the opening
        if (!(p.s > 0 || (p.part && !['0', '1', 'all'].includes(String(p.part))))) continue;
        const sec = p.sec ? `§ ${p.sec}` : `§ ${p.s + 1}`;
        const href = p.part && p.sec
          ? `/reader/text/${t.id}?part=${encodeURIComponent(p.part)}&section=${encodeURIComponent(p.sec)}${p.w !== undefined ? `&word=${p.w}` : ''}`
          : `/reader/text/${t.id}`;
        marks[t.id] = { label: sec, dev: p.pl, href };
      } catch { /* none */ }
    }
    at = marks;
    readOf = Object.fromEntries(texts.map((t) => [t.id, loadTextRead(t.id).size]));
  });

  /** each text's contents, fetched when its list is first opened */
  let told = $state<Record<string, Story[]>>({});
  async function tell(id: string) {
    if (told[id]) return;
    try {
      const r = await fetch(dataUrl(`/data/texts/${id}/index.json`));
      if (r.ok) told[id] = (await r.json()).stories ?? [];
    } catch { /* the list stays closed-empty */ }
  }
  const storyHref = (id: string, s: Story) =>
    `/reader/text/${id}?part=${encodeURIComponent(s.part)}&section=${encodeURIComponent(s.first)}`;

  /** the works, in order; `work` is the text's own field, `unit` what its parts are called */
  const WORKS: { work: string; dev: string; en: string; line: string; unit: string }[] = [
    { work: 'पञ्चतन्त्रम्', dev: 'पञ्चतन्त्रम्', en: 'The Pañcatantra', unit: 'parts',
      line: 'Tales of animals and men, told one inside another, in plain prose with verses between. It is the easiest of these to read.' },
    { work: 'रामायणम्', dev: 'रामायणम्', en: 'The Rāmāyaṇa', unit: 'chapters',
      line: 'Vālmīki’s poem of Rāma’s exile, of Sītā, who was carried off by Rāvaṇa, and of the war to bring her back.' },
    { work: 'महाभारतम्', dev: 'महाभारतम्', en: 'The Mahābhārata', unit: 'chapters',
      line: 'The war of the Pāṇḍavas and the Kauravas, with the many tales and teachings told around it.' },
    { work: 'कथासरित्सागरः', dev: 'वेतालपञ्चविंशतिका', en: 'The Vetāla’s tales', unit: 'parts',
      line: 'A king carries a corpse, and the spirit in it tells him one tale after another, each ending in a riddle. All twenty-four are here, with the frame and the end, in Somadeva’s verse.' },
    { work: 'भागवतपुराणम्', dev: 'श्रीमद्भागवतम्', en: 'The Bhāgavata Purāṇa', unit: 'chapters',
      line: 'The Purāṇa of Viṣṇu’s descents, and above all of Kṛṣṇa. Its language is harder than that of the epics.' },
    { work: 'कठोपनिषद्', dev: 'कठोपनिषद्', en: 'The Kaṭha Upaniṣad', unit: 'verses',
      line: 'The boy Naciketas goes to the house of Death, and asks him what becomes of a man who has died.' },
    { work: 'नीतिशतकम्', dev: 'नीतिशतकम्', en: 'The Nītiśataka', unit: 'verses',
      line: 'Bhartṛhari’s verses on conduct. Each stands alone.' }
  ];

  const isParvan = (t: T) => /^mahabharata-\d/.test(t.id);
  const isCondensed = (t: T) => t.id.endsWith('-condensed');
  const shelf = $derived.by(() => {
    const known = new Set(WORKS.map((w) => w.work));
    // a work this list does not name yet still stands on the shelf, at its end
    const rest = texts.filter((t) => !known.has(t.work ?? ''))
      .map((t) => ({ work: t.id, dev: t.title, en: t.title_en, line: t.place ?? '', unit: 'parts' }));
    return [...WORKS, ...rest].map((w) => {
      const of = texts.filter((t) => t.work === w.work || t.id === w.work);
      return {
        ...w,
        condensed: of.find(isCondensed),
        whole: of.find((t) => !isCondensed(t) && !isParvan(t)),
        parvans: of.filter(isParvan)
      };
    }).filter((w) => w.condensed || w.whole || w.parvans.length);
  });
  const left = $derived(texts.filter((t) => at[t.id]));

  const n = (x: number) => x.toLocaleString('en');
  const size = (t: T, unit: string) =>
    unit === 'verses' ? `${n(t.sections)} verses` : `${n(t.parts)} ${unit}, ${n(t.words)} words`;
  /** a parvan's chapters: a part more than these is a heading or a verse the source sets apart */
  const chapters = (t: T) => Number(t.place?.match(/(\d+) adhyāyas/)?.[1] ?? t.parts);
  /** "महाभारतम् · आदिपर्व" → "आदिपर्व" */
  const own = (t: T) => t.title.split(' · ').at(-1) ?? t.title;
</script>

<Head title="Sanskrit texts, explained word by word | anuvrtti" description="Sanskrit works to read in order, among them the Rāmāyaṇa, the Mahābhārata and the Bhāgavata Purāṇa, with the analysis and meaning of every word." />

{#snippet read(t: T)}
  {#if readOf[t.id]}<span class="read">{n(Math.min(readOf[t.id], t.sections))} of {n(t.sections)} read</span>{/if}
{/snippet}

{#snippet way(t: T, label: string, measure: string)}
  <a class="way" href={`/reader/text/${t.id}`}>
    <span class="which">{label}</span>
    <span class="size">{measure}</span>
    {@render read(t)}
  </a>
{/snippet}

{#snippet cell(href: string, num: string, title: string, length: string, t?: T)}
  <li>
    <a {href}>
      <span class="num">{num}</span>
      <span class="what">
        <span class="font-{$displayScript}"><Sanskrit text={title} source="devanagari" /></span>
        <span class="size">{length}</span>
        {#if t}{@render read(t)}{/if}
      </span>
    </a>
  </li>
{/snippet}

{#snippet tales(t: T)}
  {#if t.stories}
    <details class="stories" ontoggle={(e) => { if ((e.currentTarget as HTMLDetailsElement).open) tell(t.id); }}>
      <summary>its {t.stories} stories</summary>
      {#if told[t.id]}
        {#snippet tale(list: Story[])}
          <ol>
            {#each list as s (s.first + s.title)}
              <li>
                <a href={storyHref(t.id, s)}><span class="font-{$displayScript}"><Sanskrit text={s.title} source="devanagari" /></span>{#if s.title_en}<span class="en">{s.title_en}</span>{/if}</a>
                {#if s.stories}{@render tale(s.stories)}{/if}
              </li>
            {/each}
          </ol>
        {/snippet}
        {@render tale(told[t.id])}
      {:else}
        <p class="note">loading…</p>
      {/if}
    </details>
  {/if}
{/snippet}

<Shell>
  <header class="head">
    <h1>Texts</h1>
    <p>These are whole works, with every word explained. The Rāmāyaṇa, the Mahābhārata and the Bhāgavata are long, and each can be read condensed first: the poet’s own verses, chosen and kept in order.</p>
  </header>

  {#if failed}
    <p class="note">The texts could not be loaded.</p>
  {:else if !texts.length}
    <p class="note">loading…</p>
  {/if}

  {#if left.length}
    <section class="left">
      <h2>Where you left off</h2>
      <ul>
        {#each left as t (t.id)}
          <li>
            <a href={at[t.id].href}>
              <span class="en">{t.title_en}</span>
              <span class="size">{#if at[t.id].dev}<Sanskrit text={at[t.id].dev ?? ''} source="devanagari" />{', '}{/if}{at[t.id].label}</span>
            </a>
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#each shelf as w (w.work)}
    <section class="work">
      <h2>
        <span class="sa font-{$displayScript}"><Sanskrit text={w.dev} source="devanagari" /></span>
        <span class="en">{w.en}</span>
      </h2>
      <p class="line">{w.line}</p>

      {#if w.condensed}
        {@render way(w.condensed, 'Condensed', `${n(w.condensed.verses)} verses`)}
        {@render tales(w.condensed)}
      {/if}
      {#if w.whole}
        {@render way(w.whole, w.condensed ? 'Whole' : 'Read it', size(w.whole, w.unit))}
        {@render tales(w.whole)}
        {#if w.whole.books}
          <ol class="books">
            {#each w.whole.books as b (b.n)}
              {@render cell(`/reader/text/${w.whole.id}?part=${encodeURIComponent(b.part)}`, b.n === '0' ? '' : b.n, b.title, b.parts > 1 ? `${b.parts} ${w.unit}` : '')}
            {/each}
          </ol>
        {/if}
      {/if}
      {#if w.parvans.length}
        <p class="way still"><span class="which">Whole</span><span class="size">{n(w.parvans.reduce((k, t) => k + chapters(t), 0))} {w.unit}, {n(w.parvans.reduce((k, t) => k + t.words, 0))} words</span></p>
        <ol class="books">
          {#each w.parvans as t (t.id)}
            {@render cell(`/reader/text/${t.id}`, String(Number(t.id.split('-')[1])), own(t), `${chapters(t)} ${w.unit}`, t)}
          {/each}
        </ol>
      {/if}
    </section>
  {/each}
</Shell>

<style>
  .head { display: flex; flex-direction: column; gap: 10px; max-width: 56ch; }
  .head h1 { margin: 0; font-size: 30px; font-weight: 600; line-height: 1.12; }
  .head p { margin: 0; font-size: 16px; color: var(--muted); }
  .note { color: var(--muted); font-family: var(--font-mono); font-size: 13px; }

  .en { font-size: 14px; color: var(--muted); font-style: italic; }
  .size { font-family: var(--font-mono); font-size: 12px; color: var(--quiet); }
  .read { font-family: var(--font-mono); font-size: 12px; color: var(--accent); }

  .left h2 { margin: 0 0 4px; font-size: 15px; font-weight: 600; }
  .left ul { list-style: none; margin: 0; padding: 0; }
  .left a { display: flex; flex-wrap: wrap; gap: 2px 14px; align-items: baseline; padding: 8px 0; text-decoration: none; color: inherit; }
  .left a:hover .en { color: var(--accent); }

  .work { border-top: 1px solid var(--rule-2); padding-top: 18px; }
  .work h2 { display: flex; flex-wrap: wrap; gap: 2px 12px; align-items: baseline; margin: 0; font-weight: 400; }
  .work .sa { font-size: 23px; color: var(--ink); }
  .line { margin: 4px 0 8px; max-width: 60ch; font-size: 15px; color: var(--muted); }

  .way { display: flex; flex-wrap: wrap; gap: 2px 14px; align-items: baseline; margin: 0; padding: 9px 0; text-decoration: none; color: inherit; }
  .way .which { min-width: 6rem; font-size: 16px; color: var(--accent); }
  a.way:hover .which { text-decoration: underline; text-underline-offset: 3px; }
  .still .which { color: var(--ink); }

  .books { list-style: none; margin: 0 0 6px; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(12.5rem, 1fr)); gap: 0 20px; }
  .books a { display: flex; gap: 10px; align-items: baseline; height: 100%; box-sizing: border-box; padding: 8px 0; border-top: 1px solid var(--rule); text-decoration: none; color: var(--ink); font-size: 16px; }
  .books a:hover { color: var(--accent); }
  .num { min-width: 1.4rem; font-family: var(--font-mono); font-size: 12px; color: var(--quiet); }
  .what { display: flex; flex-direction: column; gap: 1px; }

  .stories { padding: 0 0 8px; }
  .stories summary { cursor: pointer; padding: 4px 0; font-family: var(--font-mono); font-size: 12px; color: var(--quiet); }
  .stories summary:hover { color: var(--accent); }
  .stories ol { list-style: none; margin: 6px 0 0; padding: 0; columns: 2 18rem; column-gap: 24px; }
  .stories ol ol { columns: 1; margin: 2px 0 4px 16px; }
  .stories li { break-inside: avoid; }
  .stories li:has(ol) { break-inside: auto; }
  .stories a { display: flex; gap: 8px; align-items: baseline; padding: 3px 0; text-decoration: none; color: var(--ink); font-size: 15px; }
  .stories a:hover { color: var(--accent); }
  .stories .en { font-size: 12px; }

  @media (max-width: 560px) {
    .books { grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr)); gap: 0 14px; }
  }
</style>
