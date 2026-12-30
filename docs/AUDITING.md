# Auditing a whole text

How a whole text (`content/texts/<id>/`) is checked after its author pass, and
why this way: the figures are in `content/texts/AUDIT-LOG.md`, "Calibrating the
screeners". Every audit is logged there — method, findings, every correction.

## The tiers, in order

1. **Mechanical** — `bun scripts/audit-mechanical.ts <id>`. Free, every word,
   every build: does vidyut-prakriya derive the printed form from the stated
   analysis; is a noun glossed with a verb's sense. Catches little (3 of 50
   analysis errors on the Nītiśataka) but costs nothing. Every flag is a question.

2. **Exhaustive review** — the tier that finds the errors. List every pada whose
   analysis is still vidyut's own (`source: vidyut` in `text-worklist.ts`), cut
   the list into runs of ~300 padas, and give each run to a strong-model reviewer
   who reads each pada in its verse and fixes what is wrong in the overrides,
   logging each fix as `verse | word | was | now | why`. On the Nītiśataka this
   pass corrected 69 of 1,236 padas.

3. **Screening** — Haiku, cheap, independent. One screener per ~25 verses
   reads `text-worklist.ts` output (which shows the authors' notes) and returns
   flags as JSON — it edits nothing. Alone it misses ~70%; after tier 2 it is a
   second pair of eyes, and it does find what strong readers missed.

4. **Judging** — a strong model decides every screener flag against the text
   and fixes or rejects it, with a reason.

5. **Blind sample** — a strong reviewer, not told what the others found, reads
   ~30 random verses word by word; its error rate is the text's measured
   residual rate, reported in the log.

## Rules that the calibration taught

- A screener must see the notes: an emendation without its note looks like an
  error.
- Ask for flags, not fixes, from a screener; ask for fixes, with reasons, from a
  reviewer or judge.
- Never let a reviewer see the answer it is checking (the blind sample, the
  double keying of scan text in `ramayana-condensed`).
- Record the measured rate, not an impression.

## Everything else we write

The tiers above are for the analysis of a whole text. Readings and their
explanations, grammar chapters and sūtra paths are checked in five steps:

1. **The writer checks each statement against its source.** A rule is read in the
   Kāśikā (`static/data/kashika.json`), a quoted line in `data/sources/`, a
   meaning in the dictionary. Nothing is written from memory.
2. **The automatic checks pass**: `bun run check`.
3. **A second reader reads every line**, for grammar, for sense, and for whether
   the Sanskrit is natural. The reader is told what kinds of error to expect, but
   not what anyone has found. The reader reports, and edits nothing. The English
   of each line is held to the checklist in `docs/ENGLISH.md`.
4. **The writer tests each objection against the source** before accepting it. The
   second reader is sometimes wrong too.
5. **A random sample is read once more** by someone who has seen none of this. Its
   error rate is written in the log below.

Work is not deployed until step 4 is done. A person who knows Sanskrit should
still read the stories, since none of these steps is that person.

The second reading is not a formality. The 45 sūtra paths passed every automatic
check and one careful reading by their reviser. Four second readers then found
well over a hundred errors in them.

### Log

| Date | What | Read | Errors accepted | Sample error rate |
|---|---|---|---|---|
| Dec 2026 | sūtra paths | 44 paths | well over 100 | 3 of 77 steps taught something false (6 paths) |
| Dec 2026 | readings on the path | 184 readings | 266 by rule, about 300 singly | 3 of 24 readings, 3 of 705 word lines, taught something false |
| Dec 2026 | the participles stage | 10 readings, before release | 21 | not sampled; the second reader read every line |
| Dec 2026 | the लिट् stage | 9 readings and 28 accounts of forms, before release | about 35 | not sampled; the second reader read every line |
| Dec 2026 | first appearances on the path (`content/patterns.yaml`) | 75 notes, before release | about 45 | 11 of 75 false or too broad, 13 with the wrong chapter; every note read |
| Dec 2026 | the stage on longer compounds | 9 readings, 3 accounts of forms and 2 notes on patterns, before release | 24, over two readings | not sampled; the second reader read every line |
| Dec 2026 | Dhruva leaves home, and the विग्रह under a compound | 8 readings, 17 विग्रह notes, 8 accounts of forms and 4 notes on patterns, before release | 15 | not sampled; the second reader read every line |
| Dec 2026 | Nārada and Dhruva | 10 readings, 6 notes on patterns and 2 accounts of forms, before release | 21 | not sampled; the second reader read every line |
| Dec 2026 | the vision, the boon and the return | 31 readings, 11 notes on patterns and 28 accounts of forms, before release | 77, over two readings | not sampled; three second readers read every line. The commonest fault was a translation that added to the Sanskrit |
| Dec 2026 | Prahlāda, from the father's boons to the attempts to kill him | 43 readings, 3 notes on patterns and 16 accounts of forms, before release | 71 | not sampled; four second readers read every line. The commonest fault was an explanation true of the verse and not of the sentence as retold. Four came from the build, which gave a verb the class of another root spelt alike |
| Dec 2026 | Prahlāda, from his teaching to the boons | 56 readings, 4 notes on patterns and 19 accounts of forms, before release | 129 | not sampled; three second readers read every line. Three faults recurred: a heading whose Sanskrit was the verse's and not the reading's, or did not say what its English said; a note on a term that did not fit the word it stood on ("the point it leaves" on a source, "what should be done" on a "would"); a small word added or dropped in translation. The clean check also found one word of the earlier batch without its अव्यय-भेद |
| Dec 2026 | Arjuna chooses | 17 readings, before release | 45 | not sampled; a second reader read every line. Three faults recurred: a note on a term that did not fit its word ("the purpose" on what one ought to do, "the companion" on what a thing is like); a sentence of the reteller's own, one of which put a thought in Duryodhana's mouth, all now cut; a heading whose English was not what its Sanskrit said |
| Dec 2026 | Hanūmat finds Sītā | 12 readings, before release | 12 | not sampled; a second reader read every line. None was in the Sanskrit or the translations; half were headings whose English did not render the Sanskrit beside it. One came from the build, which gave तप्, "burn", the class of another root |
| Dec 2026 | What Rāma is like | 18 readings, before release | 18 | not sampled; a second reader read every line. One was a misreading of the poem: the friends and kinsmen killed with Rāvaṇa are his own, and the retelling let them be Rāma's |
| Dec 2026 | The ring | 13 readings and 1 note on a pattern, before release | 16 | not sampled; a second reader read every line. Half were headings: a pronoun where the Sanskrit had a name, or words left out of the middle of what was quoted. The derivation of द्विपः was wrong in an older reading too, ex779, and is mended there |
| Dec 2026 | The jewel | 12 readings and 1 note on a pattern, before release | 20 | not sampled; a second reader read every line. The commonest fault was the note "what should be done" on an optative that means "would". One sentence had lost its condition |
| Dec 2026 | Vibhīṣaṇa, his advice and his refuge | 23 readings, before release | 28 | not sampled; a second reader read every line. The commonest fault was a stock note that did not fit its word. One was a misreading: the retelling had Vibhīṣaṇa address Rāvaṇa where the poem has him address the assembly |
| Dec 2026 | The game of dice, stages 44 and 45 | 33 readings, before release | 42 | not sampled; a second reader read every line. A third were headings that did not quote the sentence word for word. दिव् was shown in the wrong class in two forms, प्रातः had the wrong stem and so the wrong sandhi, and ह्वे "challenge" the wrong पद |
| Dec 2026 | Draupadī's question | 15 readings, before release | 25 | not sampled; a second reader read every line. Six were headings; न्यस्त had been given the class of अस् "be" |
| Dec 2026 | The cloth and the boons | 18 readings and 1 note on a pattern, before release | 26 | not sampled; a second reader read every line. Two speeches named no speaker, and "the king" was two different men in neighbouring readings |
| Dec 2026 | Kṛṣṇa asks for peace | 14 readings, before release | 25 | not sampled; a second reader read every line. Two followed the old English where the Sanskrit says something else |
| Dec 2026 | Not a needle's point | 15 readings and 2 notes on patterns, before release | 22 | not sampled; a second reader read every line. Seven readings did not say who spoke or was spoken to, or left out a step of the story; ध्रियमाण "living" had been marked as a passive |
| Dec 2026 | The eve of the war | 14 readings, and the notes under the titles of the first stages, before release | 52 | not sampled; a second reader read every line. Four headings left out a word of the Sanskrit they quoted; seven notes on words did not fit their word, "the companion" for an enemy among them; six stage notes were false or unclear |
| Dec 2026 | The two armies | 15 readings, before release | 31 | not sampled; a second reader read every line. The speech of ब्रह्मा to the gods, which अर्जुनः repeats, had been given to अर्जुनः as his own; nine stock notes did not fit their word |
| Dec 2026 | Arjuna's despair | 16 readings, before release | 23 | not sampled; a second reader read every line. The note "belongs to the noun after it" was false where the noun comes before; the 869 such notes on the path were then looked through, and 36 rewritten |
| Dec 2026 | Kṛṣṇa's answer | 15 readings, before release | 27 | not sampled; a second reader read every line, and 26 points were taken. "Nature will bind you to it" said the opposite of the verse; the mind set on the self was joined to the fighting and not to the giving over of works; nine stock notes did not fit their word |
| Dec 2026 | Yudhiṣṭhira asks leave | 17 readings and a note on a pattern, before release | 24 | not sampled; a second reader read every line. What कृष्णः thinks had been given as a saying of the wise, and both armies fell silent where the epic silences one; seven participles that describe the doer were marked as the doer, and eight more were then found in the stages before |
| Dec 2026 | Kṛṣṇa takes up the wheel | 14 readings, before release | 24 | not sampled; a second reader read every line, and then the three rewritten. The old English had अर्जुनः seize the feet of कृष्णः where the Sanskrit has him plant his own; two sentences came from a later telling of the same event; one heading quoted a word its sentence lacks |
| Dec 2026 | The fall of Bhīṣma | 16 readings, before release | 25 | not sampled; a second reader read every line, and 24 points were taken. A सप्तमी clause had the object of the main clause for its subject; a sentence made the sun a time for dying; दिवाकरः was taken apart as if दिवा were the object; "but" stood on the wrong sentence |
| Dec 2026 | Water for Bhīṣma | 16 readings, before release | 30 | not sampled; a second reader read every line, and all 30 points were taken. Three words followed the old English against the Sanskrit ("truthful" for सत्त्ववत्, "anger" for रभस, "lessening" for नाश); two quotations skipped a word; the object of a passive was called its doer |
| Dec 2026 | Abhimanyu | 16 readings, before release | 23 | not sampled; a second reader read every line, and 21 points were taken. Two sentences could be misread (a formation that stood in the sky, another man's mace); "at others" and "you gave me" were not in the Sanskrit; अदृश्यत had its object called the doer |
| Dec 2026 | Arjuna's vow | 14 readings, before release | 20 | not sampled; a second reader read every line, and 19 points were taken. The brothers "sat" where the Sanskrit has them surround; "will" stood for a विधिलिङ्; a "but" was added; a promise did not say to whom it was made |
| Dec 2026 | The death of Jayadratha | 16 readings, before release | 24 | not sampled; a second reader read every line, and 22 points were taken. व्युष्टा was given to the वस् that means "dwell"; अपि was glossed "own"; जि with परा had परस्मैपद; three notes said that a genitive was possessive where it only agrees, or the reverse |
| Dec 2026 | Karṇa's dart | 10 readings, before release | 16 | not sampled; a second reader read every line, and 15 points were taken. The rule for an exchange was stated the wrong way round; "with his own body" was not in the Sanskrit; passive participles were said to be doing the act |
| Dec 2026 | The death of Droṇa | 16 readings, before release | 23 | not sampled; a second reader read every line, and all 23 points were taken. द्रुपदः was spoken of as living after his death; the ones told or given to had the note for a purpose, on five words; a heading had a word its quotation lacked |
| Dec 2026 | The death of Karṇa | 17 readings, before release | 24 | not sampled; a second reader read every line, and 23 points were taken. The note for a causal verb said "done by others" of acts the doer did himself; क्व was said to tell where, not to ask it, on five older readings too, which are mended |
| Dec 2026 | The fall of Duryodhana | 18 readings, before release | 36 | not sampled; a second reader read every line, and all were taken. An unreal condition had the लङ् where the epic has the विधिलिङ्; the hunters saw Duryodhana where in the epic they hear him; and an opponent in a fight was noted as "the companion" |
| Dec 2026 | The night raid | 17 readings, before release | 63 | not sampled; a second reader read every line, and nearly all were taken. The Sanskrit stood. The English was kept too close to it ("let go living", "neither Bhīṣma did"), and "he" could be read as the wrong man in three of the killings; two details were our own and are cut |
| Dec 2026 | The two weapons | 17 readings, before release | 29 | not sampled; a second reader read every line, and all but two were taken. अपाण्डवाय was called an अव्ययीभावः, which cannot have that ending (2.4.83); a heading left out इव; and "our teacher's son" stood where the Sanskrit has "from respect for our teacher" |
| Dec 2026 | The English of the path | the 796 readings of 65 stages, against `docs/ENGLISH.md` | about 1,000 | six readers read every line of the English. The commonest faults: idioms and word order carried over from the Sanskrit, prepositions, rows of "having", and notes in dashes and arrows |
| Dec 2026 | The English of the grammar, a sample | 6 chapters of 68, 22,100 words | 52, one to 425 words | a reader would notice about a third. Four statements of fact were mended besides: भेजुः and तेरुः, the base of the frequentative without य, गवाक्षः, and the pada of desideratives |
| Dec 2026 | The English of the grammar | the other 62 chapters, against `docs/ENGLISH.md` | 333 | four readers read every line. The commonest faults: a heading or a rule left without a verb, and verses kept in Sanskrit word order. About thirty statements of fact were doubted, checked in the काशिका and mended: among them the root यम् (1.3.89), the loss of स् in the fourth aorist (8.2.26), the aorists of तृप् and दृप् (3.1.44), and अभावि in हितोपदेश 29, which is no aorist |
| Dec 2026 | The English of the sūtra paths | the 40 paths, against `docs/ENGLISH.md` | 455 | two readers read every line. The commonest faults: notes in dashes, arrows and capitals, and sentences without a verb. Ten statements of fact were mended |
| Dec 2026 | The women after the war | 19 readings, before release | 34 | not sampled; a second reader read every line, and nearly all were taken. A passive word made the ones slain "the doer" in two notes; Bhīṣma was said to have fallen by Yudhiṣṭhira's word, which is true only of Droṇa; and nothing explained how Gāndhārī, her eyes bound, could see the field |
| Dec 2026 | The glossary and the form accounts | 1,488 terms and 210 accounts, against `docs/ENGLISH.md` | about 700 | one reader read every line. About 130 notes of the glossary were false and are mended from the sūtra they belong to: they had been guessed from the look of a word (आहिः "snake", for an affix; ओः "of ओ", for the genitive of उ). About 150 notes still end in a phrase that says nothing ("special rules for this stem") and are to be rewritten |
| Dec 2026 | The first lessons and the primer | 102 files of `pathana`, 79 lessons of the Bālabodhinī | 624 | one reader read every line. The lessons taught राजस्य for राज्ञः, an augment अ before a vowel, and a विसर्ग kept before ग्; the primer had nine lines mistranslated from the Telugu |
| Dec 2026 | The readings off the path | 442 readings, against `docs/ENGLISH.md` | about 940, and 34 wordings repeated in many files | two readers read every line. Some forty rules cited or cases named were wrong. Ten sentences had faulty Sanskrit (सेव for सेवस्व, अप्रेरयत् for प्रैरयत्, यम् with भी) and are mended; a verse of the पञ्चतन्त्र had a slip of its electronic text, आर्यः for अर्थाः |
| Dec 2026 | The translation of the Bhāgavata, a sample | 322 verses, in 70 runs of five | 55, in 51 verses | one reader. A careful reader would notice 30 of them, about one verse in eleven: idiom and word order carried over from the Sanskrit, and a "he" that could be two men. No statement was found that contradicts the Sanskrit |
| Dec 2026 | The commentary on the sūtras, a sample | 120 sūtras of 3,983, at three levels | about 243 false statements, in 88 of the 120 | one reader, who set each entry beside the काशिका; a second check of 22 of the verdicts found all 22 right. Sūtras misquoted, an affix misnamed (व्यत् for व्यन्), an example in a form the काशिका does not have, a neighbouring rule described by guess. The English has fewer faults: about 60 that a reader would notice. **The commentary as a whole does not reach the standard of the site**, and is to be read in full |
| Dec 2026 | The glossary, its notes on the words of the sūtras | 410 notes | about 114 false, 219 empty | three readers set each note beside the sūtras that have the word, and one more read every new note. The old notes had been guessed from the look of a word (आहः "said", for the genitive of आह). Each now says what the word does in a sūtra it names, with an example. रूपस्य, स्वस्य and आपि are left: no sūtra was found for them |
| Dec 2026 | Stage 68, Yudhiṣṭhira and Bhīṣma | 20 readings, every line | 52 | a second reader, with the Kumbhakonam text of the शान्तिपर्व. Four statements were untrue of the epic (भीष्मः lying "under" the arrows; युधिष्ठिरः standing, where all had sat down), and किम् तु at the head of a question read as किन्तु, "but". All were mended before it went in |
| Dec 2026 | The plain explanations on the sūtra pages, a sample | 45 of 3,983, in `src/lib/data/sutras/` | 2 | each set beside the opening of the काशिका. 6.1.189 gave नुट् for इट्, and 6.4.66 had जुहाति for जहाति; both mended. This is the text a sūtra's page shows. The commentary in `static/data/commentary/`, sampled above, is shown only where a lesson or a path embeds a sūtra (246 sūtras, the `simple` level) and in the editor |
| Dec 2026 | The explanations that lessons and paths quote | 246 sūtras, the `simple` level, every line | 138 with a false statement, 21 with a fault of English only | three readers set each beside the काशिका, and every correction was read again against the sūtra before it went in. Two said the opposite of their sūtra (1.3.53, 1.3.87). Eighteen doubts that the काशिका does not settle were left, mostly glosses it does not give |
| 30 Dec 2026 | the path's explanations, stages 11 to 78, rewritten to teach what the verse teaches | 843 explanations, before release | 115 changed by the second readers, 68 of them for a false statement | 1 of 84 taught something false, 3 had a blemish; all four mended. The commonest fault was a rule stated too widely ("always", "a poet seldom") |
| 30 Dec 2026 | notes of context on the path's explanations: a famous line, a custom, how the poem has it | 124 notes, before release; each names a verse or a work and its place, and a second reader looked the source up | 16 corrected, none cut | not sampled; every source was checked. The gravest fault was a play remembered wrongly |
| 30 Dec 2026 | ten new stages of the path, and the closing passages of three older ones | 74 readings, before release | about 55, 18, 21 and 40, over four readings | not sampled; every line was read twice. The first 50 were read again after they had been corrected, and that reading still found about 40 faults, two of them false statements about the poem: that विभीषणः weeps for रावणः, and that लक्ष्मणः stops his brother's hand. The text the commentators read has both, and ours has neither. Others: one enemy made many, and a husband who lays his own head in his wife's lap |
| 30 Dec 2026 | the तद्धित words | 35 words given their suffix, sense or role | 5 | one reader set each beside the काशिका. पार्थिवः has अञ् and not अण् |
