# Writing the grammar

`content/grammar/<slug>.md` is Kāle's grammar rewritten, a chapter at a time:
reordered by topic, its tables derived by vidyut, its examples drawn from the
texts. Kāle's own book stays as he wrote it (`/grammar`), one click away.
`bun scripts/build-grammar.ts` builds and checks the chapters; `bun run check`
runs it.

The explanations on the reader's path (`docs/READER-PATH.md`) use this voice too.

`consonant-stems.md` is the model. Read it before writing another.

## The voice

The model is the mathematical textbook at its best: Halmos, Spivak. Not their
phrases; their habits.

- **Say what is coming, then do it.** A chapter opens by naming the rules and
  ideas it needs and why. A section ends by saying what the next one is for, when
  that is not obvious.
- **Define once, exactly, and then use the word only in that sense.** A
  definition is set off (`**Definition.**`), and the term defined is in
  italics.
- **Give the reason when there is one, and say so when there is none.**
  "@sutra[1.4.17] calls the stem a पद, so it behaves as the end of a word" is
  a reason. "No sound explains why the accusative singular is strong; the list
  must be learned" is candour. Never invent a reason the grammar does not give
  (that three consonants are "hard to say", that a vowel lengthens "to make up"
  for a loss).
- **Speak to the reader as a guide.** "We" for the work done together, "the
  reader" for what they should do or may skip: "The reader should check each
  row against the rules." No cheerleading, no "let's", no "simply".
- **Anticipate the objection.** "The eight rules look like a great many, but
  they are less than they seem." Then show why.
- **Words before symbols, and no ornament.** No metaphor for grammar: stems do
  not "grow", grades are not "gears", a rule is not "machinery" or "a piece we
  set up first", and the later of two rules does not "win" (it prevails, or
  applies). Every qualifier earns its place.
- **The grammar has no mind.** A rule applies or does not; it does not "look
  for" a sound and "find" it, a वार्त्तिक does not "refuse" a suffix, a stem does
  not "borrow" forms. Say what happens: "a rule that applies to either still
  applies", "a वार्त्तिक forbids ई", "the stem takes the forms of". A person may
  look and find (the reader, पाणिनि, the commentators); a text may state, name
  and list.

`bun scripts/check-grammar-voice.ts` flags both, reading only the prose. A
figure fails the build; a sentence that gives the grammar a mind is listed for
a reader to judge, since "the reader may find" is right and "the rule finds" is
not. When a review turns up a new kind of oddity, add it to the script.

## Sanskrit is Devanagari

Every Sanskrit word, sound, name and title is written in Devanagari:
क्, not k; the भ् of -भ्याम्, not the bh; रामायण 2.28.5, not *Rāmāyaṇa*;
लक्ष्मण in a translation, not Lakṣmaṇa. The reader's script toggle turns it
into whatever they read; romanized Sanskrit would stay romanized under every
setting.

No tag is needed. The page transliterates any run of Devanagari in the prose,
in headings and in the rail. `@deva[…]` still works, but plain Devanagari is
preferred.

The build rejects a romanized letter (ā, ś, ṭ, …) anywhere in a chapter. Kāle's
name is the one exception: it is English. The check cannot see plain-ASCII
romanization ("the a", "bh"), so watch for that yourself.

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
