# Reading a drafted text

The words of a long text come drafted: `scripts/carry-readings.ts` gives each the
reading it has most often in the texts already read, and cuts the rest by the
joins seen there. About a quarter of the words are wrong somewhere: a compound
cut in the wrong place, a nominative that is an accusative, a gloss from another
passage. An author reads every line and corrects them. This is how.

    bun scripts/read-text.ts show  <id> <part>          the part, drafted
    bun scripts/read-text.ts check <id> <file>          what is malformed in your lines
    bun scripts/read-text.ts apply <id> <file>          takes them in (one person does this)

A word marked `← a pada missing?` holds a consonant that none of its padas has:
either a word was lost (अपि from चाप्यर्थः) or the print is wrong.

The notation is described at the head of `scripts/read-text.ts`. Write a line for
each word that is wrong, and nothing for a word that is right.

Read the verse first and settle what it says: who acts, on what, who speaks to
whom. Then hold every word to that.

1. **The cut.** Does the word come apart so in this verse? In श्रान्तवाहाः the men's
   horses are tired. A member of a compound carries `-`; the last member carries
   the ending. A word dropped its visarga or its म् in the line: give the full form
   (सर्व उपविष्टाः: सर्वे).
2. **The case, number and gender** the sentence needs. An adjective or a participle
   agrees with its noun, and a compound describing a man is masculine whatever
   its last member is. A neuter's nominative and accusative look alike: the verb decides.
3. **The verb.** Its tense, person and number; P or A by its ending; `karmaṇi` for a
   passive; `ṇic` for a causative. The lemma is the root with its preverb
   (अन्वचिन्तयन्: anucint). A gerund after a preverb is `lyap`.
4. **The participle.** `kta` with the root for its lemma where it is still a verb
   (हतः "killed": han). A participle grown into an adjective or a noun may keep its
   own stem (सहित, शान्त). Leave whichever the draft has.
5. **The gloss.** What the word means here, in one to four words. A noun may
   carry its case ("with arrows") or not. The gloss must agree with the
   analysis: no "of the king" for a nominative. A name is glossed as a name, and an
   epithet says whose it is: "Kaunteya (Arjuna)". A dictionary's string of senses
   ("deep, dense, thick, impervious …") is cut to the one meant. A member's gloss is
   the bare sense.
6. **A misprint.** The edition was typed by hand (मीमेन for भीमेन). Correct it with `=>`
   only where the word as printed is no word and one letter mends it. If you are
   unsure, analyse what is printed.

Do not rewrite a word that is right to make it better. Do not guess: where a word
stays dark, give the likeliest reading and add a line `# doubt 10-1-5 4 …`, saying
what is in doubt. A line with `#` is for the editor and is not taken in.

A part read is named in the text's `read.yaml`. Until then its page says that its
words have not been checked.
