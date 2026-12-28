---
name: translate-text
description: Make the site's own English translation of a whole text, read with a traditional commentary, as the Bhāgavata was made with Śrīdhara Svāmin — pilot one part, then draft and verify every part with agents. Use when asked to translate a text in content/texts/, to replace a borrowed translation with our own, or to give another text "the Bhāgavata's feel".
user-invocable: true
allowed-tools:
  - Read
  - Edit
  - Write
  - Bash
  - Grep
  - WebFetch
  - WebSearch
  - Workflow
---

# Translating a whole text

The Bhāgavata's translation (`content/texts/bhagavata/translation.ours.yaml`)
is the model: 15,386 sections, close to the Sanskrit, brackets for what the
Sanskrit lacks, and notes that give the commentator where he settles a
question. This is how it was made, so that another text can be made to read
the same way.

The tools are in `scripts/translate/`; the templates are beside this file.
Working files live in `work/translate/<id>/` (git-ignored):

| file | what | made by |
|---|---|---|
| `verses/<part>.txt` | our Sanskrit, a section a line | `verses.ts` |
| `parts.json` | each part's id, title, size | `verses.ts` |
| `slices/<part>.txt` | the commentary's OCR for that part | `align.ts` |
| `align.json` | where each part starts in the OCR, and how sure | `align.ts` |
| `brief.md` | what every drafter reads | you, from `brief.md` here |
| `out/<part>.yaml` | the translation, part by part | the agents |
| `reports/` | the verifiers' reports, kept | you, from the workflow's result |
| `header.yaml` | the comment and `source:` block of the final file | you |

## Never leave work only on this disk

A container can be reclaimed at any time, and everything untracked goes with
it; the Mahābhārata's translation was lost that way. After every step below
that writes into `work/`, and after every batch of agents lands, run

```bash
scripts/translate/wip.sh <id> "wip: <what landed>"
```

It pushes `work/translate/<id>/` to `claude/wip-translate-<id>` without
touching your branch or index. Its header says how to recover the files in a
fresh container. Never merge that branch; the finished translation is
committed on the working branch by itself.

## 1. Choose the commentary

Ask the user; do not choose alone. It must be public domain or openly
licensed, in a scan someone may lawfully share (archive.org, the Digital
Library of India). Never a pirated scan of a copyrighted edition, however
easy to find. Prefer the commentary the tradition reads the text with
(Śrīdhara for the Bhāgavata, Śaṅkara for an Upaniṣad, Nīlakaṇṭha for the
Mahābhārata, Govindarāja or Kataka for the Rāmāyaṇa), in an edition whose
verse text is close to ours.

Note what the edition's footnotes are: the editor's, or quotations of other
commentators. The brief must name them, or the drafters will credit the
footnotes to the commentator.

## 2. Pin the OCR

Download the scan's `_djvu.txt` to `data/sources/ocr/<id>-<commentator>.txt`
and add an entry to `ocr` in `data/texts.json` (id, title naming the edition
and the archive.org id, file, url, sha256). `bun run texts` verifies it.
Then

```bash
bun scripts/translate/verses.ts <id>
bun scripts/translate/align.ts <id> data/sources/ocr/<file>.txt
```

`align.ts` names every part it is unsure of. For each, open the OCR, find the
part's first verse by a distinctive word (the first verse is often the most
garbled; try the second), and rerun with `--start <part>=<line>`. Open three
or four slices at random as well and see that each begins with its part.
Snapshot.

## 3. Pilot one part

Write one part yourself, on Opus: a middle part of ordinary difficulty, 40–80
sections, with prose and speakers' lines if the text has them. Follow the
template brief as though you were the drafter. Show the user four or five
entries, with notes, and wait for their approval; change the manner, not
just the entries, if they ask. The approved part is the model the brief
points to.

## 4. Write the brief

Copy `brief.md` here to `work/translate/<id>/brief.md` and fill every
`{{…}}`:

- **TERMS** — every word the text repeats that a translator could render
  three ways, with the rendering chosen in the pilot: for the Bhāgavata,
  vraja "cattle-camp", māyā "illusion", bhakti "devotion", dharma left as
  dharma, ātman "self". Twenty to forty entries.
