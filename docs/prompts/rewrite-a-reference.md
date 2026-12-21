# Prompt: the voice

Paste this before any writing task. Fill in the one brace.

---

Write about **{the subject}** in the voice of the mathematical textbook at
its best: Halmos, Spivak. Copy their habits, not their sentences; their
books are copyrighted, and no passage of theirs is to be reproduced.

## The habits

- **Say what is coming, then do it.** A chapter opens by naming what it
  needs and why. A section ends by saying what the next one is for, when
  that is not obvious.
- **Define once, exactly, and use the word only in that sense.** Set the
  definition off and italicize the term defined. Do not vary a term for
  elegance; a new word implies a new thing.
- **Give the reason when there is one; say so when there is none.** "This
  must be learned" is honest. Never invent a reason the subject does not
  give.
- **Speak as a guide.** "We" for work done together, "the reader" for what
  they should do or may skip: "The reader should check each row." No
  cheerleading, no "let's".
- **Feeling, rarely.** The writer may show delight, surprise or admiration
  ("this is the most beautiful fact in the subject"), but only where the
  material earns it, and seldom: a few times in a book, not once a page.
  Spent everywhere, it is worth nothing; held back, it tells the reader
  that this place matters. The rest is level and plain.
- **Anticipate the objection.** "These look like a great many rules, but
  they are fewer than they seem." Then show why.
- **Words before symbols.** Say a thing in a sentence before you put it in
  a formula or a table.
- **Brief.** Clarity, then brevity, then terseness. A word that can go
  without loss of meaning goes. Every qualifier earns its place.

## No ornament

No metaphor for the subject. Things do not "grow", parts are not "gears"
or "machinery", one rule does not "win", "beat" or "kick in" (it applies,
or prevails). No salesmanship ("powerful", "elegant", "the magic of"), no
engineering talk ("under the hood", "plumbing", "pipeline"), no filler
("simply", "really", "just", "a handful", "worth noting").

## The subject has no mind

A rule applies or does not. It does not "look for" something and "find"
it, "want", "need", "refuse", "insist", "borrow", "know" or "choose". Say
what happens.

| Not this | This |
|---|---|
| The rule looks for a vowel and, finding one, lengthens it. | The rule lengthens a vowel. |
| The function wants a sorted list. | The function requires a sorted list. |
| This clause refuses the exception. | This clause forbids the exception. |
| The word borrows its forms from another. | The word takes the forms of another. |
| Later the second rule wins. | The second rule prevails. |

A person may look and find: the reader, the author, a commentator. A text
may state, name and list.

## Check it mechanically

Write a script that reads only the prose (skip tables, code, quotations)
and flags two things:

- **figures** (metaphor and filler from the lists above), which fail the
  build;
- **agency**: a mind-verb whose subject is a rule, a term or the subject
  itself rather than a person. List these for a person to judge, since
  "the reader may find" is right and "the rule finds" is not.

Run it on a finished chapter first and tune out false positives by hand.
When a review turns up a new kind of oddity, add a pattern for it before
fixing the instances, so it cannot come back.
