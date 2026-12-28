<script lang="ts">
  import Head from '$lib/components/Head.svelte';
  import { shivaSutras, commonPratyaharas, expandPratyahara, lookupPratyaharaCanonical, getAllPratyaharaSounds, type Pratyahara } from '$lib/pratyahara';
  import { transliterate } from '$lib/transliteration';
  import Sanskrit from '$lib/components/Sanskrit.svelte';
  import Shell from '$lib/components/ui/Shell.svelte';
  import Shelf from '$lib/components/ui/Shelf.svelte';
  import ToolRow from '../ToolRow.svelte';

  interface Interpretation {
    sounds: string[];
    sutraIndex: number;
    startIdx: number;
    endIdx: number;
  }

  let selectedPratyahara = $state<Pratyahara | null>(null);
  let customInput = $state('');
  let interpretations = $state<Interpretation[]>([]);
  let customError = $state('');
  let normalizedInput = $state('');

  function selectPratyahara(p: Pratyahara) {
    selectedPratyahara = p;
    customInput = p.name;
    normalizedInput = p.name;
    customError = '';
    // Use precomputed lookup for accurate indices
    const results = getAllPratyaharaSounds(p.name);
    if (results) {
      interpretations = results;
    } else {
      interpretations = [{ sounds: p.sounds, sutraIndex: 0, startIdx: 0, endIdx: p.sounds.length - 1 }];
    }
  }

  async function handleCustomInput() {
    if (!customInput.trim()) {
      interpretations = [];
      customError = '';
      normalizedInput = '';
      selectedPratyahara = null;
      return;
    }

    const input = customInput.trim();

    // Try precomputed canonical lookup first
    const canonicalName = lookupPratyaharaCanonical(input);
    if (canonicalName) {
      const results = getAllPratyaharaSounds(canonicalName);
      if (results && results.length > 0) {
        normalizedInput = canonicalName;
        interpretations = results;
        customError = '';
        selectedPratyahara = commonPratyaharas.find(p => p.name === canonicalName) || null;
        return;
      }
    }

    // Fallback: try direct expansion
    let result = expandPratyahara(input);
    if (result) {
      normalizedInput = input;
      interpretations = [{ sounds: result, sutraIndex: 0, startIdx: 0, endIdx: result.length - 1 }];
      customError = '';
      selectedPratyahara = null;
      return;
    }

    // Try transliterating from various romanization schemes
    const schemes = ['iast', 'slp1', 'hk', 'itrans', 'velthuis'] as const;
    for (const scheme of schemes) {
      try {
        const devaInput = await transliterate(input, scheme, 'devanagari');
        const results = getAllPratyaharaSounds(devaInput);
        if (results && results.length > 0) {
          normalizedInput = devaInput;
          interpretations = results;
          customError = '';
          selectedPratyahara = null;
          return;
        }
      } catch {
        // Try next scheme
      }
    }

    // Nothing worked
    interpretations = [];
    normalizedInput = '';
    customError = 'This is not a pratyāhāra. Try ac, hal, aN, ik, ec, yaR or Sal.';
  }

  // Check if a sound at given index is within any interpretation's range
  function isHighlighted(soundIdx: number): boolean {
    return interpretations.some(i => soundIdx >= i.startIdx && soundIdx <= i.endIdx);
  }

  // Check if this position is a start point for any interpretation
  function isStartPoint(soundIdx: number): boolean {
    return interpretations.some(i => i.startIdx === soundIdx);
  }

  // Check if this position is an end point for any interpretation
  function isEndPoint(soundIdx: number): boolean {
    return interpretations.some(i => i.endIdx === soundIdx);
  }

  // Get the global index of a sound within a sutra
  function getSoundGlobalIndex(sutraIndex: number, soundIndexInSutra: number): number {
    let idx = 0;
    for (let i = 0; i < sutraIndex - 1; i++) {
      idx += shivaSutras[i].sounds.length;
    }
    return idx + soundIndexInSutra;
  }
</script>

<Head title="प्रत्याहार · pratyāhāras and the śiva-sūtras | anuvrtti" description="The fourteen śiva-sūtras, and the run of sounds that each pratyāhāra names." />

