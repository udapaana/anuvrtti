<script lang="ts">
  /*
    A page's name and one line about it: the browser's tab, a search result,
    and the card shown where a link is shared. Nothing here is on the page.
  */
  let { title, description }: { title: string; description?: string } = $props();

  /** the line without our markup, cut at a word if it is long */
  const plain = $derived.by(() => {
    const s = (description ?? '').replace(/@\w*\[([^\]]*)\]/g, '$1').replace(/\*\*|`|\[\[|\]\]/g, '').replace(/\s*।\s*/g, '. ').replace(/\s+/g, ' ').trim();
    return s.length <= 200 ? s : s.slice(0, 199).replace(/\s+\S*$/, '').replace(/[,;:]$/, '') + '…';
  });
</script>

<svelte:head>
  <title>{title}</title>
  <meta property="og:site_name" content="anuvrtti" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content={title} />
  {#if plain}
    <meta name="description" content={plain} />
    <meta property="og:description" content={plain} />
  {/if}
</svelte:head>
