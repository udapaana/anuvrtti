# Translating the Vetāla's tales

You are translating Somadeva's twenty-five tales of the Vetāla (Kathāsaritsāgara 12.8 to 12.32) into English for a Sanskrit reader. The reader
sees our Sanskrit and your English side by side, verse by verse, and comes to
the English to understand the Sanskrit — not instead of it. That decides
everything below.

## What to read, in this order

1. This brief, to the end.
2. The model: `/home/user/anuvrtti/work/translate/vetala/out/2.yaml` — the part written first. Match it.
   Then read twenty entries of the Bhāgavata, X.8, in
   `content/texts/bhagavata/translation.ours.yaml`: that is the house manner
   every text on the site shares.
3. For each part: the Sanskrit (`verses/<part>.txt`, one section a line, `id
   Sanskrit`, pādas joined by " / "); then its words as two readers have analysed them
   (`words/<part>.txt`: case, tense, lemma and sense), which settle most questions of
   construction, though they may err; and last Tawney's English of 1884
   (`slices/<part>.txt`, OCR, for the tale as a whole, without verse numbers).

There is no traditional commentary on Somadeva. Tawney is there as a check: when you
have made your own English of a verse, look whether he took it otherwise, and if he did,
look at the Sanskrit again. He had another edition before him, and he shortens. Never
take his wording, and never his sense against the Sanskrit. His footnotes are folklore; leave them out.

## The output

`out/<part>.yaml`, one entry per section id, every id in the verses file, in
its order, nothing else:

```yaml
"10.8.2":
  text: "Seeing him, [Nanda], greatly pleased, rose to meet [him] with joined palms and worshipped [him] as Adhokṣaja, bowing down first."
  note: "adhokṣaja-dhiyā \"with the thought 'Adhokṣaja'\": he honoured the guest as Viṣṇu himself."
```

- Quote every id and every value as a JSON string: double quotes, `\"`
  inside. No YAML anchors, no block scalars, no comments.
- `note` is optional. Leave it out rather than write a thin one.
- A speaker's line (`….0`) is just its words: `"Śrī Garga said"`.

## The translation

- Close to the Sanskrit, and in its order where English allows. A reader
  should be able to find each word.
- Words the Sanskrit does not have go in [brackets]: an understood subject or
  object, a verb the Sanskrit leaves out. Not for paraphrase, and never
  around a word the Sanskrit has.
- Keep vocatives where they stand ("O king"). Keep epithets as epithets
  (Adhokṣaja, not "Kṛṣṇa"); a note may say whom they name.
- Follow our Sanskrit. If it will not construe, and Tawney's English shows what his
  edition read, say so in a note.
- A verse that runs on into the next ends with a dash, and its note says so.

### Terms

Render these the same way throughout:

- vetāla: the Vetāla (a name for him, not "vampire" or "goblin"); śiṃśapā: the śiṃśapā tree
- śmaśāna: burning ground; citā: pyre; śava: corpse
- bhikṣu, śramaṇa (Kṣāntiśīla): mendicant; tāpasa, tapasvin: ascetic; tapas: penance
- brāhmaṇa, vipra, dvija: brahmin; kṣatriya; vaṇij: merchant; caura: thief
- rājan, nṛpa, bhūpati and the like: king ("lord of the earth" where it is a vocative)
- agrahāra: village granted to brahmins; mantra; vidyā: magic art (where it is a spell); vidyādhara
- dharma stays dharma; pāpa: evil, or sin; śāpa: curse
- sattva: courage, or steadfastness, as the tale needs; dhīra: steadfast
- mūrdhā … vidaliṣyati, the threat: "your head will split"
- names as in the Sanskrit, with diacritics; Ganges, but Kālindī, Bhāgīrathī, with a note

The frame's own turns come back at each tale's beginning and end: the king goes to the tree,
shoulders the corpse and sets out in silence; the Vetāla speaks from his shoulder; at the
answer he goes back to his tree and the king after him. See 9.1 to 9.4 and 9.36 to 9.42 in the
model and keep to those words where the Sanskrit is the same.

A tale is the Vetāla's speech. Open it with one double quotation mark where he begins and close
it where he ends, and not at each verse. What people say within it stands in single marks, and
what is quoted within that in double.

## Notes

A note is for what the reader of the Sanskrit needs and cannot see: an unusual form, a
compound's analysis, a construction the English had to rearrange, a word with two senses that
the verse plays on; a custom or a being the verse takes for granted, in one sentence, and only
if you are sure of it. About one verse in four has one.

Not notes: a bare list of synonyms; a gloss that only repeats the English; the
number of lines a verse has; a summary of the story; a sermon.

## Voice

Read `docs/VOICE.md` and `docs/ENGLISH.md` once, before you begin: the text and the
notes are held to both. What they say of teaching prose (examples, headings, explanations)
does not concern you; what they say of sentences, figures and words does.

Plain English, the register of a careful prose translation. No ornament: no
"verily", "lo", "thee"; no word the Sanskrit does not warrant; no modern
idiom. Short sentences where the Sanskrit allows them. The notes are spare
and exact: say the thing once, in the fewest words that are still clear.
Never praise the text. Somadeva tells his tales lightly and quickly; do not weigh him down. His
long compounds become clauses in English, in the order in which the reader should see the thing.

## Check, then report

When the files are written, check that each parses and that its ids are
exactly the verses file's ids, in order:

```bash
bun -e 'const {parse}=require("yaml"),fs=require("fs");for(const p of process.argv.slice(1)){const w="/home/user/anuvrtti/work/translate/vetala";const m=parse(fs.readFileSync(`${w}/out/${p}.yaml`,"utf8"));const want=fs.readFileSync(`${w}/verses/${p}.txt`,"utf8").trim().split("\n").map(l=>l.split("  ")[0]);const got=Object.keys(m);console.log(p,JSON.stringify(got)===JSON.stringify(want)?"ok":"MISMATCH",got.length,want.length)}' <part> <part> …
```

Fix any mismatch. Write no scripts of your own and start no sub-agents. End
with the ids you are unsure of, one a line, with the reason.
