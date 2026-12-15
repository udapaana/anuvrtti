<script lang="ts">
  /*
    The contents of a whole text. A long one (the Bhāgavata's 335 chapters, the
    Rāmāyaṇa's 606, the Mahābhārata's 2310) was one column of rows, chapters
    and stories and verses end to end, every row the same "book · chapter n".
    Here:
      - a box goes straight to a chapter or a verse by its number (10.29, 10.29.5);
      - the verses of the open chapter come next, as a grid of numbers, read
        ones in green: on a phone the sheet opens on where one is;
      - then the books, folded; only the open one shows its chapters, as a
        grid, the book's name said once in its head, and its stories under.
    A text whose parts are not chapters of books (a condensed book's kāṇḍas,
    the Pañcatantra's stories) keeps the plain list.
  */
  import Sanskrit from '$lib/components/Sanskrit.svelte';
  import Spine from '$lib/components/ui/Spine.svelte';
  import { partLabel, shortId, type TextMeta, type StoryMeta } from '$lib/reader/textAsReadings';

  let {
    meta,
    partIdx,
    stories,
    storyAt,
    sections,
    seen,
    focusedId,
    onpart,
    onsection
  }: {
    meta: TextMeta;
    partIdx: number;
    stories: { s: StoryMeta; depth: number; part: number }[];
    storyAt: number;
    /** the open part's section ids, in order */
    sections: string[];
    seen: Set<string>;
    focusedId: string | null;
    /** open a part, at a section's index in it */
    onpart: (i: number, at?: number) => void;
    onsection: (id: string) => void;
  } = $props();

  /* A part titled "book · chapter n" belongs to that book. When every part is
     so titled, the text is books of chapters; otherwise it stays a list. */
  const SEP = ' · ';
  const books = $derived.by(() => {
    const ps = meta.parts;
    if (ps.length < 2 || !ps.every((p) => p.title?.includes(SEP))) return null;
    const out: { name: string; first: number; parts: number[] }[] = [];
    ps.forEach((p, i) => {
      const name = p.title!.slice(0, p.title!.indexOf(SEP));
      if (out.at(-1)?.name !== name) out.push({ name, first: i, parts: [] });
      out.at(-1)!.parts.push(i);
    });
    return out;
  });
  const bookOf = (i: number) => books?.findIndex((b) => b.parts.includes(i)) ?? -1;

  /* The chapter's number within its book: the last figure of the id (10.29 → 29),
     else its place in the book. */
  function chapterNo(i: number, b: { first: number }): string {
    const m = meta.parts[i].id.match(/\.(\d+)$/);
    return m ? m[1] : String(i - b.first + 1);
  }
  /* A verse's number within its chapter: 10.29.5 → 5, 10.29.5.0 → 5.0. */
  function verseNo(id: string): string {
    const pid = meta.parts[partIdx]?.id;
    return pid && id.startsWith(pid + '.') ? id.slice(pid.length + 1) : shortId(id, pid);
  }

  /* A speaker's line ("Śuka said", 10.29.12.0) has no tile of its own: it
     would nearly double the grid, and the verse it introduces stands for it. */
  const isSpeaker = (id: string) => /\.0$/.test(id);
  const tiles = $derived(sections.filter((id) => !isSpeaker(id)));
  const focusedTile = $derived.by(() => {
    if (!focusedId || !isSpeaker(focusedId)) return focusedId;
    return sections.slice(sections.indexOf(focusedId)).find((id) => !isSpeaker(id)) ?? null;
  });

  /* A part of many verses (a condensed book's parvan holds 509) folds its
     grid: on a phone it would bury the stories, the better way in. */
  const FOLD = 150;
  let versesOpen = $state(false);
  // a one-part text has nothing else to show, so it never folds
  const folds = $derived(meta.parts.length > 1 && tiles.length > FOLD);

  // the open book follows the reader; any other may be opened beside it
  let opened = $state<Set<number>>(new Set());
  let here = $derived(bookOf(partIdx));
  $effect(() => {
    if (here >= 0 && !opened.has(here)) opened = new Set([...opened, here]);
  });
  function toggle(b: number) {
    const next = new Set(opened);
    next.has(b) ? next.delete(b) : next.add(b);
    opened = next;
  }

  // go to "10.29" or "10.29.5" (spaces, colons and commas read as points)
  let query = $state('');
  let miss = $state(false);
  function go(e: Event) {
    e.preventDefault();
    const q = query.trim().replace(/[\s:,]+/g, '.');
    if (!q) return;
    const ps = meta.parts;
    // a selection's ids are dashed (adi-1-1-32): try the query that way too
    const dashed = q.replace(/\./g, '-');
    const sec = (p: { sections: string[] }) => (p.sections.includes(q) ? q : p.sections.includes(dashed) ? dashed : null);
    let i = ps.findIndex((p) => p.id === q);
    if (i >= 0) return done(() => onpart(i));
    i = ps.findIndex((p) => sec(p));
    if (i >= 0) {
      const id = sec(ps[i])!;
      return done(() => (i === partIdx ? onsection(id) : onpart(i, ps[i].sections.indexOf(id))));
    }
    miss = true;
  }
  function done(f: () => void) {
    query = '';
    miss = false;
    f();
  }
  const example = $derived.by(() => {
    const p = meta.parts[Math.min(partIdx, meta.parts.length - 1)];
    return p.sections[Math.min(4, p.sections.length - 1)] ?? p.id;
  });
