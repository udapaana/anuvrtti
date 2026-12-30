# How this repository is arranged

A map, written because two things are true at once: the corpus is authored
continuously, by people and by AI sessions working in parallel, and almost
everything the app serves is *derived* from that corpus by a build. When source
and build output live in the same folder, every act of authoring rewrites
megabytes of generated JSON, and the two kinds of change become impossible to
tell apart.

This document says which files are which, what the rule is for each kind, and
what still has to move to make the rule true.

---

## The three kinds of file

Every data file in the repository is exactly one of these. If you cannot say
which, that is the bug.

### 1. Authored — `content/`

What a human or an AI session writes by hand. Prose, annotations, teaching
glosses, editorial judgement. **This is the only material that cannot be
regenerated**, and therefore the only material whose loss would matter.

Reviewed line by line. Diffed as prose. Edited from the site through a pull
request (see *Editing from the site*).

### 2. Vendored — `data/`

Third-party corpora we did not write and do not maintain: the Kāśikā, Vasu's
translation, the Dhātupāṭha. Fetched once, committed, and updated deliberately
when we choose to — never at build time, so a build never depends on someone
else's server being up.

Never hand-edited. A correction to a vendored file belongs upstream, or in an
overlay under `content/` that the build applies on top.

Two are **projections, not copies**, because their sources are far too large to
carry in a repository to read one field out of. Each has an importer that is run
deliberately — the way Ambuda's own seeders are — and the committed artefact is
the small thing it emits:

| artefact | from | via |
|---|---|---|
| `data/dhatupatha.tsv` | vidyut's dhātupāṭha | vendored whole (55 KB) |
| `data/texts.json` → `data/sources/` | source texts: Ambuda's GRETIL fork (TEI, at a fixed commit), SARIT's Kumbhakonam Mahābhārata, GRETIL's plain text kept as `archive` (a backup only: nothing reads it — every text is read from Ambuda's TEI), and the condensed books' OCR (`ocr`) | **vendored**: committed, because GRETIL is closing; the manifest pins each by sha256 and its upstream `url`. `bun run texts` verifies, `--refresh` re-downloads. Read through `scripts/lib/tei.ts`. Used by the text builders and `find-attested.ts` (which skips `ocr` and SARIT), never shipped |
| `content/texts/mahabharata-condensed/selection.json` | the verse list of *The Mahabharata Condensed in the Poet's Own Words*, matched into the Kumbhakonam TEI | `bun run mbh` emits `content/texts/mahabharata-condensed/selection.json` — committed in `content/` because, once a human corrects entries, the selection is authored |
| `data/mw-linga.tsv` | Monier-Williams, 50 MB | `scripts/import-mw.ts` |
| `data/mw/` (git-ignored) | Monier-Williams senses, csl-orig pinned by commit + sha256 (CC BY-SA 4.0) | **pinned, not vendored**: `scripts/import-mw-gloss.ts` fetches `mw.txt` and writes `gloss.tsv`. Build-time input to `analyze-text.ts` only |
| `data/vidyut/` (git-ignored) | vidyut-cheda + vidyut-kosha, native, at `VIDYUT_REV`, plus vidyut's `data-0.4.0.zip` (sha256-checked; its kosha migrated to the pin's format) | `scripts/build-vidyut-native.sh`. Machine annotation of whole texts (`scripts/analyze-text.ts`); see `docs/AUTO-ANNOTATION-EVAL.md`. Never shipped |

| `data/text-analyses/<id>/<part>.json` (committed) | vidyut's analysis of a whole text in `content/texts/<id>/`, one file per part | `scripts/snapshot-text.ts`, **local only**. A snapshot, not a cache — see *Whole texts* below |

Machine-annotation output (`static/data/analyses/`, from `analyze-text.ts`,
`analyze-samples.ts` and `eval-auto-annotation.ts`) is generated and
git-ignored; the reader reads only the whole-text snapshots above.

MW is the lexicon Ambuda seeds from, so "Ambuda's dictionary" and "MW/CDSL" are
the same corpus. **Cologne's own host is blocked from this environment** — a 403
at the agent proxy, an organisation policy denial rather than an outage — so the
importer's usage line points at the sanskrit-lexicon GitHub mirror of the
identical file. That is a standing constraint, not a transient failure.