- **SIGLUM** — the commentator's initial: Ś. for Śrīdhara, N. for
  Nīlakaṇṭha. The reader's credit line explains it.
- **GARBLE** — how bad the OCR is, by a count: "one word in ten".
- The editor's name, and the other commentators the footnotes quote.

Leave the Voice section as it is unless the pilot changed it: it is what
makes the texts read alike.

## 5. Draft and verify

```bash
bun scripts/translate/batches.ts <id> --ways 6 > work/translate/<id>/batches.json
```

prints the parts still to do (any with an `out/` file are skipped), in
batches of about 150 sections and at most five parts, dealt into six lists.
Run `workflow.js` once per list — six Workflow calls in one message, each
with `args: {id, batches: <one list>}`. Each batch gets an Opus drafter, then
an Opus verifier that checks the draft against the Sanskrit and the
commentary and corrects it in place, and reports.

When a workflow returns, save its result to `work/translate/<id>/reports/`
and snapshot. If one dies, rerun `batches.ts`: it picks up only what is
missing. Read the reports as they come. A fault that recurs — a term rendered
two ways, a habit of bare synonym notes — goes into the brief before the next
run, and the parts already done get a correcting pass.

## 6. Merge

Write `work/translate/<id>/header.yaml`: a comment saying how the translation
was made (model it on the Bhāgavata's — commentary and edition, the pilot,
the two passes, what text and note mean, which reading wins when ours and the
commentator's differ), then

```yaml
source:
  translator: anuvrtti
  basis: <commentator, work (publisher, place, year)>
  credit: "Translated for this site from the Sanskrit, read with <…>. Words in brackets are not in the Sanskrit; a note marked <siglum> gives <commentator>'s reading."
```

Then `bun scripts/translate/merge.ts <id>`. It writes
`content/texts/<id>/translation.ours.yaml` in the text's order, and refuses if
any section is missing, foreign, doubled or empty (`--partial` writes what
there is, for a look in the reader before the end).

A condensed book drawn from the text needs no translation of its own: its
`translation.ours.yaml` is the one line `from: <id>`.

## 6a. Our Sanskrit's misprints

The two passes report where our printed Sanskrit seems wrong, and those places are corrected in
`content/texts/<id>/corrections.yaml`, a book at a time, once the book is translated:

1. `bun scripts/translate/misprints.ts <id> <book>. --add <hand list>` lists what the reports give
   and what it could not place; rerun with `--write`. Correct what is plainly a misprint, and leave
   a reading that only differs from the commentator's to the note.
2. `bun scripts/settle-corrections.ts <id> <book>.`, on the text **as built before** the
   corrections. Read the lines marked `?`: there the analysis may still be the misprint's. Read
   the verse and its translation, write the mends (its header gives the form), and rerun with
   `--mends <file>` until only sandhi is left; then `--write`.
3. `bun scripts/apply-corrections.ts <id>`, which must print no line marked `!`; then
   `bun scripts/snapshot-text.ts <id>`.
4. After the text is built, `bun scripts/check-cut.ts <id> <book>.` joins each word's padas again
   and lists the words that come out different: misprints the readers saw past, and wrong cuts.
   Look at the verse; a line of the list may only be a sandhi the script does not know. Write the
   corrections in `read-text.ts`'s notation and apply them.
5. Take out the notes that only report a misprint now corrected, and merge again.

## 7. Finish

- If the text had a borrowed translation (`translation.yaml`) that ours
  replaces, ask the user whether to remove it, with its scans and pins.
- Credit the commentary and edition on `/about` (`src/routes/about/+page.svelte`),
  beside Śrīdhara's entry.
- `bun run check`, then the build:
  `GITHUB_CLIENT_ID=x GITHUB_CLIENT_SECRET=x GITHUB_APP_TOKEN=x npm run build`
  (placeholders in the shell only, never written to `.env`).
- Open a few parts in the reader and look.
- Commit the OCR and its pin, the translation, and the credits as separate
  commits. Do not commit `work/`.
- Report to the user: the counts (sections, notes), the parts whose alignment
  needed a hand, the recurring faults the verifiers corrected, and the list of
  places where the verifiers thought **our Sanskrit** wrong (the reports'
  `sanskrit` field) — those are corrections for `content/texts/<id>/`, and
  the user decides them.
