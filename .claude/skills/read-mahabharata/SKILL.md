---
name: read-mahabharata
description: Read the next batch of the whole Mahābhārata word by word — draft, first reader, second reader, taken in and pushed — parvan by parvan in order, one batch a round. Use when a scheduled round fires, or when asked to go on with the parvans.
---

# Reading the Mahābhārata, a batch a round

The eighteen parvans are read in order; the Sauptika and the Strī were read first.
A round reads two batches of about 4,000 words, side by side, each twice, and ends. Rounds
are spaced so as not to use up the owner's allowance: never start a third batch in a
round, and never run two rounds at once. If an agent stops because a usage limit was reached, end the
round; the next one takes it up where it stands.

Everything but the reading is `scripts/read-round.ts`. Output costs more than input:
write nothing the script or an agent does not need, and read neither the drafts nor the
readings yourself.

## Before a round: the owner's allowance

Call `get_session` with no session id and read `external_metadata.rate_limit_info`. Go on
only if `status` is `allowed` and `isUsingOverage` is false. On a warning, a refusal or
overage, start nothing, say so once, and give the time in `resetsAt` (Unix seconds). It
says only whether the limit is near, not how much is left.

## A round

`W` is a working directory in the scratchpad; `$W/trailer.txt` holds the commit's
attribution lines. A new container needs `npm ci` first.

1. `bun scripts/read-round.ts next $W`. It lays out two batches and prints for each the
   prompt of its reader.
2. Start those two agents, in the background, with exactly those prompts and no `model`: every reader
   is the session's own model.
3. As each is done: `bun scripts/read-round.ts take $W <batch>` (never two at a time). It applies
   the reading, counts it, records it, commits and pushes. Look over the misprints it lists:
   a mend that is not plainly right by the sense comes out of `corrections.yaml`. After a first
   reading it lays out the second and prints the prompt; start that agent at once.
4. When both batches have been taken in twice, the round is over.

If the second reader corrects more than 4 words in 100, `take` prints MANY and lays out a
third reading: start it. First readings went to a cheaper model until Ādi 30: the second reader
then corrected 3 to 7 words in 100, against 1 where the stronger model read first, and the
cheaper one wrote as much or more (the owner's decision, 27 December 2026).
The readers run at the usual effort: at low effort the first reader used two fifths fewer
tokens and caught 63 in 100 of the errors, not 86 (tried on Ādi 3–12).
The snapshot is not remade each round: it is large, and only a deploy needs it.

The second reader has Nīlakaṇṭha's notes beside the chapters (`scripts/nilakantha.ts`, from the
Chitrashala edition of 1929); the first reads from the Sanskrit alone, so that the two do not
lean on the same thing. Ādi 1–71, Sauptika and Strī were read before the notes were brought in
and are owed a pass with them: `bun scripts/read-round.ts owed $W`, then `take $W owed-<batch>`. An English translation, with his notes as the Bhāgavata's has Śrīdhara's, is to
follow later, by the `translate-text` skill.

## When a parvan is finished

Remake its snapshot (`bun scripts/snapshot-text.ts <text>`), draw 45 random verses for a
blind reader (`bun scripts/read-round.ts sample $W <text>`; `docs/AUDITING.md`), correct what it finds. Read through
`bun scripts/read-round.ts slips $W <text>`, which lists the faults that recur, such as a gloss on
the wrong pada; most of the list is sound, and the few faults in it are corrected too.

Then compare each printed word with its analysis: `bun scripts/build-texts.ts --text <text>`, and
`bun scripts/check-cut.ts <text>`. It lists the misprints a reader read past to the right word,
and the words given a pada too many or too few (a च that belongs to the next word). Look at the
verse before correcting. A corrected word goes into `corrections.yaml`; remake the snapshot,
enter the analyses with `read-text.ts apply`, and remake it again. A word accepted from the
draft has no entry in `overrides/`, and loses its reading when its spelling changes, so write its
analysis out. While this goes on, run nothing that reads all the texts.

Delete the parvan's `held.txt`: until then the build keeps it off the site. Log the parvan in
`content/texts/AUDIT-LOG.md`. Build and check in a clean clone, look at a page on a desk and
a phone screen, and deploy. Tell the owner what was read, what was measured, and what is
in doubt.

## A new parvan

`bun scripts/mahabharata-text.ts <name>`; rename `text.draft.yaml` to `text.yaml`; write `[]` to
`read.yaml`, and `its words are not all read yet` to `held.txt`; `mend-typing.ts <text> --write` (the misprints a rule can mend; read its list first);
`snapshot-text.ts` (needs `./scripts/build-vidyut-native.sh` and
`bun scripts/import-mw-gloss.ts` once in a container); `HELD=1 bun scripts/build-texts.ts`, wait for it to end;
`carry-readings.ts <text>`; `snapshot-text.ts` again. Then `run-on.ts <text>` lists the words
printed without a space; read the list, drop the compounds, `put-right.ts <text> <list> --write`
and take the snapshot once more. The draft is made once, before the readers begin. A chapter given twice in the source goes into `LEFT_OUT`.

The edition's chapter summaries have misprints of their own. One agent reads them all in a pass;
the mends go in `titles.yaml` (`'2.90': { भौमवचनम्: भीमवचनम् }`), and `text.yaml` stays as printed.

**After every `put-right.ts`, take the snapshot and run `check-stale.ts <text>`.** `put-right.ts` keeps the
old analysis, so a corrected word may still be explained as the misprint was. The check lists each
word whose analysis does not agree with its letters. A line marked `nearer` is often plain sandhi;
the real ones differ in the stem, the case or the person. Even so, read the analysis of every corrected
word: the check has missed some.

## Redrafting within a long parvan

The chapters read teach the draft of the rest. After every 15,000 words or so newly read
in a parvan, remake it: `snapshot-text.ts <text>`, `HELD=1 bun scripts/build-texts.ts`, `carry-readings.ts <text>`,
`snapshot-text.ts <text>`, one after another, in the background. A chapter read or laid out keeps
its words, so agents may go on reading; run no `take`, `next` or `owed` until it ends. Commit the result.