### 3. Generated — `static/data/`, `static/content/`

Everything the build computes. **Reproducible from the other two by running
`npm run build:data`**, and therefore not worth reviewing, not worth diffing and
not committed. All of it is gitignored.

The invariant, and the way to check it:

```bash
git clean -Xfd static/data static/content && npm run build:data
```

If anything is missing afterwards, either a generator is not in the chain or the
file is not really generated. Both happened during the migration — see
*What the cold build caught*.

---

## Whole texts

See `content/texts/INGESTION-QUEUE.md` for which sources have a whole text
yet, which are queued, and why (pinned source text, scope, size risk).

A whole text (the first was Pañcatantra 1, the monkey and the wedge, since
merged into the whole Pañcatantra at `/reader/text/pancatantra`) is annotated by
vidyut, not by hand; the author's overrides follow `content/texts/OVERRIDES.md`.
Three files, one of each kind, and one generated payload:

| file | kind | what |
|---|---|---|
| `content/texts/<id>/text.yaml` | authored | the text verbatim: sections in order, Devanagari saṃhitā, GRETIL's IAST line kept for audit |
| `content/texts/<id>/overrides.yaml` | authored | the author's decisions **only**: a corrected segmentation (`split`, compound members marked `member`), a chosen or supplied analysis (`fix`), a gloss in context, notes. Keyed by section id + surface word, so regenerating keeps them |
| `data/text-analyses/<id>/<part>.json` | snapshot (committed), one file per part | what vidyut said: every word's padas, every analysis the kosha holds (one line each), vidyut's own pick, the kosha's entries for every pada an author split out, and MW's entry for every lemma any of it names |
| `static/data/texts/` | generated | `build-texts.ts` (in `build:data`): snapshot + overrides → the reader's payload, with a paradigm for each inflected word from the committed vidyut-prakriya WASM. `index.json` lists the texts; each text is `<id>/index.json` (metadata and parts) and `<id>/<part>.json` (a part's sections and only the paradigms they light). The reader loads one part at a time; downloads come in three sizes (text, part, section) |
| *parts* | authored rule | `partsOf` in `scripts/lib/texts.ts`: `parts:` in `text.yaml` if given, else one part per section-id prefix (a vallī, a sarga), else the whole text. `part_label:` names them. The same parts split the snapshot, so no committed file grows with the text |

**A text held back.** A text with a `held.txt` (one line: why) is committed and
checked like any other, but the build leaves it off the site. `HELD=1 bun
scripts/build-texts.ts` writes it too, for `carry-readings.ts` and `check-cut.ts`,
which read the built text. Delete the file to publish the text.

**A text too long to begin by hand: the Mahābhārata.** `scripts/mahabharata-text.ts`
makes each parvan of the Kumbhakonam edition a text of its own, with the section
ids `mahabharata-condensed` uses, so that the condensed text is a filter on it:
`scripts/condense-mahabharata.ts` copies its text, corrections and words from the
parvans, `translation.ours.yaml` names them, and `bun run check` fails if a copy is
behind. After mending a parvan, run it, and remake the condensed snapshot.
Three things differ from a short text:

- *Its snapshot is pooled* (`snapshot: pooled` in `text.yaml`): `pool.json` holds
  each form's analyses once, and a part's file only names them. The Sauptikaparvan
  takes 6 MB so, and would take 17 MB.
- *Its words come drafted.* `scripts/carry-readings.ts` learns from the texts an
  author has read how each word is cut and analysed, and reads the new text by
  that. `data/carried/<id>.json` lies under the overrides; an override always wins.
  `--eval` scores it: the condensed Mahābhārata, read by the Rāmāyaṇa and the
  Bhāgavata alone, comes out as its author has it in three words of four, where
  vidyut alone has three of five. Make it once, before the authors begin.
- *A part is a draft until an author has read it.* `content/texts/<id>/read.yaml`
  lists the parts read. The page of any other says that its words are unchecked, and
  `bun run check` does not hold it to the gate. How an author reads one:
  `docs/READING-A-TEXT.md`.

