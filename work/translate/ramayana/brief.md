# Translating the Rāmāyaṇa with its commentaries

You are translating the whole Rāmāyaṇa into English for a Sanskrit reader. The reader
sees our Sanskrit and your English side by side, verse by verse, and comes to
the English to understand the Sanskrit — not instead of it. That decides
everything below.

## What to read, in this order

1. This brief, to the end.
2. The model: `work/translate/ramayana/out/3.41.yaml` — the part written first and approved. Match it.
   Then `out/3.8.yaml` and `out/3.9.yaml`, which are in the same manner.
   Then read twenty entries of the Bhāgavata, X.8, in
   `content/texts/bhagavata/translation.ours.yaml`: that is the house manner
   every text on the site shares.
3. For each part: the Sanskrit (`verses/<part>.txt`, one section a line, `id
   Sanskrit`, pādas joined by " / "), then the commentary slice
   (`slices/<part>.txt`).

Our Sanskrit is the critical text (Baroda). The commentaries are written on the
common northern and southern texts, which have more verses, other readings and
other numbers: find a verse in the slice by its words, never by its number.

The slice has two parts, each OCR of a printed edition:

- `== T.` — Rāma's Tilaka (Nirnaya Sagar, Bombay, 1888). One word in ten is garbled.
- `== G.` — Govindarāja's Bhūṣaṇa (T. R. Krishnacharya, 1913). After his own
  notes, a page may quote others, each with a sign: ति० the Tilaka, शि० the
  Śiromaṇi, ती० the Tīrtha, क० or कतक० the Kataka, स० Satyadharmatīrtha, तनि० the
  Taniślokī. These are not Govindarāja: name the one quoted, or leave him out.
  Lines after [पा०] are the readings of manuscripts; pass over them.

A slice begins a few lines before the chapter and runs into the next, and has
some verses mixed with the notes. Use only what belongs to your verses. Where a
part of the slice is empty, translate from the Sanskrit alone and say so in your
report. When the two commentators differ and it matters, give both in few words.

## The output

`out/<part>.yaml`, one entry per section id, every id in the verses file, in
its order, nothing else:

```yaml
"3.41.36":
  text: "Or if this should be as you say to me, Lakṣmaṇa, \"It is an illusion of the rākṣasa\", I must kill it."
  note: "T. — Rāma now grants Lakṣmaṇa's opinion and still goes: he has promised to kill the rākṣasas."
```

- Quote every id and every value as a JSON string: double quotes, `\"`
  inside. No YAML anchors, no block scalars, no comments.
- `note` is optional. Leave it out rather than write a thin one.

## The translation

- Close to the Sanskrit, and in its order where English allows. A reader
  should be able to find each word.
- Words the Sanskrit does not have go in [brackets]: an understood subject or
  object, a verb the Sanskrit leaves out. Not for paraphrase, and never
  around a word the Sanskrit has.
- Keep vocatives where they stand ("O king"). Keep epithets as epithets
  (Kākutstha, not "Rāma"); a note says whom they name where a reader could mistake it.
- Where our Sanskrit and the commentary's differ, follow ours unless ours will
  not construe, and say so in a note giving both.
- A verse that runs on into the next ends with a comma, or with a dash where the
  break is abrupt; its note says so only where the grammar crosses over.
- An adjective stands beside its noun in the English, so that it cannot be read with
  another. Do not leave a row of participles hanging between commas: make a clause.
- Not English, and found in the first draft: "hearing her words so", "spoken to so" or "spoken to in this way",
  "went to wonder", "how on earth" for pṛthivyām, "delighted" loose at the end.
- A speech that runs over the end of a chapter is left open there, and opens again with
  a quotation mark in the next.
- Where the Sanskrit names a speaker or doer only by "he" and the English would be
  unclear, name him in [brackets].

### Terms

Render these the same way throughout:

