# anuvrtti

SvelteKit app for learning Pāṇini's Aṣṭādhyāyī. Deploys to
anuvrtti.udapaana.in on every push to `main` — there is no staging gate, so
verify `npm run build` locally before pushing.

## Runtime

**Bun**, not npm, for scripts — it runs TypeScript natively. `npm ci` still
installs deps; the build scripts are `bun scripts/*.ts`.

## Where things live

Read **`docs/ARCHITECTURE.md`** before moving a data file or adding a build
step. Every data file is authored (`content/`), vendored (`data/`) or generated
(`static/data/`), and the tree does not yet enforce that — the doc says what is
which, and what is being moved. It also carries the migration order, so two
sessions working at once do not collide.

## The voice

Read **`docs/VOICE.md`** before writing any English for the site: plain sentences,
no figures, no cheering, nothing that gives the grammar a mind, and every
statement checked against its sentence.

## Quality

Nothing we write is deployed on its writer's word. Read *Everything else we
write* in **`docs/AUDITING.md`**: each statement is checked against its source, a
second reader reads every line, and a random sample is measured and logged.

## Working on the graded reader

Read **`docs/AUTHORING.md` first**, and **`docs/AUTHORING-PLAN.md`** for what
to write next (the backlog, and the road to whole texts). It carries the constraints, the coverage
method, and the register rules that four separate passes had to fix.

The one command:

```bash
bun run check
```

Edit `content/readings/<chapter>/<id>.yaml`, never `static/data/readings.json`
— that is generated. Each reading is its own file (`NN_name/` is the chapter,
`<id>.yaml` a bare one-item sequence beginning `- id: <id>`), so you open one
by its id with an IDE "Go to File" keystroke. `bun run build:readings` after
every edit.

`bun run check` also holds a **coverage ratchet**: `content/coverage-floors.json`
records how full each dimension currently is, and a drop fails the build — that
is what stops a broken derivation or a thinly-annotated batch from going
unnoticed. Raise the floors deliberately with `bun scripts/check-coverage.ts
--update` and commit them with the work that earned them. See *The ratchet* in
`docs/AUTHORING.md`.

A second ratchet, `content/paradigm-floors.json`, guards which paradigm cells
the corpus shows (stem class × case × number, लकार × person × number, each
pronoun). Rewriting a reading may move a form elsewhere, not drop it; `bun
scripts/check-paradigms.ts --update` records a deliberate change.

The aim is a complete reference **by example** — repetition is fine, a
contrived example is not. A cell whose only carrier is contrived (honey
addressed as हे मधु) comes out, and `--want` records it in
`content/paradigm-wanted.json`: owed, and reported until a natural example
carries it again.