{#snippet shelfLeft()}
  <ToolRow current="pratyahara" />
{/snippet}

{#snippet shelfRight()}
  <span>14 śiva-sūtras</span>
{/snippet}

<Shelf left={shelfLeft} right={shelfRight} />

<Shell columnMax="1100px">
  <header class="head">
    <h1><Sanskrit text="प्रत्याहार" /></h1>
    <p>
      The fourteen śiva-sūtras. A pratyāhāra names the run of sounds from a letter to a marker.
    </p>
  </header>

  <div class="grid lg:grid-cols-2 gap-8">
    <!-- Shiva Sutras -->
    <div>
      <h2 class="text-lg font-medium mb-4">Shiva Sutras (Maheshvara Sutras)</h2>
      <div class="bg-white rounded border border-stone-200 divide-y divide-stone-100">
        {#each shivaSutras as sutra}
          <div class="p-3 flex items-center gap-4">
            <span class="text-stone-400 font-mono text-sm w-6">{sutra.index}</span>
            <div class="flex-1 flex items-center gap-1 flex-wrap">
              {#each sutra.sounds as sound, soundIdx}
                {@const globalIdx = getSoundGlobalIndex(sutra.index, soundIdx)}
                {@const highlighted = isHighlighted(globalIdx)}
                {@const isStart = isStartPoint(globalIdx)}
                {@const isEnd = isEndPoint(globalIdx)}
                <span
                  class="text-xl px-3 py-1 transition-colors {highlighted ? 'text-indigo-700' : ''}"
                  class:sound-start={isStart && !isEnd}
                  class:sound-end={isEnd && !isStart}
                  class:sound-both={isStart && isEnd}
                  class:sound-middle={highlighted && !isStart && !isEnd}
                >
                  <Sanskrit text={sound} />
                </span>
              {/each}
              <span class="text-xl text-red-600 font-medium px-1">
                <Sanskrit text={sutra.marker} />
              </span>
            </div>
          </div>
        {/each}
      </div>
      <p class="mt-3 text-sm text-stone-500">
        The <span class="text-red-600">red markers</span> (<Sanskrit text="इत्" />) are not pronounced but mark the ends of the pratyāhāras.
      </p>
    </div>

    <!-- Pratyahara Input -->
    <div>
      <h2 class="text-lg font-medium mb-4">Expand a pratyāhāra</h2>

      <div class="mb-6">
        <input
          type="text"
          bind:value={customInput}
          oninput={handleCustomInput}
          placeholder="a pratyāhāra, such as ac, hal or yaR"
          class="w-full px-3 py-2 text-lg border border-stone-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <p class="mt-2 text-xs text-stone-400">
          Accepts Devanagari, IAST, SLP1, Harvard-Kyoto, ITRANS
        </p>
        {#if customError}
          <p class="mt-1 text-sm text-red-500">{customError}</p>
        {/if}
      </div>

      <h3 class="text-md font-medium mb-3">Common pratyāhāras</h3>
      <table class="pratyahara-table">
        <tbody>
          {#each commonPratyaharas as p}
            <tr
              class="pratyahara-row"
              class:selected={selectedPratyahara?.name === p.name}
              onclick={() => selectPratyahara(p)}
            >
              <td class="pratyahara-name"><Sanskrit text={p.name} /></td>
              <td class="pratyahara-desc">{p.description}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</Shell>

<style>
  .head {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .head h1 {
    margin: 0;
    font-family: var(--font-deva);
    font-size: 27px;
    font-weight: 600;
  }
  .head p {
    margin: 0;
    font-size: 15px;
    color: var(--muted);
    font-style: italic;
    max-width: 62ch;
  }

  /* Start point: right-pointing arrow shape (green) */
  .sound-start {
    background: linear-gradient(135deg, var(--accent-ok) 0%, var(--accent-ok) 50%, var(--sunken) 50%, var(--sunken) 100%);
    background-size: 8px 100%;
    background-repeat: no-repeat;
    background-position: left;
    background-color: var(--sunken);
    padding-left: 0.75rem;
    border-radius: 3px;
  }

  /* End point: left-pointing arrow shape (red) */
  .sound-end {
    background: linear-gradient(45deg, var(--rule-2) 0%, var(--rule-2) 50%, var(--ink) 50%, var(--ink) 100%);
    background-size: 8px 100%;
    background-repeat: no-repeat;
    background-position: right;
    background-color: var(--rule-2);
    padding-right: 0.75rem;
    border-radius: 3px;
  }

  /* Both start and end: diamond-ish shape */
  .sound-both {
    background: linear-gradient(135deg, var(--accent-ok) 0%, var(--accent-ok) 50%, var(--sunken) 50%, var(--sunken) 100%),
                linear-gradient(45deg, var(--sunken) 0%, var(--sunken) 50%, var(--ink) 50%, var(--ink) 100%);
    background-size: 8px 100%, 8px 100%;
    background-repeat: no-repeat, no-repeat;
    background-position: left, right;
    background-color: var(--sunken);
    padding-left: 0.75rem;
    padding-right: 0.75rem;
    border-radius: 3px;
  }

  /* Middle highlighted sounds */
  .sound-middle {
    background-color: var(--sunken);
    border-radius: 3px;
  }

  /* Pratyahara table */
  .pratyahara-table {
    width: 100%;
    border-collapse: collapse;
    border: 1px solid var(--rule-2);
    border-radius: 0.375rem;
    overflow: hidden;
  }

  .pratyahara-row {
    cursor: pointer;
    transition: background 0.1s;
  }

  .pratyahara-row:hover {
    background: var(--rule);
  }

  .pratyahara-row.selected {
    background: var(--sunken);
  }

  .pratyahara-row:not(:last-child) td {
    border-bottom: 1px solid var(--rule);
  }

  .pratyahara-name {
    padding: 0.5rem 0.75rem;
    font-size: 1.125rem;
    font-weight: 500;
    white-space: nowrap;
    width: 1%;
  }

  .pratyahara-desc {
    padding: 0.5rem 0.75rem;
    font-size: 0.8125rem;
    color: var(--muted);
  }
</style>