| Sanskrit | English |
|---|---|
| dharma, artha, kāma | dharma; artha "wealth, aim" by the sense; desire |
| rākṣasa, rākṣasī, asura, gandharva, yakṣa, kinnara, apsaras, nāga | kept, in small letters |
| brāhmaṇa, dvija, dvijāti, vipra | brahmin; twice-born; twice-born; brahmin |
| kṣatriya, vaiśya, śūdra | kept |
| ṛṣi, muni, maharṣi, tapasvin | seer; sage; great seer; ascetic |
| tapas | austerity (as power: "the power of his austerity") |
| āśrama | hermitage |
| satya | truth; satyaparākrama "whose valour is truth" |
| vīrya, bala, tejas, parākrama | might; strength; splendour (or "power", by the sense); valour |
| yaśas, kīrti | fame; renown |
| māyā | illusion |
| mahābāho | mighty-armed one |
| puruṣavyāghra, naravyāghra; nararṣabha, puruṣarṣabha | tiger among men; bull among men |
| rājan; nṛpa, narādhipa | king, O king; king, lord of men |
| Saumitri; Dāśarathi; Raghunandana | son of Sumitrā; son of Daśaratha; joy of the Raghus |
| Rāghava, Kākutstha, Vaidehī, Maithilī, Jānakī, Daśagrīva, Dāśarathi's other names | kept |
| ārya; āryaputra | noble one; noble husband |
| tāta | dear one (or "father", by the sense) |
| vānara, hari, kapi, plavaṃgama | monkey (plavaṃgama "leaping monkey" where it counts) |
| rāma's bow, arrows: cāpa, dhanus; śara, bāṇa, sāyaka | bow; arrow |
| yojana, krośa, muhūrta | kept, in small letters |
| daiva, vidhi, kṛtānta | fate |
| bhagavat | the blessed one |
| prasāda | favour, grace |
| svarga | heaven |
| svayaṃvara, abhiṣeka | svayaṃvara; consecration |
| rājya, rāṣṭra | kingship or kingdom, by the sense; realm |
| antaḥpura | inner palace |
| bhadram te | "good fortune to you" |

## Notes

A note is for what the reader of the Sanskrit needs and cannot see. Three kinds:

1. **T.** and **G.** — what the Tilaka or Govindarāja says, where he settles a
   reading, a compound, a construction or a sense: `"T. — …"`, `"G. — …"`, or the
   letter within the sentence. Name him whenever the sense you give is his. Only
   what is in the slice. Never invent or improve on him; if the slice is too
   garbled to be sure, leave it out. Do not run your own remark and his together.
2. **Our text** — where it will not construe, or a commentator's reading changes the
   sense: say what each has.
3. **Grammar worth stopping for** — an unusual form, a compound's analysis, a
   construction that the English had to rearrange, a word with two senses that
   the verse plays on.

Not notes: a plain misprint of our Sanskrit (जनामि for जानामि, a compound printed as two
words): translate what is meant, and list it in your report, for it will be corrected in
the text; a bare list of synonyms; a gloss that only repeats the English; a
summary of the story; a sermon.

Leave out Govindarāja's theology of surrender and the hidden second senses, unless
one is short and helps with the verse.

Name a metre only at the end of a chapter where it changes, and only after counting
the syllables: eleven to the quarter is triṣṭubh (upajāti), twelve jagatī (vaṃśastha).

## Voice

Read `docs/VOICE.md` and `docs/ENGLISH.md` once, before you begin: the text and the
notes are held to both. What they say of teaching prose (examples, headings, explanations)
does not concern you; what they say of sentences, figures and words does.

Plain English, the register of a careful prose translation. No ornament: no
"verily", "lo", "thee"; no word the Sanskrit does not warrant; no modern
idiom. Short sentences where the Sanskrit allows them. The notes are spare
and exact: say the thing once, in the fewest words that are still clear.
Never praise the text or the commentator.

## Check, then report

When the files are written, check that each parses and that its ids are
exactly the verses file's ids, in order:

```bash
bun -e 'const {parse}=require("yaml"),fs=require("fs");for(const p of process.argv.slice(1)){const w="work/translate/ramayana";const m=parse(fs.readFileSync(`${w}/out/${p}.yaml`,"utf8"));const want=fs.readFileSync(`${w}/verses/${p}.txt`,"utf8").trim().split("\n").map(l=>l.split("  ")[0]);const got=Object.keys(m);console.log(p,JSON.stringify(got)===JSON.stringify(want)?"ok":"MISMATCH",got.length,want.length)}' <part> <part> …
```

Fix any mismatch. Write no scripts of your own and start no sub-agents. End
with the ids you are unsure of, one a line, with the reason.
