<!--
The drafter's brief. Copy it to work/translate/<id>/brief.md and fill every
{{…}}. The drafting and verifying agents read only this, the verses file, and
the commentary slice, so anything they must know goes here. Keep the Voice
section as it is unless the pilot settled otherwise: it is what makes every
text on the site read alike.
-->

# Translating {{TEXT}} with {{COMMENTATOR}}

You are translating {{TEXT}} into English for a Sanskrit reader. The reader
sees our Sanskrit and your English side by side, verse by verse, and comes to
the English to understand the Sanskrit — not instead of it. That decides
everything below.

## What to read, in this order

1. This brief, to the end.
2. The model: `{{PILOT}}` — the part written first and approved. Match it.
   Then read twenty entries of the Bhāgavata, X.8, in
   `content/texts/bhagavata/translation.ours.yaml`: that is the house manner
   every text on the site shares.
3. For each part: the Sanskrit (`verses/<part>.txt`, one section a line, `id
   Sanskrit`, pādas joined by " / "), then the commentary slice
   (`slices/<part>.txt`).

The slice is OCR of {{EDITION}}. About {{GARBLE}} is garbled; read through it.
The slice begins a few lines before the part and runs into the next one — use
only what belongs to your verses. Footnotes at the foot of a page are the
editor's ({{EDITOR}}), or cite other commentators ({{OTHERS}}); they are not
{{COMMENTATOR}}.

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
- Where our Sanskrit and the commentary's differ, follow ours unless ours will
  not construe, and say so in a note giving both.
- A verse that runs on into the next ends with a dash, and its note says so.

### Terms

Render these the same way throughout:

{{TERMS}}

## Notes

A note is for what the reader of the Sanskrit needs and cannot see. Three kinds:

1. **{{SIGLUM}}** — what {{COMMENTATOR}} says, where he settles a reading, a
   compound, a construction or a sense: `"{{SIGLUM}} — …"`, or `{{SIGLUM}}`
   within the sentence. Only what is in the slice. Never invent or improve
   on him; if the slice is too garbled to be sure, leave it out.
2. **The editor** — a point from the footnotes is credited to them: "The
   editor reads …".
3. **Grammar worth stopping for** — an unusual form, a compound's analysis, a
   construction that the English had to rearrange, a word with two senses that
   the verse plays on.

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
Never praise the text or the commentator.

## Check, then report

When the files are written, check that each parses and that its ids are
exactly the verses file's ids, in order:

```bash
bun -e 'const {parse}=require("yaml"),fs=require("fs");for(const p of process.argv.slice(1)){const w="{{WORK}}";const m=parse(fs.readFileSync(`${w}/out/${p}.yaml`,"utf8"));const want=fs.readFileSync(`${w}/verses/${p}.txt`,"utf8").trim().split("\n").map(l=>l.split("  ")[0]);const got=Object.keys(m);console.log(p,JSON.stringify(got)===JSON.stringify(want)?"ok":"MISMATCH",got.length,want.length)}' <part> <part> …
```

Fix any mismatch. Write no scripts of your own and start no sub-agents. End
with the ids you are unsure of, one a line, with the reason.
