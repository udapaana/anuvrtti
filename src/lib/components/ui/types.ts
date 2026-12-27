import type { Script } from '$lib/transliteration';

/*
  Shared shapes for the UI kit. They live outside the components so a page can
  type its data without importing a .svelte file for a type alone.

  Anything Sanskrit carries a `script` — the script it is AUTHORED in, not the
  one it is displayed in. The kit renders those strings through <Sanskrit>,
  which transliterates to whatever the reader has chosen. A string with no
  `script` is rendered verbatim: English, a mono label, a numeral.
*/

/** One place in an ordered list: a reader chapter, a lesson, a path category. */
export type SpineItem = {
  /** a Sanskrit line under the label: what the chapter holds */
  note?: string;
  id: string;
  /** The Devanagari or primary label. */
  label: string;
  /** Source script of `label`, when it is Sanskrit. */
  script?: Script;
  /**
   * The label is English with Devanagari in it ("Stems in अ and आ"): the
   * Devanagari follows the script toggle, the English stays as it is.
   */
  mixed?: boolean;
  /** The gloss under it. */
  sub?: string;
  /** A count shown beside the gloss. */
  count?: number;
  /** How far through it the reader is, e.g. "12/40" — shown after the gloss. */
  progress?: string;
  /** How far it is nested under the item above it (a story within a story). */
  depth?: number;
  /** Marks the item complete — takes the done accent. */
  done?: boolean;
  href?: string;
  /**
   * A second action on the same row, alongside the item's own — e.g. a
   * source's "read it all" link to the whole text its excerpt sits beside.
   */
  extra?: { label: string; href: string };
};

/** One cell of a paradigm or matrix. */
export type Cell = {
  /** In the reader's table: whether the form has been seen by this reading. */
  seen?: boolean;
  text: string;
  /** Attested / reachable cells are clickable and take the accent. */
  live?: boolean;
  title?: string;
};

/** One option of a segmented control. */
export type Segment = {
  id: string;
  label: string;
  /** Source script of `label`, when it is Sanskrit. */
  script?: Script;
  title?: string;
};