**Why the snapshot is committed rather than built in CI.** The two options
were (a) commit vidyut's output and check it for staleness, as
`static/data/stats.json` once was, or (b) give CI the native build: a Rust
compile of vidyut-cheda + kosha at the pin (~1 min warm, several cold) and a
32 MB data download on every deploy. (a), because:

- **The engine's output is the thing to review.** CLAUDE.md already says an
  engine move that alters the corpus "should be visible as one". Built in CI,
  a `VIDYUT_REV` bump would silently change what every text says; committed,
  it is a diff — one line per alternative, ~1,300 lines for this tale — that
  shows exactly which words moved, next to the overrides that may now be moot.
- **No new network dependency at deploy.** The 32 MB release zip and the 50 MB
  MW source come from GitHub; the deploy should not fail when they are slow.
- **Size is small.** ~285 KB for a 59-word tale is dominated by the
  alternatives list (up to 116 analyses for ये); it grows linearly, ~5 KB a word.
  A long text (Nala, ~1,000 ślokas) would be ~40 MB and would want the
  alternatives trimmed to the top few — revisit then.

The cost of (a) is that the snapshot can go stale, so `bun run check` holds a
**freshness gate** (`scripts/check-texts.ts`): the snapshot records hashes of
what it was computed from — the text, `VIDYUT_REV`, `analyze-text.ts`, the
cheda patch, the MW pin — and fails when any has moved, or when an override
names a lemma or splits out a pada the snapshot never looked up. The fix is
always `bun scripts/snapshot-text.ts <id>` (it needs
`./scripts/build-vidyut-native.sh` and `bun scripts/import-mw-gloss.ts` once)
and committing the result. Where the engine exists, `snapshot-text.ts --check`
regenerates and diffs in full.

**The `text` gate**, in the same script: every word segmented, every pada
analysed (vidyut or override), every lemma glossed — MW's entry, or the
author's gloss where MW has none; every override names a real word. Notes are
not required.

**Licences.** The glosses are Monier-Williams as digitised by CDSL, **CC BY-SA
4.0**. They ship in `static/data/texts/`, so the text page carries the
attribution in its footer, `/about#credits` names MW, CDSL and the licence, and
says the adaptation and the author's glosses are shared under the same licence.
The GRETIL text is CC BY-NC-SA 4.0 and is credited the same way.

---

## What the cold build caught

The rule is enforced now, but it took a cold build to find where the inventory
was wrong. Both errors were mine, and both were the same mistake — reading a
path constant in a script and assuming it was a write:

- **`vocabulary.json` is authored, not generated.** build-quiz *reads* it for
  gender hints and never writes it; the 42-entry lexicon is hand-maintained
  source. Ignoring it would have silently deleted it.
- **The three dukrnkarane payloads are vendored, not generated.**
  `build-dukrnkarane.ts` reads a checkout of a *separate repository*
  (`$DUKR_SRC`) and, when it is absent, skips with a notice and keeps the
  committed payload. On a clean CI machine that repository does not exist, so
  ignoring `dukrnkarane.json` would have shipped a grammar door with 988 rules
  replaced by nothing — which is exactly what the first cold build printed:
  `stats.json` said `0 rules`.

Also removed: `layered_commentary.json`, 6.5 MB, referenced nowhere in `src/`
and read only by the one-shot script that already split it into the per-sūtra
TOMLs which are now the source.

### Generated — gitignored (4,002 files, 28.7 MB removed from git)

| file | written by |
|---|---|
| `readings.json`, `usage.json`, `quiz-cells.json`, `tin-forms.json` | `build-readings.ts`, `build-quiz.ts` |
| `sutras.json` | `build-sutras.ts` |
| `sutra-refs/` (3,984 files), `readings-by-sutra.json` | `build-sutra-refs.ts` |
| `balabodhini.json` | `build-balabodhini.ts` |
| `formed.json` | `build-formed.ts`: how each word of the reader is formed, for its pane. vidyut gives the steps; `content/rules-in-words.yaml` says in a line what each sūtra does, and `content/formed-indeclinables.yaml` has the words that are not declined. Accounts written by hand are in `content/formation.yaml` |
| `grammar.json`, `grammar-index.json` | `build-grammar.ts` (from `content/grammar/`) |
| `jargon.json` | `build-jargon.ts` |
| `dhatu-map.json` | `build-dhatu-map.ts` |
| `stats.json` | `build-stats.ts` |
| `static/sitemap.xml` | `build-sitemap.ts` — every page's address, for search engines; a new page must be listed there or left out by name |
| `paths-index.json`, `sutra-paths.json` | `build-path-index.ts` |
| `commentary-index.json`, `layered_commentary.json` | `generate-commentary-index.ts` |

