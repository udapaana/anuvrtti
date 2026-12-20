<script lang="ts">
  /*
    A line of English with Sanskrit in it — a heading such as "Stems in स् and
    र्". The Devanagari runs follow the script toggle; the English is left as
    it is. The same runs RuleBody finds in the prose.
  */
  import Sanskrit from '$lib/components/Sanskrit.svelte';
  let { text }: { text: string } = $props();
  const RUN = /([\u0900-\u097F\u200C\u200D]+(?: [\u0900-\u097F\u200C\u200D]+)*)/;
  let parts = $derived(text.split(RUN));
</script>

{#each parts as p, i (i)}{#if i % 2}<Sanskrit text={p} />{:else}{p}{/if}{/each}
