<script lang="ts">
  import Head from '$lib/components/Head.svelte';
  /*
    A chapter of the grammar, rewritten. Kāle's book is reordered by topic, its
    tables derived rather than typed, its examples drawn from the texts; the
    original stays one click away, and every Kāle section this chapter covers
    is linked from it and back.
  */
  import RuleBody from '../RuleBody.svelte';
  import Mixed from '$lib/components/Mixed.svelte';
  import Shell from '$lib/components/ui/Shell.svelte';
  import Shelf from '$lib/components/ui/Shelf.svelte';
  import Spine from '$lib/components/ui/Spine.svelte';
  import SheetButton from '$lib/components/ui/SheetButton.svelte';
  import { isNarrow } from '$lib/stores/viewport';
  import { page } from '$app/stores';
  import { backFrom } from '$lib/grammarChapters';
  import type { Book, Chapter } from './+page';

  let { data }: { data: { book: Book; chapter: Chapter } } = $props();
  let book = $derived(data.book);
  let ch = $derived(data.chapter);
  const kaleHref = (n: string) => `/grammar?s=${n}`;
  /* back to the line in the reader or a text whose side pane linked here */
  const backTo = $derived(backFrom($page.url.searchParams.get('from')));

  /** "87–125", or "87–96, 108" for a chapter that covers scattered sections */
  function spans(ns: number[]): string {
    const out: string[] = [];
    for (let i = 0; i < ns.length; ) {
      let j = i;
      while (j + 1 < ns.length && ns[j + 1] === ns[j] + 1) j++;
      out.push(i === j ? `${ns[i]}` : `${ns[i]}–${ns[j]}`);
      i = j + 1;
    }
    return out.join(', ');
  }

  const narrow = $derived($isNarrow);
  let spineOpen = $state(false);
  let railOpen = $state(false);

  /** the section in view; the rail follows it */
  let here = $state('');
  $effect(() => {
    void ch.slug;
    const els = [...document.querySelectorAll<HTMLElement>('section.gsec')];
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) here = (top.target as HTMLElement).id;
      },
      { rootMargin: '-120px 0px -60% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  });

  function go(id: string) {
    railOpen = false;
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(history.state, '', `#${id}`);
  }
</script>

<Head title={`${ch.title} · Sanskrit grammar | anuvrtti`} description={ch.summary} />

{#snippet shelfLeft()}
  {#if narrow}
    <SheetButton label="chapters" onopen={() => (spineOpen = true)} />
    <span class="shelf-rule" aria-hidden="true"></span>
  {/if}
  <span class="muted">{ch.part}</span>
  <span class="sep">/</span>
  <span class="here">{ch.title}</span>
{/snippet}

{#snippet spine()}
  <Spine
    title="the grammar, rewritten"
    items={book.chapters.map((c) => ({ id: c.slug, label: c.title, mixed: true, sub: c.part, href: `/grammar/${c.slug}` }))}
    activeId={ch.slug}
  />
  <a class="original" href="/grammar">Kāle's book, as he wrote it →</a>
{/snippet}

{#snippet rail()}
  <span class="label">on this page</span>
  <nav class="toc">
    {#each ch.sections as s (s.id)}
      <button class:on={s.id === here} onclick={() => go(s.id)}><Mixed text={s.title} /></button>
    {/each}
  </nav>
  <div class="block">
    <span class="label">in Kāle</span>
    <p class="covers">
      This chapter rewrites Kāle § {spans(ch.kale)}.
      <a href={kaleHref(String(ch.kale[0]))}>Read the original →</a>
    </p>
  </div>
  <div class="block">
    <span class="label">the tables</span>
    <p class="covers">
      Derived by <a href="/about#credits">vidyut-prakriya</a>, not typed. Shading marks the stem a
      cell takes: <span class="key g-s">strong</span> <span class="key">middle</span>
      <span class="key g-w">weak</span>. A table marked <em>typed</em> is one vidyut does not yet
      derive correctly; its forms were checked against Kāle.
    </p>
  </div>
{/snippet}

<Shelf left={shelfLeft} />

<Shell {spine} {rail} sheets bind:spineOpen bind:railOpen spineWidth="220px">
  {#if backTo}<a class="backto" href={backTo.href}>← back to {backTo.label}</a>{/if}
  <header class="ch-head">
    <span class="ch-kicker">{ch.part} · rewritten from Kāle § {spans(ch.kale)}</span>
    <h1>{ch.title}</h1>
  </header>

  {#if ch.intro}
    <RuleBody text={ch.intro} knownSutraIds={book.knownSutraIds} fid="intro" refHref={kaleHref} />
  {/if}

  {#each ch.sections as s (s.id)}
    <section class="gsec" id={s.id}>
      <h2><Mixed text={s.title} /></h2>
      <RuleBody text={s.body} knownSutraIds={book.knownSutraIds} fid={s.id} refHref={kaleHref} />
    </section>
  {/each}
</Shell>

<style>
  .muted {
    color: var(--muted);
  }
  .sep {
    color: var(--rule-2);
  }
  .here {
    color: var(--ink);
  }
  .original {
    display: block;
    margin-top: 18px;
    padding-top: 10px;
    border-top: 1px solid var(--rule);
    font-size: 13px;
    color: var(--muted);
    text-decoration: none;
  }
  .original:hover {
    color: var(--accent);
  }
  .ch-head {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-bottom: 10px;
  }
  .ch-kicker {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--quiet);
  }
  .ch-head h1 {
    margin: 0;
    font-size: 30px;
    font-weight: 600;
  }
  .gsec {
    padding-top: 18px;
    border-top: 1px solid var(--rule-2);
    margin-top: 18px;
    scroll-margin-top: 120px;
  }
  .gsec h2 {
    margin: 0 0 12px;
    font-size: 23px;
    font-weight: 600;
    line-height: 1.2;
  }
  .toc {
    display: flex;
    flex-direction: column;
    margin-bottom: 18px;
  }
  .toc button {
    background: none;
    border: none;
    border-left: 2px solid transparent;
    text-align: left;
    padding: 4px 0 4px 8px;
    font: 400 13px/1.35 var(--font-serif);
    color: var(--muted);
    cursor: pointer;
  }
  .toc button.on {
    border-left-color: var(--accent);
    color: var(--ink);
  }
  .toc button:hover {
    color: var(--accent);
  }
  .block {
    border-top: 1px solid var(--rule);
    padding-top: 12px;
    margin-top: 12px;
  }
  .covers {
    margin: 6px 0 0;
    font-size: 13px;
    line-height: 1.55;
    color: var(--ink-2);
  }
  .covers a {
    color: var(--ink-2);
  }
  .covers a:hover {
    color: var(--accent);
  }
  .key {
    font: 400 11px/1.6 var(--font-mono);
    padding: 0 0.35em;
    border: 1px solid var(--rule-2);
  }
  .key.g-s {
    background: color-mix(in srgb, var(--accent) 13%, transparent);
  }
  .key.g-w {
    background: color-mix(in srgb, var(--accent-ref) 10%, transparent);
  }
  /* as on Kāle's pages: the way back stays under the shelf while you read */
  .backto {
    position: sticky;
    top: calc(var(--sticky-rail) + 8px);
    z-index: 5;
    display: block;
    width: fit-content;
    margin-bottom: 12px;
    padding: 4px 10px;
    border: 1px solid var(--rule-2);
    border-radius: 999px;
    background: var(--paper, #fff);
    font: 400 12px/1.4 var(--font-mono);
    color: var(--accent);
    text-decoration: none;
  }
  .backto:hover {
    border-color: var(--accent);
  }
</style>