Low tiers are written; **from tier 200 up, look for an attested line first**
— the source texts are committed under `data/sources/` (Ambuda's GRETIL fork,
SARIT, the condensed books' OCR; pinned in `data/texts.json`, verified by `bun
run texts`), and `bun run attested -- --form X` / `--cell` /
`--wanted` finds where an author used a form. See *Examples by example* in
`docs/AUTHORING.md`.

**Write sentences as padas, never type sandhi** (नरः गच्छति, not नरो
गच्छति): the build makes the saṃhitā with vidyut-sandhi (`scripts/lib/sandhi.ts`)
and the reader shows it from tier 80 up; `bun run check` rejects a typed sandhi
surface. See *Sandhi* in `docs/AUTHORING.md`.

`static/data/stats.json` is generated too, and committed: the four counts on
the home page's doors. The threshold must not download three corpora to print
three integers, so `bun run build:stats` reduces them at build time (it runs
inside `npm run build`). `bun run check` fails when it goes stale.

## The path

`content/path.yaml` is the order a newcomer reads in: stages, each a list of
reading ids, shown first in `/reader`. `docs/READER-PATH.md` says what the
stages are for and how their explanations are written. `segment` is still a
reading's difficulty. `bun run path` holds a stage to one new word in five.
`content/patterns.yaml` holds a line for each pattern of declension and
conjugation, shown on the first word of the path to have it; the build fails if
a new stage brings a pattern without one.

## How a word is formed

The pane of a word shows the sūtras that form it, each with the word as it then
stands (`scripts/build-formed.ts`, from vidyut's own derivation).
`content/rules-in-words.yaml` says what each sūtra does, in a line true of every
word it forms; `content/formed-indeclinables.yaml` has the indeclinables, and
`content/formation.yaml` the accounts written by hand. A word that needs a sūtra
without a line is shown without steps: `bun scripts/build-formed.ts --list`.

## Whole texts

`content/texts/<id>/` holds `text.yaml` (the text, verbatim) and
`overrides.yaml` (the author's decisions only). The annotation is vidyut's,
committed as a snapshot in `data/text-analyses/<id>/` (a file per part) because CI cannot
run the native engine: after editing either file, `bun scripts/snapshot-text.ts
<id>` (needs `./scripts/build-vidyut-native.sh` and `bun
scripts/import-mw-gloss.ts` once) and commit the snapshot with the change —
`bun run check` fails on a stale one. See *Whole texts* in
`docs/ARCHITECTURE.md`. The glosses are Monier-Williams, CC BY-SA 4.0: keep the
credit on the text page and at `/about#credits`.

A text's own translation (`translation.ours.yaml`, read with a commentary, as
the Bhāgavata's was with Śrīdhara) is made by the **`translate-text`** skill
(`.claude/skills/translate-text/`, tools in `scripts/translate/`). Its working
files go to a `claude/wip-translate-<id>` branch as they land
(`scripts/translate/wip.sh`), never only to the container's disk.

## Working on the sūtra path

Read **`docs/PATH_AUTHORING.md` first**. Check every rule and example against the
sūtra's commentary: the paths once taught many false ones, and `bun run check`
tests only that a quoted sūtra is quoted rightly (`scripts/check-path-rules.ts`)
and that the prose has none of the figures it knows.
Edit `static/content/paths/vyakarana/<folder>/path.md` directly; ignore
`docs/MARKUP_SUPPORT.md`, which documents a markup system from before this
was a SvelteKit app.

## The grammar, as prose

Two hand-edited books. Edit the source, never the generated file or the module:

- `static/data/jargon.yaml` — 1429 terms, the glossary notes. Keyed by the
  Devanagari headword (an IDE "Go to Symbol" target, `Ctrl-Shift-O → वृद्धि`);
  a headword that repeats holds a list of entries under its one key. `bun run
  build:jargon` flattens it to `static/data/jargon.json`, which `src/lib/jargon.ts`
  imports directly — no client-side parser ships. Never hand-edit the JSON.
- `static/data/systems.toml` — the systems (तिङन्त, सुबन्त, कारक, समास,
  तद्धित, कृत्): each one's axes, its values, and a one-line gloss apiece. Read
  by a thin `.ts` that only types it; edit the TOML, never the module.

Every tag in `systems.toml` is joined to `src/lib/usage/schema.ts` by exact
string match — that is how a word in the reader lights its own cell. A typo
unlights it silently rather than raising, so `bun run check` verifies them
(`bun run systems` on its own).

## The grammar, rewritten

`content/grammar/<slug>.md` rewrites Kāle a chapter at a time. Read
**`docs/GRAMMAR_AUTHORING.md`** first, after
`docs/VOICE.md`. All Sanskrit in a chapter is in Devanagari, which the build enforces.

## Other surfaces

- `/reader` — the graded reader (`src/routes/reader/+page.svelte`)
- `/balabodhini` — the primer, from `static/data/balabodhini/`
- `/ref/[id]` — per-sūtra commentary, three tiers, all 3983
- `src/lib/prakriya.ts` — vidyut-prakriya WASM wrapper. `sanadi`, `prefixes`
  and `skip_at_agama` are **required** despite reading as optional; omitting any
  of them traps the module with a bare "unreachable" and no message.

## New readings are born complete

`bun run check` gates a reading ADDED relative to `origin/main` at 100%
completeness — every word typed, every required dimension filled after
derivation (`scripts/check-new-readings.ts`). The authored kernel is small: the
`source: 'authored'` dimensions in `src/lib/usage/schema.ts`; the build derives
the rest. Modified readings are reported, not gated, so fixing one word in a
backlog file still lands. What to write next comes from `bun run exemplars
--write`; what to finish from `--fix`.

`/usage` covers every word type in the schema, checked by
`scripts/check-usage-types.ts` — add a ninth type and the build fails until the
page can show it, the same join discipline as `systems.toml`.

## The grammar engine is pinned

vidyut-prakriya decides what the corpus *means* — every लिङ्ग, विभक्ति, वचन,
पुरुष, पद and गण the reader shows — so it is pinned to a commit, in
`VIDYUT_REV` in `.github/workflows/deploy.yml`. It was not, and CI cloned HEAD
on the day of each deploy while local builds used a binary committed months
earlier: two different grammars, no diff, nothing to say so.

`./scripts/build-wasm.sh` rebuilds `static/wasm/` at that same pin, so local
matches CI. To move it: bump `VIDYUT_REV`, rerun the script, run `bun run
check`, and commit the three together. **If the baselines move, that is the
review** — an engine change that alters the corpus should be visible as one.

A bump regenerates every text snapshot, too large to read as a diff. The
text review is `bun scripts/diff-snapshots.ts`: it compares the snapshots on
disk with those at `HEAD` (`--base <ref>`) and lists only what the reader would
show differently — the shown analysis or segmentation of a pada no override
decides — grouped, plus overrides the new snapshot no longer supports.
`--accept` records the reviewed groups in `content/snapshot-reviews/`.

Where vidyut is wrong, log it in **`content/vidyut-issues.yaml`**: the input,
what it gave, what is right and by which sūtra, and the workaround. `bun
scripts/check-vidyut-issues.ts` reruns every case; after a bump, a *fixed*
entry means its workaround can go.
