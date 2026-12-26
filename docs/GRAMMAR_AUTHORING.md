# Writing the grammar

`content/grammar/<slug>.md` is Kāle's grammar rewritten, a chapter at a time:
reordered by topic, its tables derived by vidyut, its examples drawn from the
texts. Kāle's own book stays as he wrote it (`/grammar`), one click away.
`bun scripts/build-grammar.ts` builds and checks the chapters; `bun run check`
runs it.

`consonant-stems.md` is the model. Read it before writing another.

## The voice

Read **`docs/VOICE.md`** first. Three things are particular to a chapter:

- It opens by naming the rules and ideas it needs and why, and a section ends by
  saying what the next one is for, when that is not obvious.
- A definition is set off (`**Definition.**`), and the term defined is in italics.
- The reader is given work: "The reader should check each row against the rules."

The build rejects a romanized letter (ā, ś, ṭ, …) anywhere in a chapter. Kāle's
name is the one exception: it is English. The check cannot see plain-ASCII
romanization ("the a", "bh"), so watch for that yourself. The page transliterates
any run of Devanagari in the prose, in headings and in the rail; `@deva[…]` still
works, but plain Devanagari is preferred.

## The tables

`paradigm`, `forms` and `grades` blocks (nouns) and `conjugation` and
`verbforms` blocks (verbs) are derived by vidyut-prakriya; the header of
`scripts/build-grammar.ts` gives their syntax, and a root's spelling for the
engine is in `static/data/dhatu-map.json`. Copy it from there, never from
memory: a guessed spelling (`o~vraScU~` for `o~vrascU~`) derives a different
root, and its forms look like the engine's errors. An entry with a third
member is in an अन्तर्गण, which the dhatu must carry as `antargana`. A stem
vidyut gets wrong may be typed (`forms:` on a paradigm, `at:` on a row of a
`forms` block), with `from:` naming the Kāle section the forms were checked
against; the page marks it typed. Log the engine's error in
`content/vidyut-issues.yaml`, and derive the table again when a pin bump fixes
it.