### Authored, but living in the generated tree

`static/data/jargon.yaml` · `static/data/systems.toml` ·
`static/data/vocabulary.toml` · `static/data/commentary/*.toml` (3,983) ·
`static/data/passages/` · `static/data/balabodhini/` ·
`static/content/paths/` · `static/content/sensitive-notes/`

These are hand-written and irreplaceable, and they sit in a directory whose name
says "static asset". `content/readings/` is the only authored tree already in
the right place.

### Vendored — still committed

`kashika.json` · `kashika_english.json` · `vartika.json` ·
`vasu_english.json` · `vasu_english_summary.json` · `vasu_rewritten.json` ·
`dukrnkarane.json` · `dukrnkarane-by-sutra.json` · `sutrartha_english.json`

`data/dhatupatha.tsv` and `data/mw-linga.tsv` are the only ones in the right
directory. Moving the rest to
`data/` is tidying, not correctness, and is deferred: five of these trees are
also **fetched by the browser at runtime** (`/data/commentary`, `/data/passages`,
`/data/balabodhini`, `/content/paths`, `/content/sensitive-notes`), so moving
them out of `static/` requires a staging step that copies them back in. Worth
doing, but it buys clarity rather than the diff and conflict relief that
gitignoring the generated files already bought.

---

## Why this costs something

Measured on real commits from an authoring session, one new reading is:

```
content/readings/…/rd088.yaml     133 +++++      what was actually written
static/data/readings.json         575 +++++--    generated
static/data/usage.json              2 +-         generated — 1.36 MB, minified,
static/data/quiz-cells.json         2 +-         so this is the WHOLE file
```

Three consequences:

1. **The review is unreadable.** Nobody reads 575 lines of JSON, so the diff
   that is supposed to be inspected is skipped, and the artefacts are committed
   unexamined — which defeats the reason they were committed.
2. **Parallel authoring conflicts every time.** `usage.json` and
   `quiz-cells.json` are minified to one line. Two sessions adding two different
   readings produce two whole-file rewrites of the same line: a guaranteed
   conflict on a file neither session actually edited.
3. **Staleness needs guarding.** Three `--check` gates exist in `bun run check`
   (`build-stats`, `build-sutras`, `build-sutra-refs`) solely because generated
   files are committed and can drift from their source. All three become
   unnecessary the moment they are not. The other two hard checks —
   `check-sutra-count.ts` and `check-systems.ts` — validate a constant and a
   join against the schema, and stay.

CI already runs the full build on every push to `main`
(`.github/workflows/deploy.yml`, with Bun and Rust), so nothing about the deploy
depends on those files being in git.

---

## What replaces the diff as a review step

`docs/AUTHORING.md` currently says, deliberately:

> rebuild them deliberately, inspect the diff, commit it with the reading that
> caused it

The intent is right and worth keeping: **derived data is where a mis-annotation
becomes visible.** A wrong विभक्ति is invisible in the YAML and obvious in the
grid.

But the value is in the *semantic* diff, not the JSON one. What a reviewer wants
is:

```
rd089  +12 cells in the बाल paradigm · 2 new roots (त्यज्, पूज्)
       3 words untyped · 1 new सूत्र cited (2.3.36)
```

So the JSON leaves git and a generated **change report** takes over the job:
small, legible, committed with the reading that caused it. Same intent, actually
read, and nothing to conflict on.

---

## Editing from the site

The pull-request flow already exists and is built the right way:

```ts
scope: 'read:user'                                 // identity only
Authorization: `Bearer ${env.GITHUB_APP_TOKEN}`    // a service account commits
branch = `edit/${date}-${username}-${shortHash}`
title  = `${verb}: ${titleFiles} — ${username}`
```

A reader signs in to prove who they are; a bot opens the PR and attributes them.
**The user never grants write access to the repository.** Because identity is
decoupled from repository permission, **Google works as a second provider** —
`/auth` is the chooser both edit controls now link to, and `src/lib/server/session.ts`
is the one shape both fill.

