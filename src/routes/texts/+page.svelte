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

    Three shelves: works given whole, the Mahābhārata by its parvans, and the
    epics as the Natesan books condense them — the poet's own verses, chosen and kept in order.
  */
  type T = { id: string; title: string; title_en: string; work?: string; place?: string; sections: number; words: number; parts: number; stories?: number };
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

  /** the whole Mahābhārata is a text to a parvan */
  const parvan = (t: T) => /^mahabharata-\d/.test(t.id);
  const condensed = (t: T) => t.id.endsWith('-condensed');
  const shelves = $derived([
    { dev: 'ग्रन्थाः', label: 'whole works', items: texts.filter((t) => !condensed(t) && !parvan(t)) },
    { dev: 'महाभारतम्', label: 'whole, parvan by parvan', items: texts.filter(parvan) },
    { dev: 'संक्षेपाः', label: 'the epics, condensed', items: texts.filter(condensed) }
  ].filter((s) => s.items.length));
  const count = (n: number) => n.toLocaleString('en');
</script>

<Head title="Sanskrit texts, explained word by word | anuvrtti" description="Sanskrit works to read in order, among them the Rāmāyaṇa, the Bhāgavata Purāṇa and parvans of the Mahābhārata, with the analysis and meaning of every word." />

<Shell>
  <header class="head">
    <h1>Texts</h1>
    <p>These are whole works, read in order, with every word explained. Select a word to see its analysis, its gloss and its paradigm.</p>
  </header>

  {#if failed}
    <p class="note">The texts could not be loaded.</p>
  {:else if !texts.length}
    <p class="note">loading…</p>
  {/if}

  {#each shelves as shelf (shelf.label)}
    <section class="group">
      <div class="group-head">
        <span class="dev font-{$displayScript}"><Sanskrit text={shelf.dev} source="devanagari" /></span>
        <span class="label">{shelf.label}</span>
      </div>
      {#each shelf.items as t (t.id)}
        <a class="entry" href={at[t.id]?.href ?? `/reader/text/${t.id}`}>
          <span class="name">
            <span class="sa font-{$displayScript}"><Sanskrit text={t.title} source="devanagari" /></span>
            <span class="en">{t.title_en}</span>
          </span>
          <span class="meta">
            {count(t.sections)} sections · {count(t.words)} words{t.parts > 1 ? ` · ${t.parts} parts` : ''}
            {#if readOf[t.id]}<span class="at"> · {count(Math.min(readOf[t.id], t.sections))} of {count(t.sections)} read</span>{/if}
            {#if at[t.id]}<span class="at">left at {#if at[t.id].dev}<Sanskrit text={at[t.id].dev ?? ''} source="devanagari" />{' · '}{/if}{at[t.id].label}</span>{/if}
            {#if t.place}<span class="place">{t.place}</span>{/if}
          </span>
        </a>
        {#if t.stories}
          <details class="stories" ontoggle={(e) => { if ((e.currentTarget as HTMLDetailsElement).open) tell(t.id); }}>
            <summary>{t.stories} stories</summary>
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
      {/each}
    </section>
  {/each}
</Shell>

<style>
  .head { display: flex; flex-direction: column; gap: 10px; max-width: 52ch; }
  .head h1 { margin: 0; font-size: 30px; font-weight: 600; line-height: 1.12; }
  .head p { margin: 0; font-size: 16px; color: var(--muted); }
  .note { color: var(--muted); font-family: var(--font-mono); font-size: 13px; }

  .group { display: flex; flex-direction: column; }
  .group-head {
    display: flex; align-items: baseline; gap: 10px;
    border-bottom: 1px solid var(--rule-2); padding-bottom: 8px; margin-bottom: 4px;
  }
  .dev { font-size: 18px; font-weight: 600; color: var(--accent); }
  .label { font-family: var(--font-mono); font-size: 12px; color: var(--quiet); }

  .entry {
    display: grid; grid-template-columns: 16rem minmax(0, 1fr); gap: 14px; align-items: baseline;
    padding: 12px 0; border-bottom: 1px solid var(--rule); text-decoration: none; color: inherit;
  }
  .entry:hover .sa { color: var(--accent); }
  .name { display: flex; flex-direction: column; gap: 3px; }
  .name .sa { font-size: 19px; color: var(--ink); }
  .name .en { font-size: 13px; color: var(--muted); font-style: italic; }
  .meta { display: flex; flex-direction: column; gap: 3px; font-family: var(--font-mono); font-size: 12px; color: var(--quiet); }
  .meta .at { color: var(--accent); }
  .meta .place { font-family: inherit; color: var(--muted); }

  .stories { padding: 6px 0 10px; border-bottom: 1px solid var(--rule); }
  .stories summary { cursor: pointer; font-family: var(--font-mono); font-size: 12px; color: var(--quiet); }
  .stories summary:hover { color: var(--accent); }
  .stories ol { list-style: none; margin: 6px 0 0; padding: 0; columns: 2 18rem; column-gap: 24px; }
  .stories ol ol { columns: 1; margin: 2px 0 4px 16px; }
  .stories li { break-inside: avoid; }
  .stories li:has(ol) { break-inside: auto; }
  .stories a { display: flex; gap: 8px; align-items: baseline; padding: 3px 0; text-decoration: none; color: var(--ink); font-size: 15px; }
  .stories a:hover { color: var(--accent); }
  .stories .en { font-size: 12px; color: var(--muted); font-style: italic; }

  @media (max-width: 560px) {
    .entry { grid-template-columns: 1fr; gap: 6px; }
  }
</style>
