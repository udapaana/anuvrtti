# The voice

This is how English is written on this site: in the grammar, in the explanations
under the readings, in the sūtra paths and in the interface. The other documents
say what is particular to each; the voice is here, and only here. The rules of
grammar and usage, with a checklist for each line, are in **`docs/ENGLISH.md`**.

The model is the mathematical textbook at its best, Halmos and Spivak. We take
their habits and not their phrases. The aim is that the reader should look
through the prose at the Sanskrit.

## The habits

- **Say what is there, and stop.** Name the form, say what it means, say how one
  can tell. If a sentence can be taken out and nothing is lost, take it out.
- **Say what is coming, when it is not obvious.** A chapter opens with what it
  needs and why. A passage of four sentences needs no opening.
- **Define a word once, exactly, and then use it only in that sense.**
- **Give the reason when there is one, and say so when there is none.** "No sound
  explains why the accusative singular is strong; the list must be learned" is
  candour. Never invent a reason that the grammar does not give, such as that
  three consonants are "hard to say".
- **Speak as a guide.** "We" is for work done together, and "the reader" for what
  they should do or may skip.
- **Answer the objection.** "With three nouns in the sentence we might expect their
  order to matter. It does not."
- **Use the common word.** "Use", not "leverage"; "the ending", not "the ending's
  payload". A technical term is used when the reader has been given it.
- **Write whole sentences.** No arrows, plus signs or chains of dashes in place of
  verbs, no capitals for stress, no bold for excitement.

## The faults

**1. The figure.** Grammar is not a machine, a house, a war or a film. When a
figure stands where a fact should, the reader must translate it back, and often
there was no fact behind it.

| not | but |
|---|---|
| The परिभाषाs are the operating system under the rules. | These two rules say how to read the others. |
| A ladder built out of ablatives. Each rung names a source. | Each step of this verse is a पञ्चमी. |
| The camera turns to Suruci. | सुरुचि sees two things, and both are in the द्वितीया. |
| Past and future each have a split: the लकार is the verb's calendar. | There are two futures. |
| Sanskrit verbs grow from seeds called धातु. | Every Sanskrit verb is built from a धातु, a root. |

A figure that belongs to the text is another matter. The epics say that grief
burns, शोकः दहति, and we may say that they do. "Root", "stem" and "strong" are
terms by now, and need no defence; do not extend them.

**2. The mind.** A rule, a sound or an ending does not want, look for, choose,
refuse, borrow or know. Say what happens.

| not | but |
|---|---|
| The rule looks for a vowel and finds it. | The rule applies before a vowel. |
| अन्तरेण demands the accusative. | अन्तरेण takes the द्वितीया. |
| The later rule wins. | The later rule prevails. |

Nor does a reader *meet* a word, a form or a rule. A meeting is between people:
Nārada meets the boy. A word is seen, found or read.

| not | but |
|---|---|
| The word we met on the dark road. | The word we saw on the dark road. |
| The reader will meet both in the texts. | The reader will find both in the texts. |
| rules already met | rules already given |

Nor does a word or an ending *tell*. A person tells someone something: सञ्जयः
tells the king what he saw, and a story is told. A word says when, an ending
gives the number, and an act is stated or expressed.

| not | but |
|---|---|
| The सप्तमी tells when. | The सप्तमी says when. |
| Most of them tell a man's family. | Many are made from the name of an ancestor. |
| The present tells of the past. | The present refers to the past. |

One word *gives us* another: रघु gives us राघव, not "रघु gives राघव". Of sounds
the plain verb is right: अ and इ give ए.

Two sounds may meet, as two rivers do: they touch.

A person may look and find: the reader, पाणिनि, the man in the story. A text may
state, name and list.

**3. The cheer.** "Grammar you already own", "you are reading a story now", "that
is the point". Tell the reader what the passage contains, and they will see for
themselves how far they have come. No "let's", no "simply", no "just".

**4. The commentary on ourselves.** The reader does not know that there is a
corpus, a tier or a plan, and has no use for "minimal pair with ex122". Do not
explain the method, and do not close by saying again what the opening said.

**5. The flourish.** "Cruelty speaks in the passive." "Grammar telling the joke."
Such a sentence draws attention to its writer. Say what is in the passive, and
let the story be cruel or funny without help.

## Feeling, rarely

The prose may show pleasure, or grief, or wonder, where the matter earns it: a
few times in a book, and in the plainest words. "The war is won, and there is no
joy in it." It is worth something because the pages around it are quiet. When in
doubt, leave it out.

## Being right

A clear false sentence is worse than an obscure one. The pass that removed the
figures from the explanations also found a dozen that were wrong, and the figures
had hidden them. Before an explanation is kept:

1. Read it beside its sentence. Every form it speaks of must be there, or be
   plainly offered as another example.
2. Gloss a word as the translation on the page does.
3. Look up each सूत्र that is cited, and ask whether it is this rule that applies
   here.
4. Count, if it says how many.

## Sanskrit is Devanagari

Every Sanskrit word, sound, name and title is written in Devanagari:
क्, not k; the भ् of -भ्याम्, not the bh; रामायण 2.28.5, not *Rāmāyaṇa*;
लक्ष्मण, not Lakṣmaṇa. The reader's script toggle turns it into whatever they
read; romanized Sanskrit would stay romanized under every setting. No tag is
needed.

This holds for the grammar and for the explanations. Translations, and the names
of stages and passages, are English, and there Sanskrit names are romanized.

## A sample

> गतः is "gone"; it describes the one who went. कृतः is "made", and it describes
> the mat, कटः, which is therefore in the प्रथमा. The man who made it is in the
> तृतीया: नरेण, "by the man". The difference lies in the verb. Making has an
> object, and कृतः describes the object; going has none that is acted upon, and
> गतः describes the goer.

## The check

`bun scripts/check-grammar-voice.ts` reads the grammar, every explanation and the
sūtra paths, and `bun run check` runs it. A figure on its list fails the build. A sentence that
seems to give the grammar a mind is only listed, because "the reader may find" is
right and "the rule finds" is not, and a person must judge.

It does not read the interface, and it knows only the figures that someone has
already caught. When you catch a new one, add it to the script. It cannot tell whether a sentence is true.