Neither provider is asked for an email. GitHub gets `read:user`, Google gets
`profile` — not `email`, and not `openid`, whose id_token carries the address
anyway. A suggestion becomes a public pull request, and an address never
collected cannot be published by accident.

Two things differ per provider and both are quiet enough to get wrong:

- **Attribution.** `@login` is a GitHub mention that resolves to a person.
  A Google display name written the same way mentions a stranger who happens to
  hold that handle, or nobody. `credit()` writes the mention for GitHub and
  plain text plus *(via Google)* otherwise.
- **Branch names.** A GitHub login is already a legal ref fragment. A display
  name is arbitrary text, and git rejects a ref containing a space or
  `~ ^ : ? * [ \` — so "Śrīnivāsa Rāmānujan" would have failed at branch
  creation with an opaque GitHub API error. `branchSlug()` reduces to ASCII, and
  falls back to `reader` for a name that legitimately reduces to nothing.

`scripts/check-session.ts` covers both, plus the promise about email, as a hard
check. Google needs `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` and
`<origin>/auth/google/callback` registered; without them `/auth/google`
redirects back saying so rather than bouncing the reader to a Google error.

Both things that blocked it are fixed.

**The allowlist names sources.** It was `['static/data/', 'static/content/']`,
wrong in both directions at once: it admitted everything the build computes, so
a reader could open a pull request against `readings.json` and have it erased by
the next build; and it covered no annotation, since those live in
`content/readings/`. It is now an explicit list of authored paths, in
`src/routes/api/suggest/paths.ts`, with `scripts/check-suggest-paths.ts` proving
25 cases — including that traversal (`content/../static/data/readings.json`) is
rejected, which a prefix test alone admits. It is a hard check.

**The reader has the control.** `build-readings.ts` stamps every reading with
its source path, because the payload knows its chapter as a slug (`karaka`) and
cannot reconstruct the directory (`01_karaka`); the build refuses to guess and
fails if a reading's id does not match its filename. The rail's ✎ sits beside
the ★ and opens a suggestion against that YAML.

Signed out, it does not go dead — it says *sign in to suggest a correction* and
sends the reader to OAuth with `returnTo` set to the reading they were on. A
reader who has just spotted a wrong tag is exactly the person worth asking, and
the ask is small: `read:user`, no repository access, the pull request opened by
a service account on their behalf.

---

## The migration, in order

Each step is independently landable and independently revertable.

1. ~~**This document.**~~ Done.
2. ~~**Gitignore the generated tree.**~~ Done. `npm run build:data` is the one
   chain, `build:quiz`, `build:commentary-index` and `build:dhatu-map` are in it
   (they were run by hand before, which is why their output had to be
   committed), and the three `--check` staleness gates are deleted — they
   guarded a problem that no longer exists. Moving the authored and vendored
   trees into `content/` and `data/` is deferred; see *Vendored*.
3. ~~**`ALLOWED_PREFIXES` → `content/`.**~~ Done — an explicit authored-paths
   list, gated by `scripts/check-suggest-paths.ts`.
4. ~~**An edit affordance in the reader rail.**~~ Done — the ✎ beside the ★,
   sign-in aware.
5. ~~**Google auth.**~~ Done, pending credentials — see *Editing from the site*.
6. **The change report**, replacing the JSON diff as the review step.

### Coordination

The other active session is authoring only — no UI, no scripts. So the sole
overlap with step 2 is the generated files, and removing them from git *ends*
that collision rather than creating one. The single sequencing constraint: that
session's in-flight commits still carry `readings.json`, so its work should land
before `static/data/` is ignored.

---

## Known-stale documents

`docs/DATA-INVENTORY.md` describes `sutras.json` in the old ashtadhyayi.com
record shape (`i`, `a`, `p`, `s`, `e`, `ss`, `an`, `pc`). That file is now
generated by `build-sutras.ts` in the parsed `Sutra` shape — `id`, `numericId`,
`text`, `textRoman`, `anuvrtti`, `padaCcheda`. The inventory needs rewriting
against what the build actually emits, and is a good candidate for being
generated rather than written.
