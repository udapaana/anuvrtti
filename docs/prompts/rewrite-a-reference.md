# Prompt: rewrite a reference work for learners

Fill in the braces. Everything else stands as written.

---

We are rewriting **{the source work}** as a book for learners of **{the
subject}**. The source stays as its author wrote it, one link away. The
rewrite reorders it by topic, explains it plainly, and checks it against
**{the authority: an engine, a dataset, a corpus, a standard}**. Read the
whole source before planning.

## What to make

1. **An outline first.** Divide the subject into parts and chapters by
   topic, in the order a learner needs them: nothing used before it is
   introduced. Map every section of the source to the chapter that covers
   it. A section that maps to no chapter is a gap; fill it or say why it
   is left out. The build should check this map: an uncovered section or a
   reference to one that does not exist fails.
2. **One model chapter.** Write it, review it with me, and revise it until
   it is right. It sets the voice, the length and the markup. Every later
   chapter is written against it.
3. **The rest, in waves.** Group the chapters by part. Give each writer
   the model chapter, the voice rules and its slice of the source. After
   each wave, one reviewer reads the wave whole for cohesion: terms used in
   one sense, cross-references that resolve, nothing explained twice or
   not at all. Commit each wave separately.

## Facts are derived, not typed

- Every table, example output or computed value comes from {the authority},
  generated at build time. Do not type what can be derived.
- Where the authority is wrong, type the correct value, mark it on the page
  as typed, cite where it was checked, and log the error in a file with the
  input, what came back, what is right and why. A check reruns every logged
  case, so a fix upstream shows up as one.
- Copy identifiers (names, codes, spellings the authority expects) from its
  own data, never from memory. A guessed identifier gives a different answer,
  and that answer looks like the authority's mistake.
- Examples come from real use ({the primary texts, real code, real
  records}), cited. An invented example is a last resort, and never one that
  is merely possible but nobody would say.

## The voice

The model is the mathematical textbook at its best: Halmos, Spivak. Copy
their habits, not their sentences. Their books are copyrighted: no passage
of theirs goes into the repository.

- **Say what is coming, then do it.** A chapter opens by naming what it
  needs and why.
- **Define once, exactly, and use the word only in that sense.** Set the
  definition off; italicize the term defined.
- **Give the reason when there is one; say so when there is none.** "This
  must be learned" is honest. An invented reason is worse than none.
- **Speak as a guide.** "We" for work done together, "the reader" for what
  they should do or may skip. No cheerleading, no "let's", no "simply".
- **Anticipate the objection,** then answer it.
- **Words before symbols, and no ornament.** No metaphor for the subject:
  nothing is "machinery", nothing "grows", one rule does not "win" or "beat"
  another (it applies, or prevails). Every qualifier earns its place.
- **The subject has no mind.** A rule applies or does not; it does not "look
  for" something and "find" it, "want", "refuse" or "borrow". Say what
  happens. A person may look and find; a text may state, name and list.
- **Brief.** Clarity, then brevity, then terseness. If a sentence can lose
  a word without losing meaning, it loses it.
- {Subject-specific notation rules, e.g. "all Sanskrit in Devanagari",
  "all code in fenced blocks", "units in SI".} Enforce them in the build.

## Make the voice checkable

Write a script that reads only the prose (skip tables, code, quotations)
and flags:

- **figures**, which fail the build: the metaphors and filler named above,
  plus any new kind a review turns up;
- **agency**, listed for a person to judge: a mind-verb ("finds", "wants",
  "refuses") whose subject is a rule, a term or the subject itself, not a
  person.

Run it on the model chapter before trusting it; tune out false positives
by hand. When a review finds a new kind of oddity, add a pattern for it
before fixing the instances, so it cannot come back.

## Working rules

- Small, separate, revertable commits; build and run every check before
  each.
- Push work in progress to a branch; never leave it only on local disk.
- Respect licences: credit sources as their licence requires; use no
  pirated scans.
- Write a short `AUTHORING` doc as you go: the voice, the markup, the
  checks. The next author reads it first.
