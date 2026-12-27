<script lang="ts">
  /*
    One spine for every ordered list of places: reader chapters, primer lessons,
    path categories, sūtra types, usage dimensions, dukṛṇkaraṇe rules. This
    replaces the three private `.spine` implementations (reader, usage,
    dukṛṇkaraṇe) — the single biggest dedupe in the cleanup.
  */
  import Sanskrit from '$lib/components/Sanskrit.svelte';
  import Mixed from '$lib/components/Mixed.svelte';
  import type { SpineItem } from './types';

  let {
    title = null,
    items,
    activeId = null,
    onpick
  }: {
    title?: string | null;
    items: SpineItem[];
    activeId?: string | null;
    onpick?: (id: string) => void;
  } = $props();

  function meta(item: SpineItem): string {
    const parts: string[] = [];
    if (item.sub) parts.push(item.sub);
    if (item.count !== undefined) parts.push(String(item.count));
    if (item.progress) parts.push(item.progress);
    return parts.join(' · ');
  }
</script>

{#if title}
  <span class="label">{title}</span>
{/if}

{#each items as item (item.id)}
  {@const on = item.id === activeId}
  <div class="row" style={item.depth ? `padding-left: ${item.depth * 14}px` : undefined}>
    {#if item.href}
      <a class="item" class:on class:done={item.done} href={item.href}>
        <span class="name">
          {#if item.script}<Sanskrit text={item.label} source={item.script} />{:else if item.mixed}<Mixed text={item.label} />{:else}{item.label}{/if}
        </span>
        {#if item.note}<span class="note"><Sanskrit text={item.note} source="devanagari" /></span>{/if}
        {#if meta(item)}<span class="meta">{meta(item)}</span>{/if}
      </a>
    {:else}
      <button class="item" class:on class:done={item.done} onclick={() => onpick?.(item.id)}>
        <span class="name">
          {#if item.script}<Sanskrit text={item.label} source={item.script} />{:else if item.mixed}<Mixed text={item.label} />{:else}{item.label}{/if}
        </span>
        {#if item.note}<span class="note"><Sanskrit text={item.note} source="devanagari" /></span>{/if}
        {#if meta(item)}<span class="meta">{meta(item)}</span>{/if}
      </button>
    {/if}
    {#if item.extra}
      <a class="item-extra" href={item.extra.href}>{item.extra.label}</a>
    {/if}
  </div>
{/each}

<style>
  .row {
    display: flex;
    align-items: baseline;
    gap: 10px;
    flex-wrap: wrap;
  }
  .item {
    max-width: 100%;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 1px;
    align-items: flex-start;
    text-align: left;
    background: transparent;
    border: none;
    border-left: 2px solid transparent;
    border-radius: var(--radius);
    padding: 0 0 0 10px;
    cursor: pointer;
    color: var(--muted);
    text-decoration: none;
    font: inherit;
  }
  /* a source's second action — "read it all" beside its verses */
  .item-extra {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--quiet);
    text-decoration: none;
    white-space: nowrap;
  }
  .item-extra:hover {
    color: var(--accent);
    text-decoration: underline;
  }
  .item:hover {
    color: var(--ink);
  }
  .item.on {
    border-left-color: var(--accent);
    color: var(--ink);
  }
  .item.done .name {
    color: var(--accent-ok);
  }

  /* The serif, as the reader sets every name: a Sanskrit label renders through
     <Sanskrit>, which sets its own face, so this is the face of an English one
     ("Vowel sandhi"). Devanagari in it falls through to the Devanagari face. */
  .name {
    font-family: var(--font-prose);
    font-size: 15px;
    color: inherit;
  }
  /* A spine item is one line of name and one of gloss; a long gloss clips
     rather than growing the item to three lines and losing the arc's shape. */
  .meta {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--quiet);
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  /* what a chapter holds, under its number: two lines of it */
  .note {
    font-size: 12.5px;
    line-height: 1.4;
    color: var(--muted);
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
  }
  .name {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /*
    Stacked, the spine lies on its side as a chip row — which drops the gloss
    line, the counts and the done colour, and hides most of the list off the
    right edge. That is still the fallback for pages that stack, but a spine
    inside a SHEET stays a column: it is the arc of the material, and the arc
    is the thing you came to look at.
  */
  @media (max-width: 960px) {
    :global(nav.spine:not(.sheeted)) .item {
      border-left: none;
      border-bottom: 2px solid transparent;
      padding: 0 0 4px;
      flex: none;
    }
    :global(nav.spine:not(.sheeted)) .item.on {
      border-bottom-color: var(--accent);
    }

    /* a sheet is touched, not pointed at, so the row grows to a real target */
    :global(nav.spine.sheeted) .row {
      flex-direction: column;
      align-items: flex-start;
      width: 100%;
    }
    :global(nav.spine.sheeted) .item {
      border-left-width: 3px;
      padding: 11px 18px;
      gap: 2px;
      width: 100%;
    }
    /* the eyebrow lines up with the names under it, not with the sheet's edge */
    :global(nav.spine.sheeted) > .label {
      display: block;
      padding: 6px 21px 4px;
    }
    :global(nav.spine.sheeted) .item-extra {
      padding-left: 21px;
    }
    :global(nav.spine.sheeted) .item.on {
      background: var(--sunken);
    }
    :global(nav.spine.sheeted) .name {
      font-size: 17px;
    }
    :global(nav.spine.sheeted) .meta {
      font-size: 10.5px;
    }
    :global(nav.spine.sheeted) .item.on .meta {
      color: var(--accent);
    }
  }
</style>