</script>

{#if meta.parts.length > 1}
  <form class="goto" onsubmit={go}>
    <input
      bind:value={query}
      oninput={() => (miss = false)}
      placeholder="go to {example}"
      spellcheck="false"
      inputmode="decimal"
      aria-label="go to a chapter or verse by its number"
      class:miss
    />
  </form>
{/if}

<div class="here-block">
  <span class="label">
    {#if meta.parts.length > 1}{@const b = books?.[here]}{#if b}<Sanskrit text={b.name} source="devanagari" /> · {chapterNo(partIdx, b)}{:else}<Sanskrit text={partLabel(meta.parts[partIdx])} source="devanagari" />{/if}{:else}sections{/if}
  </span>
  {#if folds}
    <button class="fold" data-keep-sheet aria-expanded={versesOpen} onclick={() => (versesOpen = !versesOpen)}>
      <span class="twist" aria-hidden="true">{versesOpen ? '▾' : '▸'}</span> {tiles.length} verses
    </button>
  {/if}
  {#if !folds || versesOpen}
  <div class="grid verses" role="list" aria-label="sections">
    {#each tiles as id (id)}
      <button
        class="cell"
        class:on={id === focusedTile}
        class:done={seen.has(id)}
        role="listitem"
        title={id}
        aria-current={id === focusedTile ? 'true' : undefined}
        onclick={() => onsection(id)}>{verseNo(id)}</button>
    {/each}
  </div>
  {/if}
</div>

{#if books}
  <span class="label">contents</span>
  {#each books as b, bi (bi)}
    {@const open = opened.has(bi)}
    {@const bookStories = stories.map((t, i) => ({ t, i })).filter(({ t }) => b.parts.includes(t.part))}
    <div class="book" class:here={bi === here}>
      <button class="book-head" data-keep-sheet aria-expanded={open} onclick={() => toggle(bi)}>
        <span class="twist" aria-hidden="true">{open ? '▾' : '▸'}</span>
        <span class="book-name"><Sanskrit text={b.name} source="devanagari" /></span>
        <span class="count">{b.parts.length}</span>
      </button>
      {#if open}
        <div class="grid" role="list" aria-label="chapters">
          {#each b.parts as i (i)}
            <button
              class="cell"
              class:on={i === partIdx}
              role="listitem"
              title={partLabel(meta.parts[i])}
              aria-current={i === partIdx ? 'true' : undefined}
              onclick={() => onpart(i)}>{chapterNo(i, b)}</button>
          {/each}
        </div>
        {#if bookStories.length}
          <div class="stories">
            <Spine
              items={bookStories.map(({ t, i }) => ({ id: String(i), label: t.s.title, script: 'devanagari' as const, sub: t.s.title_en, depth: t.depth }))}
              activeId={storyAt >= 0 ? String(storyAt) : null}
              onpick={(i) => { const t = stories[Number(i)]; onpart(t.part, t.s.at); }}
            />
          </div>
        {/if}
      {/if}
    </div>
  {/each}
{:else}
  {#if meta.parts.length > 1}
    <Spine
      title="parts"
      items={meta.parts.map((p, i) => ({ id: String(i), label: partLabel(p), script: 'devanagari' as const, sub: `${p.sections.length} sections` }))}
      activeId={String(partIdx)}
      onpick={(i) => onpart(Number(i))}
    />
  {/if}
  {#if stories.length}
    <div class={meta.parts.length > 1 ? 'shelf' : ''}>
      <Spine
        title="stories"
        items={stories.map((t, i) => ({ id: String(i), label: t.s.title, script: 'devanagari' as const, sub: t.s.title_en, depth: t.depth }))}
        activeId={storyAt >= 0 ? String(storyAt) : null}
        onpick={(i) => { const t = stories[Number(i)]; onpart(t.part, t.s.at); }}
      />
    </div>
  {/if}
{/if}

<style>
  .goto input {
    width: 100%;
    box-sizing: border-box;
    font-family: var(--font-mono);
    font-size: 12px;
    padding: 6px 8px;
    margin-bottom: 14px;
    border: 1px solid var(--rule);
    border-radius: var(--radius);
    background: var(--paper);
    color: var(--ink);
  }
  .goto input:focus {
    outline: none;
    border-color: var(--accent);
  }
  .goto input.miss {
    border-color: var(--accent);
    color: var(--accent);
  }
  .label {
    display: block;
    margin-bottom: 6px;
  }
  .label :global(*) {
    text-transform: none;
    letter-spacing: 0;
  }

  .fold {
    background: none;
    border: none;
    padding: 2px 0 8px;
    cursor: pointer;
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--muted);
  }
  .fold:hover {
    color: var(--ink);
  }
  .book + .book {
    border-top: 1px solid var(--rule);
  }
  .book-head {
    display: flex;
    align-items: baseline;
    gap: 6px;
    width: 100%;
    padding: 7px 0;
    background: none;
    border: none;
    cursor: pointer;
    text-align: left;
    color: var(--muted);
    font: inherit;
  }
  .book-head:hover,
  .book.here .book-head {
    color: var(--ink);
  }
  .twist {
    font-size: 9px;
    width: 10px;
    color: var(--quiet);
  }
  .book-name {
    flex: 1;
    min-width: 0;
    font-family: var(--font-deva);
    font-size: 15px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .count {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--quiet);
  }

  /* chapters and verses: numbers in a grid, read across */
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(30px, 1fr));
    gap: 3px;
    margin: 2px 0 10px 16px;
  }
  /* a verse's number can be long (a selection's 1083.12): the tiles flow
     and widen to fit it rather than clip it */
  .grid.verses {
    margin-left: 0;
    display: flex;
    flex-wrap: wrap;
  }
  .grid.verses .cell {
    min-width: 30px;
    padding: 5px 5px;
    flex: 0 0 auto;
    box-sizing: border-box;
  }
  .cell {
    font-family: var(--font-mono);
    font-size: 11px;
    padding: 5px 0;
    text-align: center;
    background: transparent;
    border: 1px solid var(--rule);
    border-radius: var(--radius-xs, 2px);
    color: var(--muted);
    cursor: pointer;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .cell:hover {
    color: var(--ink);
    border-color: var(--quiet);
  }
  .cell.done {
    color: var(--accent-ok);
  }
  .cell.on {
    border-color: var(--accent);
    background: var(--accent-soft, var(--sunken));
    color: var(--ink);
  }
  .stories {
    margin: 0 0 10px 16px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  /* the chapter open now comes first: it is where one most often goes */
  .here-block {
    margin-bottom: 18px;
    padding-bottom: 6px;
    border-bottom: 1px solid var(--rule);
  }
  .shelf {
    margin-top: 18px;
    padding-top: 12px;
    border-top: 1px solid var(--rule);
  }

  /* in the phone's sheet, everything is touched: bigger targets */
  @media (max-width: 960px) {
    :global(nav.spine.sheeted) .goto,
    :global(nav.spine.sheeted) .label,
    :global(nav.spine.sheeted) .book,
    :global(nav.spine.sheeted) .grid.verses {
      margin-left: 18px;
      margin-right: 18px;
    }
    /* 16px stops iOS zooming the page when the box takes focus */
    :global(nav.spine.sheeted) .goto input {
      font-size: 16px;
      padding: 10px 12px;
    }
    :global(nav.spine.sheeted) .fold {
      margin: 0 18px;
      padding: 8px 0 14px;
      font-size: 13px;
    }
    :global(nav.spine.sheeted) .book-head {
      padding: 12px 0;
    }
    :global(nav.spine.sheeted) .book-name {
      font-size: 17px;
    }
    :global(nav.spine.sheeted) .grid {
      grid-template-columns: repeat(auto-fill, minmax(44px, 1fr));
      gap: 5px;
    }
    :global(nav.spine.sheeted) .cell {
      font-size: 13px;
      padding: 11px 0;
    }
    :global(nav.spine.sheeted) .grid.verses .cell {
      min-width: 44px;
      padding: 11px 7px;
    }
  }
</style>
