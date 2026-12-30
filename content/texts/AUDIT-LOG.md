# Whole-text audit log

What was checked in the whole texts (`content/texts/`), how, what was wrong,
and what was done about it. One entry per audit, newest last. It is a record,
not a backlog: open questions go in *Still open* at the foot of an entry and
move to `INGESTION-QUEUE.md` if they become work.

A fix to a word lives in that text's overrides, with a `note:` where the
reason is not obvious. This log says *why* a batch of fixes was made and where
to find them, so a later reader can tell an author's decision from vidyut's
guess, and a checked passage from an unchecked one.

---

## 2026-11-16 · Nītiśataka, first audit

**Scope.** The whole text as first authored (overrides v1–v4, written by four
parallel passes the same day), plus the build code that resolves overrides.

**Method.**
1. *Text against source.* A script compared every section's `iast` with
   GRETIL's verse (`bharst_1.N`), and transliterated each Devanagari line
   back to IAST to compare with it. Result: 109 of 109 verses match GRETIL.
   Two (93, 96) do not survive the round trip — see *Fixed*.
2. *Metadata.* Edition, licence, credit line, line range, the reader
   chapter's link (`text_id` in `content/readings/_syllabus.yaml`).
3. *Annotation.* An independent reviewer, not shown the authors' reasoning,
   read 25 verses word by word (2, 4, 6, 9, 15, 20, 23, 30, 36, 43, 49, 52,
   58, 60, 66, 72, 74, 77, 83, 84, 90, 97, 100, 106, 108 — 630 padas),
   checked every emendation note against the vulgate, and compared the 14
   verses the graded reader also carries (rd089–rd102).

**Found.**
- About 1.5% of sampled padas had a wrong case, gender or lemma; about 4%
  had some visible defect, counting glosses.
- *Gloss-only overrides hid bad morphology.* An author supplied a gloss and
  left vidyut's wrong analysis beneath it (जनः as neuter जनस्, पतता masculine).
- *Particles kept Monier-Williams's first sense*, which is often a homonymous
  root: वा "going", हि "to send forth", तु "to have authority"; अपि and यदि
  showed run-on grammatical remarks. About 55 places in this text.
- *A build fault.* An override naming lemma दिश् matched vidyut's
  प्रतिदिश् + क्विन्, whose short lemma is also दिश्, and the page showed
  प्रतिदिश्.
- *Metadata.* Correct, except the line range, which began on the heading;
  and the ingestion queue's counts, which were estimates and wrong.
- *Emendations.* 45 checked; all correct and needed. Verse 59's note kept a
  line that, lacking the vulgate's किम्, says the opposite of its meaning;
  verse 71 kept a reading that breaks the metre while 72, 74 and 109 were
  emended on metrical grounds.

**Fixed.**
- Analyses: 84 धीराः (धीर m.), 83 भूषणम् (nom. n., predicate of शीलम्),
  83 प्रभवितुः (gen.), 30 and 102 जनः (जन m.), 90 पतता (n., with महाफलेन),
  58 वा (form), 23 दिक्षु (दिश्), 72 करुणा- (emendation applied to the
  form, not only the lemma), 94 वशगाः (वशग), 43 तृतीया (तृतीय), 100 प्राप्य
  (प्राप्), 36 उद्गच्छत् (उद्गम्); 36 पितरि glossed as a locative absolute.
- 59: the note now gives the vulgate's सुखमास्यते किम् and its sense. An
  override cannot add a word, so the text still prints the edition's line.
- `content/texts/particles.yaml` (new): a gloss for each common indeclinable,
  used in every whole text where no author glossed the word.
- `scripts/build-texts.ts`: an author who names a lemma and an analysis
  without a कृत् no longer gets an alternative carrying one. Nine padas
  across the four texts lost a कृत् tag nobody had asked for (पतिना's णिनि,
  संज्ञा's खल्, …).
- `scripts/nitishataka-text.ts`: names in the text's header the verses whose
  GRETIL typo Devanagari cannot spell (93 avaokate, 96 naivaa), each also
  noted in the overrides; starts the line range after the heading; refuses a
  line that YAML would misread.

**Still open** (taken up in the next entry).
- 1,216 of 2,743 padas carried vidyut's analysis unchanged, and nothing
  recorded whether an author had looked at them.
- Verse 71.

---

## 2026-11-16 · Nītiśataka, second audit: every unreviewed pada

**Scope.** Every pada whose analysis was still vidyut's own, which no author
had confirmed or changed — 1,236 padas, nearly half the text.

**Method.** One worklist per override file (v1–v4), listing each such pada
with its verse. Four reviewers, each confined to its range and its file,
judged every pada in context — case, number, gender, person, tense, voice,
lemma, gloss — and corrected only what was wrong. Then the snapshot was
rebuilt and `bun run check` and `npm run build` passed.

**Found.** 69 corrections in 1,236 padas (5.6%): about 30 wrong analyses —
genders that did not agree (येन, तस्मै with कर्मणे; तेन with पयसा),
wrong stems (सूर्यः read as feminine सूरी, पुरम् as पुर्, महताम् as
feminine महता, मा as a form of अस्मद्), क्त्वा for ल्यप् after a preverb —
and about 40 glosses where Monier-Williams's first sense is not the sense
here (किल "play, trifling", रिपुः "deceitful", शीलम् "habit, custom").
After this pass every pada in the text has been read by a reviewer; the
1.5% morphology rate of the first sample now stands for the remainder.

**Also decided.**
- Verse 71: GRETIL's दूरावलम्बिनो breaks the वंशस्थ; emended to the vulgate's
  भूरिविलम्बिनः, as 72, 74 and 109 were on metrical grounds. The edition's
  text stays in text.yaml; the overrides carry the reading, with a note.
- Verse 38: गम्यताम् is भावे (impersonal; गम् takes no object), not कर्मणि.

**Fixed.** Each line: verse | word | was | now | why.

- 4 | प्रसह्य | अव्यय क्त्वा | अव्यय ल्यप् | preverb प्र selects ल्यप्
- 4 | कोपितं | lemma कुप् (चुरादि 'speak') क्त | lemma कोपि, द्वितीया एकवचन पुंलिङ्ग क्त | causative कुप्+णिच् 'made angry'
- 9 | विलोक्य | अव्यय क्त्वा | अव्यय ल्यप् | preverb वि selects ल्यप्
- 14 | सह | gloss "powerful, mighty" | gloss "with" | postposition with वनचरैः
- 15 | कवयस्त्वर्थं (1) | gloss "gifted with insight…" | gloss "poets" | noun, not adjective
- 16 | किमपि (1) | किम् अव्यय | द्वितीया एकवचन नपुंसकलिङ्ग | agrees with शं, object of पुष्णाति
- 19 | नालङ्कृता (2) | lemma अलंकृत, प्रथमा बहुवचन पुंलिङ्ग | lemma अलंकृ, … क्त | participle, as संस्कृता
- 21 | किमु (2) | gloss "the fifth letter…" | gloss "then (emphatic, with किम्)" | particle उ, not the letter
- 25 | सम्प्राप्यते | सम् / प्र / आप्यते (lemma आप्) | one pada, lemma सम्प्राप्, लट् … कर्मणि | preverbs split off; lemma keeps preverb
- 28 | महतां | महता, द्वितीया एकवचन स्त्रीलिङ्ग, "greatness" | महत्, षष्ठी बहुवचन पुंलिङ्ग, "of the great" | gen. pl. of महत्, not a fem. noun
- 32 | परिवर्तिनि | सम्बोधन एकवचन स्त्रीलिङ्ग | सप्तमी एकवचन पुंलिङ्ग | agrees with संसारे
- 32 | याति | gloss "going; a car" (mw) | "goes to, attains" | finite verb, MW noun gloss
- 33 | द्वयी | lemma द्वयी | lemma द्वय | fem. of द्वय; stem is the masc. base
- 35 | महतां | महता, द्वितीया एकवचन स्त्रीलिङ्ग | महत्, षष्ठी बहुवचन पुंलिङ्ग | gloss had been fixed, analysis not
- 39 | मृतस्य | मृत, षष्ठी एकवचन नपुंसकलिङ्ग | मृ, षष्ठी एकवचन पुंलिङ्ग क्त | the dead man; matches मृतः in 32
- 40 | भवतीति (1) | gloss "to become, be, arise…" (mw) | "becomes" | sense in context
- 46 | तेनाद्य (1) | तृतीया एकवचन पुंलिङ्ग | तृतीया एकवचन नपुंसकलिङ्ग | तेन "therefore" is neuter instr.
- 47 | परुषा | lemma परुषा | lemma परुष | fem. adj., masc. base as stem
- 47 | हिंस्रा | lemma हिंस्रा | lemma हिंस्र | fem. adj., masc. base as stem
- 48 | प्रवृत्ताः | प्रवृत्ता, प्रथमा बहुवचन स्त्रीलिङ्ग | प्रवृत्, प्रथमा बहुवचन पुंलिङ्ग क्त | agrees with षड्गुणाः
- 49 | पयोनिधावपि (2) | gloss "or" | "even" | अपि, "even in the ocean"
- 51 | मा | अस्मद्, द्वितीया एकवचन | मा, अव्यय | prohibitive particle with ब्रूहि
- 54 | स्थिरे | स्थिरा, प्रथमा द्विवचन स्त्रीलिङ्ग | स्थिर, सप्तमी एकवचन पुंलिङ्ग | "in the steady man", like शूरे, मुनौ
- 38 | गम्यताम् | कर्मणि | भावे | intransitive गम्: impersonal, not passive (checked against the schema's PRAYOGA)
- 55 | सत्यं | gloss "true, real…" | gloss "truth" | noun here: if there is truth
- 57 | जुह्वानं | द्वितीया एकवचन पुंलिङ्ग चानश् | द्वितीया एकवचन पुंलिङ्ग शानच्, gloss "offering (oblations)" | हु आत्मनेपद participle is शानच्, not चानश्
- 57 | स्पृष्टो | gloss "to touch…" | gloss "touched" | participle, not the root
- 60 | दिनस्य | षष्ठी एकवचन पुंलिङ्ग | षष्ठी एकवचन नपुंसकलिङ्ग | दिनम् n.; matches rd096
- 64 | केनोद्दिष्टं (1) | gloss "what? how?…" | gloss "by whom" | केन instrumental agent
- 68 | हितमिच्छति (2) | gloss "to seek, search, : 4. and 9…" | gloss "wishes, desires" | garbled MW gloss; sense here
- 71 | नवाम्बुभिर्दूरावलम्बिनो | दूर + अवलम्बिनः (edition kept) | भूरि + विलम्बिनः (lemma विलम्बिन्) | emended to vulgate; GRETIL breaks the वंशस्थ
- 75 | ते | gloss "he she it, that, this" | gloss "they" | context
- 75 | के | gloss "what? how? whence?…" | gloss "who" | masc. pl. interrogative
- 76 | तेन | तृतीया एकवचन पुंलिङ्ग | तृतीया एकवचन नपुंसकलिङ्ग, gloss "that" | agrees with पयसा (n.)
- 76 | तेन#2 | तृतीया एकवचन पुंलिङ्ग | तृतीया एकवचन नपुंसकलिङ्ग, gloss "that" | agrees with जलेन (n.)
- 76 | सतां | gloss "being, existing…" | gloss "of the good" | सत् as noun, the good
- 83 | प्रभवितुर्धर्मस्य (2) धर्मस्य | gloss "steadfast decree, statute" (mw) | gloss "of righteousness" | MW first sense wrong in context
- 83 | शीलं | gloss "habit, custom, usage" (mw) | gloss "good character" | sense in context
- 85 | कृत्वाखुर्विवरं (1) कृत्वा | gloss "to do, make, perform…" (mw) | "having made" | gloss for the absolutive
- 85 | कृत्वाखुर्विवरं (3) विवरम् | द्वितीया एकवचन पुंलिङ्ग | द्वितीया एकवचन नपुंसकलिङ्ग | विवर is neuter
- 86 | मनुष्याणां | gloss "human, manly" (mw) | "of men" | noun, not adjective
- 86 | महान्रिपुः (1) महान् | gloss long mw list | "great" | trim to sense
- 86 | महान्रिपुः (2) रिपुः | gloss "deceitful, treacherous" (mw) | "an enemy" | wrong sense
- 86 | बन्धुः | gloss "connection, relation" (mw) | "friend, kinsman" | wrong sense
- 87 | सन्तः | lemma सन्त, प्रथमा एकवचन पुंलिङ्ग | lemma सत्, प्रथमा बहुवचन पुंलिङ्ग | plural of सत्, agrees with सन्तप्यन्ते
- 87 | रोहति | gloss "to ascend, mount" (mw) | "grows again" | sense in context (tree)
- 87 | पुनश्चन्द्रः (2) चन्द्रः | gloss "glittering, shining" (mw) | "the moon" | noun sense
- 87 | दुःखेषु | gloss "uneasy, uncomfortable" (mw) | "in sorrows" | noun, not adjective
- 88 | यस्य | gloss "who, which, what…" (mw) | "whose" | genitive gloss
- 88 | किल | gloss "play, trifling" (mw) | "indeed, as is known" | particle, not noun
- 88 | तद्व्यक्तं (1) तत् | प्रथमा एकवचन नपुंसकलिङ्ग, gloss "he she it" | अव्यय, "so, therefore" | adverbial तत्
- 88 | तद्व्यक्तं (2) व्यक्तम् | द्वितीया एकवचन पुंलिङ्ग | प्रथमा एकवचन नपुंसकलिङ्ग | predicate "it is clear"
- 89 | सुविचार्यैव (1) सुविचार्य | lemma सुविचार्य, अव्यय | lemma विचर्, अव्यय ल्यप् | ल्यप् absolutive (वि + चर् णिच्)
- 90 | यान्त्यापदः (1) यान्ति | gloss "going; a car" (mw) | "go, come" | verb, not noun
- 91 | विलोक्य | अव्यय क्त्वा | अव्यय ल्यप् | prefixed root takes ल्यप्
- 93 | क्षमः | lemma क्षम्, प्रथमा बहुवचन स्त्रीलिङ्ग | lemma क्षम, प्रथमा एकवचन पुंलिङ्ग | agrees with कः
- 95 | येन | तृतीया एकवचन पुंलिङ्ग, gloss mw | तृतीया एकवचन नपुंसकलिङ्ग, "by which" | refers to कर्मन् (n.)
- 95 | विष्णुर्येन (2) येन | तृतीया एकवचन पुंलिङ्ग | तृतीया एकवचन नपुंसकलिङ्ग | refers to कर्मन् (n.)
- 95 | येन#2 | तृतीया एकवचन पुंलिङ्ग | तृतीया एकवचन नपुंसकलिङ्ग | refers to कर्मन् (n.)
- 95 | सूर्यो | lemma सूरी, प्रथमा बहुवचन स्त्रीलिङ्ग | lemma सूर्य, प्रथमा एकवचन पुंलिङ्ग | wrong stem
- 95 | तस्मै | चतुर्थी एकवचन पुंलिङ्ग | चतुर्थी एकवचन नपुंसकलिङ्ग | agrees with कर्मणे
- 96 | काले | lemma काला, प्रथमा द्विवचन स्त्रीलिङ्ग | lemma काल, सप्तमी एकवचन पुंलिङ्ग | "in time"
- 98 | मा | lemma अस्मद्, द्वितीया एकवचन | lemma मा, अव्यय | prohibitive particle with कृथाः
- 99 | गुणवदगुणवद्वा (1) गुणवत् | प्रथमा एकवचन नपुंसकलिङ्ग | द्वितीया एकवचन नपुंसकलिङ्ग | agrees with object कार्यजातम्
- 99 | गुणवदगुणवद्वा (2) अगुणवत् | प्रथमा एकवचन नपुंसकलिङ्ग | द्वितीया एकवचन नपुंसकलिङ्ग | agrees with object कार्यजातम्
- 102 | पुरं | lemma पुर्, द्वितीया एकवचन स्त्रीलिङ्ग | lemma पुर, प्रथमा एकवचन नपुंसकलिङ्ग | predicate nominative with भवति
- 102 | यस्यास्ति (2) अस्ति | gloss "to be, live, exist…" (mw) | "is, there is" | trim to sense
- 105 | कृतस्य | lemma कृत, षष्ठी एकवचन पुंलिङ्ग | lemma कृ, … क्त | participle of कृ
- 109 | स्वाम् | lemma स्वा | lemma स्व | stem is स्व

**Still open — conventions, not errors.** The reviewers met the same
question in several forms and left the words as they were:
- *Derived verbs.* A causative is filed now under its stem (विलोकि, संकोचि,
  कोपि), now under the root (वृ for वारयितुम्, अवधृ for अवधार्या).
- *Past participles.* Some under the participle (हुत, जात, उद्दिष्ट), some
  under the root with क्त (अलंकृ, कृ).
- *Prefixed lemmas.* The text keeps the preverb (प्राप्, सम्प्राप्); the graded
  reader uses the bare root (आप्). A learner moving between them sees both.
- *Two-gendered nouns* (दिन, पार्श्व) and readings where both are defensible
  (नमः as noun or अव्यय; तत् in तद्व्यक्तम् as pronoun or adverb).
One rule for each, written into `docs/AUTHORING.md`, and a pass applying it
across all whole texts, would close these.

---

## 2026-11-16 · Sources moved to Ambuda's GRETIL fork, and vendored

**Scope.** Every source text, and the four whole texts built from them.

**Done.** GRETIL is closing, so the sources are now committed under
`data/sources/` and pinned by sha256 in `data/texts.json`: Ambuda's fork of
GRETIL (`ambuda-org/gretil`, TEI, commit `96e9622`) for the fifteen GRETIL
texts, plus its Bhāgavata and Krishnacharya's Southern Ayodhyākāṇḍa;
SARIT's Kumbhakonam Mahābhārata, unchanged; GRETIL's own plain text, kept
beside each as `archive`; and the OCR of the three condensed books.
`scripts/lib/tei.ts` reads them all.

**Checked.** Each section of each whole text against Ambuda's TEI, ignoring
punctuation and spacing:
- Kaṭha (119 sections), Pañcatantra tale (9), Vetāla (176): every section
  found verbatim. Only their source references changed: GRETIL line numbers
  became TEI references (KaU_1.1–6.18, Panc_1.21 …, SoKs_12.8.21–196).
- Nītiśataka (109): rebuilt from the TEI by `scripts/nitishataka-text.ts`.
  One word differs from GRETIL: verse 4, where Ambuda corrects मूऋख to
  मूर्ख. Its override was re-keyed and its note now says so. Ambuda keeps
  GRETIL's other typos here (विशेषाअतः, सन्त्यजनति …), so their overrides stand.
- The Mahābhārata matcher (`bun run mbh`) reproduces `selection.json` byte
  for byte from the vendored copies.

**Found in Ambuda's TEI** (a mass conversion, as GRETIL's was): in the
Nītiśataka, the first pāda of verses 8, 14, 46 and 48 sits in a `<p>` before
its verse, and verse 66 is a `<p>` of its own. The TEI reader reports markup
as it is; the Nītiśataka builder mends these and says so in its header. The
Pañcatantra has a stray `>` inside a word (`praṇay>atirekād`), outside the
tale we carry.

---

## 2026-11-16 · Rāmāyaṇa sources: the "Southern" Ayodhyā is not

GRETIL's `sa_vAlmIki-rAmAyaNa-southern-2`, headed as T. R. Krishnacharya's
Southern recension (Kumbhakonam, 1905), was compared verse by verse with the
critical Ayodhyākāṇḍa: 2,624 of 3,160 verses identical, most of the rest a
typo or a numbering shifted one place, 86 absent. It is the critical text,
renumbered, not the Southern recension. It stays vendored, with this note,
and is not used. The condensed Rāmāyaṇa is matched into the critical text
throughout; its 15 placements in the file were mapped to the critical verse
of the same number (at most two letters apart). The 214 verses the 1935 book
quotes from the vulgate wait for a Kumbhakonam text.

---

## 2026-11-16 · Condensed Rāmāyaṇa: 214 verses read from the scan

**Scope.** The verses the 1935 book quotes from the vulgate, absent from the
critical edition, whose text could come only from the book's scan.

**Method.** Each verse cropped from the scan (archive.org layout →
page and box; crops committed). Two machine readings (archive.org's OCR,
Tesseract san+hin) as hints only. Two independent transcribers per crop;
agreement letter for letter settles a verse; every disagreement, and every
shared reading either flagged as uncertain, decided by a third reader from
the image. A blind re-reading of 20 random agreed verses measured the
agreed set.

**Found.** Keyers agreed on 174 of 214 (81.3%). Of the 40 adjudicated, 24
confirmed the shared reading, 4 went to A, 6 to B, 6 to neither. Blind check:
20 of 20 identical — no residual error found; at that sample size the agreed
set's error rate is very probably below 15%, and independent agreement makes
it likelier far lower. The machine readings were wrong in almost every
verse (ददो for ददौ, broken conjuncts): double keying, not OCR, is what makes
this text trustworthy.

**Kept as printed.** Misprints in the 1935 book (वर्पाणि, नगराचूर्णं,
वपुरार्स्थाय …) stay in the text, as GRETIL's do, to be corrected in the
overrides with a note.

**Still open.** Six readings the adjudicator called best-effort on damaged
print (1038, 4123, 9245, 1832, 7546, 17341/17400); and the whole set is to
be replaced by the Kumbhakonam text when it comes (TODO.md).

---

## 2026-11-16 · Calibrating the screeners, on the Nītiśataka

**Question.** Which cheap checks can stand in for a careful reader, and how
much do they miss?

**Answer key.** The Nītiśataka rebuilt as it stood after its author pass,
before either audit (overrides from commit e88e728, no particle table), set
against today's: 50 words whose analysis or segmentation the audits changed,
193 whose gloss alone they changed.

**Measured** (a "catch" is a flag on a word the audits corrected):

| tier | flags | analysis errors caught | gloss errors caught |
|---|---|---|---|
| mechanical (`audit-mechanical.ts`: derive the form the analysis claims) | 41 words | 3 / 50 | 7 / 193 |
| Haiku screener, one pass over the text | 93 | 15 / 50 (30%) | 43 / 193 (22%) |
| Sonnet screener, verses 1–27 only | 12 | 1 / 6 | 3 / 37 |
| Haiku screener, verses 1–27 (same range) | 9 | 1 / 6 | 3 / 37 |

**Read.** The mechanical check is free but sees little: most errors make a
real form (भूषणम् is accusative masculine and nominative neuter alike). One
screening pass catches a quarter to a third of errors, Haiku and Sonnet alike —
the method, not the model, is the limit. What caught the errors was the
exhaustive second review of every unreviewed pada (the second audit above).

Of the screeners' high-confidence flags on words the audits had left alone,
most were wrong: six were deliberate emendations whose notes the worklist did
not show (fixed: `text-worklist.ts` now prints notes), others misread a
bahuvrīhi or an ablative. Two were real misses of both strong audits, now
fixed: verse 69 हि glossed "and" (→ "for, indeed"), verse 98 कृथाः glossed
"place, put" (→ "do"). Independent cheap eyes find what careful ones missed;
they cannot replace them.

**So the audit of a text is** (`docs/AUDITING.md`): the mechanical check;
the exhaustive strong review of every pada an author did not touch; Haiku
screeners as an extra independent layer, each flag judged by a strong model;
and a blind strong sample to measure what remains.

## 2026-11-16 · Condensed Rāmāyaṇa: second-reader audit, and a blind sample

**Tier 2 (an independent strong reader, every pada the author let stand):**
16 batches, 10,894 padas, 109 corrected (1.0%); per batch 0–15. The mechanical
flags were mostly noise here: 657 raised, 14 upheld. One batch (r15, 6.83.31–
6.101.31) corrected nothing in 595 padas, unlike every other, and is being read
a second time.

**Blind sample (tier 5):** 120 padas drawn at random from the whole text
(seeded; 62 vidyut's own, 42 an author's pick, 16 an author's), judged without
knowing their source: 119 right, 1 wrong — अहम् glossed "base of the first
person, as used in comp.", which is Monier-Williams's note on the stem अस्मद्,
not a meaning. The judge worked quickly; a second sample is owed before the
figure is relied on.

**The fault was general.** 2,398 padas across the whole texts (1,657 अस्मद्,
741 युष्मद्) showed MW's stem note as their gloss. Fixed at the source:
content/texts/pronouns.yaml glosses the personal pronouns by number and case
(अहम् "I", मम "my", त्वया "by you"), applied by build-texts.ts as the particles
table is, where no override gives a gloss.

**r15, read again:** 595 padas, 4 corrected (the first reader found none), and 9
wrong गण tags the override format could not then express (below).

**Second blind sample:** 150 padas (seed 7741: 80 vidyut's own, 49 picks, 21
authors'), a slower judge told to construe each verse first: 145 right, 5 wrong
(3.3%). Three of the five were the builder's, not any author's, and each was
general:

- **चानश् for शानच्.** The two suffixes spell alike (कुर्वाणः), and vidyut lists
  चानश् (habit, age, ability) first. build-texts.ts now takes शानच्, the plain
  present participle, wherever vidyut offers it for the same lemma, case,
  number and gender: 92 padas retagged across the texts (136 चानश् → 44, the
  rest having no शानच् reading to take). An author who writes चानश् keeps it.
- **"क्त णिच्" read as कृत् णिच्.** parseA took any unknown term for the कृत्, so
  an author's "क्त णिच्" (396 analyses so written) lost the क्त and named णिच्
  as the suffix. parseA now knows the सनादि suffixes and the ten गणs: 208
  causative participles now read क्त + णिच्. An author may also name a गण now
  (भ्वादि, चुरादि …), which the r15 re-reader needed.
- One causative (अरोचयत्) looked unmarked only in the one-line analysis; the
  reader's terms carried णिच् all along.
The other two (an epic ātmanepada future tagged passive; विहाय's lemma without
its preverb) are single faults; the second waits on the lemma convention.

## 2026-11-16 · Condensed Bhāgavata: second-reader audit

**Tier 2:** 13 batches, 7,724 padas the authors let stand, read again: 137
corrected (1.8%); per batch 2–27. The mechanical flags: 550 raised, 40 upheld.
The readers worked from scripts/audit-worklist.ts (new), which prints a run's
unchanged padas and its mechanical flags. The builder fixes found in the
Rāmāyaṇa's sample (pronoun glosses, शानच्, सनादि) were in place before this
pass. A blind sample (150 padas, seed 4242) is being judged.

**Blind sample:** 150 padas (seed 4242: 51 vidyut's own, 57 picks, 42
authors'), judged as the Rāmāyaṇa's second sample was: 148 right, 2 wrong, both
the same builder fault. An author who corrected a pada's analysis without
naming its lemma got vidyut's short lemma, the root without its preverb
(आगत्य: गम्, आक्रम्य: क्रम्). build-texts.ts now keeps vidyut's full lemma in that
case. Across the whole texts, ल्यप् forms in आ- with a bare-root lemma: 27 → 0
(Rāmāyaṇa), 37 → 0 (Bhāgavata), 65 → 0 (Mahābhārata); every text still 0
problems.

## 2026-11-16 · Pañcatantra: padas shifted after a free-standing "!" or "?"

Reported by two authors. Jha's edition sets "!" and "?" apart from the word;
cheda does not count such a token as a word, so its word numbers ran one short
of ours after it, and each pada landed on the word before its own. 2,358 words
stood after such a mark in their line. Where an author noticed, they re-split
the word whole (none had fixed one by pada number, so nothing was misapplied);
where none did, the reader showed a neighbour's analysis with no problem
reported. snapshot-text.ts now maps cheda's numbering onto the words that hold
Devanagari; the Pañcatantra was re-snapshotted, and the finished batches
(p01–p04) still report 0 problems. No other text has such tokens.

## 2026-11-16 · Condensed Mahābhārata: second-reader audit

**Tier 2:** 24 batches, 16,372 padas the authors let stand, read again: 182
corrected (1.1%); per batch 2–24. The mechanical flags: 666 raised, 63 upheld.
A blind sample (150 padas, seed 9119) is being judged.

While this ran, the build's paradigm check (check-paradigm-lit.ts) was found
to count 36 whole-text padas as mismatches that were only sandhi: a visarga
dropped before a vowel or a voiced sound (देवक्या for देवक्याः). The check now
accepts the cell's form less its final visarga for whole texts (counted
apart); the graded readings, typed as padas, keep the strict comparison.

**Blind sample:** 150 padas (seed 9119: 81 vidyut's own, 45 picks, 24
authors'): 147 right, 3 wrong — an ātmanepada perfect tagged passive (जहृषाते),
a printed word's gloss on its first pada (अद्य "even now"), and a causative
absolutive without णिच् (मोक्षयित्वा).

The first was general: an author who wrote an analysis without naming a voice
got vidyut's first match, often a passive. build-texts.ts now prefers the
active (or voiceless) reading in that case, taking a passive only when named
or when nothing else fits: picks tagged कर्मणि across the texts, 280 → 194.
Twenty-six ātmanepada perfects still read passive, vidyut offering no active
reading of them; with the ~70 causative absolutives lacking णिच् (some are
चुरादि, rightly unmarked), they wait on the lemma convention's harmonising
pass (TODO.md).

---

## 2026-11-16 · Source slips corrected in the printed line

**Scope.** The Rāmāyaṇa, Bhāgavata and Mahābhārata condensations and the
Nītiśataka. Not the Pañcatantra, whose overrides were being audited at the
same time.

**Why.** Where the source mistyped a word, the authors corrected it only in
the analysis (an override `split` with a note, e.g. Bhāgavata 1.1.4's ईशयः
split as ऋषयः): the reader still printed the slip. Now
`content/texts/<id>/corrections.yaml` corrects the printed line, and the
reader's rail shows the source's reading as "printed: …"
(`content/texts/OVERRIDES.md`, *Corrections*). `text.yaml` is untouched.

**Method.** Candidates: every override whose note says the source has a slip,
misprint or typo, reads or prints one word for another, drops an avagraha
and the like — 602 words with a different form in view. For a `split`, the
padas joined by the build's sandhi (`scripts/lib/sandhi.ts`, with the next
word in view for the final sound) gave the proposed form; for a `fix`, it was
written by hand. Each candidate was read against its note.

**Corrected, 469 words:** Mahābhārata 366, Rāmāyaṇa 52, Nītiśataka 26,
Bhāgavata 25 — letters dropped, doubled or transposed (राकसः, पार्तः,
युधिष्ठिष्ठिरे), व/ब, प/ष, म/भ confusions, stray vowel signs (रूपेणि), dropped
avagrahas (सोभिवाद्य), garbled encodings (रातृईः). Where the edition runs two
words together, only the slip inside was corrected (धर्मपरंलके →
धर्मपरंलोके), leaving the run-together for later. The overrides were re-keyed
to the corrected word (`scripts/apply-corrections.ts`) and the four texts
re-snapshotted.

**Rejected, 135** — left as override notes, the line as printed:
- 55 notes on grammar or sense, with no slip in the word (a visarga dropped
  by sandhi, a construction explained);
- 22 an editorial emendation or another edition's reading where the printed
  word is a real form (प्राप्यसे → प्राप्स्यसे, नद्यः → नद्याः);
- 17 where the right form is two words, or the edition breaks one word in two
  — a correction was one word for one word. The breaks are joined since (see
  below); what is left needs one printed word split into two, or is a break
  tangled with a misprint: Rāmāyaṇa 2.67.2, 6.55.79+1; Bhāgavata 10.3.8;
  Mahābhārata adi-1-107-52, adi-1-174-4, drona-7-191-54, bhisma-6-119-66;
  Nītiśataka 74, 87;
- 12 orthographic conventions or variant spellings (सत्व, किल्विष, सांत्वयामास,
  a sandhi left unmade);
- 11 the author marked doubtful or a guess;
- 10 where the printed form is correct sandhi;
- 5 metrical licences (आर्ष);
- 3 where the join was not the right printed form.

The candidates were found by the notes' wording, so a slip whose note says it
some other way, or that has no note, is not here yet.

**The Pañcatantra, after its audit closed.** The same search and review over
its overrides (the authors' and the auditors' notes): 498 candidates.
- *Corrected, 292 words*, of the same kinds — and one stray character of the
  e-text's encoding (æ, 1.224+32) dropped.
- *Rejected, 206*: 94 editorial readings where the printed word is a real
  form (the critical text's, the verse as usually read, a grammatical
  emendation); 53 notes on grammar or sense, or the edition's free-standing
  "!" and "?"; 24 conventions or variant spellings (an unmade sandhi, ञ्च for
  ं); 18 correct sandhi; 10 marked doubtful; 6 that need two words; 1 bad
  join.

**Broken words joined.** A correction can now drop a printed token (`to: ""`):
the first piece takes the whole word, the stray piece goes, and its printed
reading shows with the whole ("printed: प्रतिवस ति"); its override padas move
into the whole word's (`scripts/apply-corrections.ts`). Joined:
- Pañcatantra, 11: 1.119+4, 1.248+31, 1.311+3 (प्रतिवस ति, the last problem
  `bun run check` had), 1.343, 2.18+1, 3.122, 3.215+10, 3.226, 4.7, 4.43+2,
  5.73+3; and तस्य printed twice at 1.258+5, one dropped.
- Rāmāyaṇa, 4: 1.75.12, 2.50.14 (three pieces), 2.62.14 (two words).
- Bhāgavata, 2: 1.19.4, 10.13.10; and 10.13.13, where the space falls in the
  wrong place, re-divided (विरमत इहानेष्ये) without a drop.
- Mahābhārata, 1: shanti-12-91-15.
Not joined: Pañcatantra 1.326, where the break falls across a line and the
second piece is itself misprinted (नान्यवद्धृष्यन्ति).

Totals in `corrections.yaml`: Mahābhārata 368, Pañcatantra 316, Rāmāyaṇa 61,
Bhāgavata 31, Nītiśataka 26 entries. `bun run check` passes with no problem in
any text.

## 2026-11-16 · Pañcatantra: second-reader audit and blind sample

**Tier 2:** 36 batches, 23,290 padas the authors let stand, read again: 332
corrected (1.4%); per batch 2–44. The mechanical flags: 881 raised, 74 upheld.
One batch (t18) corrected nothing; read a second time, it gave 3. The first
batch's 44 were mostly the pronouns' MW stem notes ("he she it, that, this"),
fixed for every text in the builder (pronouns.yaml by gender and number).

**Blind sample:** 150 padas (seed 3131: 66 vidyut's own, 52 picks, 32
authors'): 148 right, 2 wrong, both glosses — one author's (स्थान- "the
city"), and one general: a verb form nobody glossed showed its root's whole MW
entry, cut off mid-word (करोषि, 798 such forms in the texts). build-texts.ts now
keeps the root's first sense group, at most three senses.

The judge also noted that passive participles (भक्ष्यमाणः, शानच्) carry no
कर्मणि marker where finite passives (उच्यते) do. Left as is, with the lemma
convention, for the harmonising pass.

## 2026-12-11 · Rāmāyaṇa (whole): blind sample, and what it showed

The author passes (ra01–ra47) left 125,271 of 254,976 padas as vidyut gave
them. Before reading those again, a blind sample measured them.

**Blind sample:** 150 padas (seed 7171: 88 vidyut's own, 44 picks, 18
authors'): 139 right, 11 wrong (7.3%), every one vidyut's own (11 of 88).

**Seven were glosses, and general.** MW's first sense was the default for
any word nobody glossed, and the epic's commonest words open badly: ततस्
"used for the abl. of" (1,344 padas), रावण "causing to cry", सीता "a
furrow", पर्वत "knotty", रक्षस् "guarding". content/texts/lemmas.yaml now
glosses eighty of the poem's names and nouns, and particles.yaml twenty-five
more indeclinables, ranked by how often the default showed; a second sense
stays where another text needs it (खर "hard, harsh; Khara"). All seven are
fixed by the tables.

**Four were case, and alike.** Each was an object that vidyut read as
nominative, in a form that can be either: अनुत्तमम्, तौ, अवशेषम्, and यत्
kept with a passive (यदुक्तस्त्वम् "what you were told"). The same four verses
held eight more of the kind, now fixed. A form that is equally nominative and
accusative is where the unreviewed padas are weakest, and the next pass reads
those.

**Causative passives.** 38 author analyses of a causative passive participle
(वार्यमाण, निपात्यमान) lacked कर्मणि; it is added. The one-line analysis also
dropped प्रयोग for every participle, so even the 241 that carried कर्मणि read
as active; fmtA now shows it, as termsOf always did.

**Causative lemmas.** 47 analyses named the causative stem as the lemma
(निपातय्, अभिवादय्); they now name the root with its preverbs (निपत्, अभिवद्)
and carry णिच्, as the Bhāgavata's do. Curādi verbs take the root alone
(पीड्, भूष्, कॄत्); denominatives keep their stems (नमस्य्, असूय्).

**The pass on those forms.** 6,333 padas still vidyut's own had a form that is
equally nominative, accusative or vocative (neuter -म्, -आनि; duals in -औ,
-ए). Five readers construed each verse and changed 1,996 (31.5%), nearly all
to the accusative: वाक्यम् अब्रवीत्, तत् श्रुत्वा, objects of gerunds and
infinitives, accusatives of extent and manner. I checked 40 of their changes
against the verses and all the 53 that went to another case: every one held,
except that a few forms also had the wrong number or gender (गरीयसी is a
feminine singular, not a neuter dual; कुब्जे and सीते are singular
vocatives), now set in full. Five author analyses on the same verses were
wrong the same way and are fixed (हतं and निःसंज्ञं as objects of दृष्ट्वा and
बन्ध).

## 2026-12-12 · The same pass on the Bhāgavata and the smaller texts

The Rāmāyaṇa's pass on forms equally nominative, accusative or vocative was run
on every other whole text: 7,634 padas still vidyut's own. Readers construed
each verse as before.

**Bhāgavata.** 1,659 of 5,170 changed (32%), again nearly all to the
accusative. Three listed words were not found in their verses and were left. A
word that appears twice in one verse (पदं, धनं, स्नानं) was set by its own
key, not by the first match. Six more, met while checking, were set by hand:
तुर्ये and क्षेमे are locatives, not duals, and उपतिष्ठन्ति is a present of
उपस्था.

**The smaller texts.** 80 of 2,464 changed across the condensed Bhāgavata,
Rāmāyaṇa and Mahābhārata, the Kaṭha, the Nītiśataka, the Pañcatantra and the
first Vetāla tale. Their authors had read most of these verses already, which
is why so few changed.

I checked 80 changes against the verses in four samples; all held. A few
Bhāgavata verses stay uncertain and are left as vidyut reads them: 12.13.5–8,
यत् in 12.12.49 and 64, 6.9.11, कति in 11.15.2, and 11.16.2.

## 2026-12-27 · mahabharata-10-sauptika, read through twice

The first parvan of the whole Mahābhārata: 7,272 words, cut and analysed by
program from the texts already read here (`docs/READING-A-TEXT.md`), then
corrected by readers.

**First reading.** Every word of every chapter: 2,208 corrected (30%), most of
them a gloss. The edition's misprints are in `corrections.yaml`.

**Second reading.** Another reader took every word again: 294 corrected (4%),
160 for a wrong cut or analysis and 134 for the gloss alone. 21 of the 160 were
only a missing णिच् or कर्मणि.

**Blind sample.** 45 verses drawn at random, 380 words, by a reader who saw
neither list: no wrong cut or analysis and one wrong gloss (यदु in 10.12.15,
corrected). With none found in 380, the true rate of wrong analyses may still
be as high as about one word in 125.

**Doubts left as printed.** स्थिता 10.1.13 (स्थित्वा?), पातयामास 10.1.39, देवम्
10.2.8 (दैवम्?), निकृत्या 10.3.31 (निकृत्य?), अनयः 10.5.6, देवीम् 10.7.59
(वेदीम्?), कृतः 10.7.64, वः 10.8.128, अनयत् 10.8.136 (अनयन्?), निरायन्तम्
10.9.5, 10.10.5 (no verb), शोष्यते 10.10.25, मतः 10.15.34 (रतः?), आलोकात्
10.16.14, हृष्टाम् 10.16.20 (कृष्णाम्?).

**Lost words.** A later test (below) found four words that had lost an अपि
(10.8.97, 10.12.6, 10.17.21) or were a misprint nobody had mended (नादं for नाहं,
10.4.27). All are corrected; the blind sample's 45 verses had missed them.

## 2026-12-27 · mahabharata-11-stri, read through twice

7,402 words, 26 adhyāyas. SARIT gives adhyāya 22 in the place of 21 as well, so
21 is left out (`LEFT_OUT` in `scripts/mahabharata-text.ts`), and the page says so.

**First reading.** 2,010 words corrected (27%). In all, 153 misprints of the edition are
mended.

**Second reading.** 366 corrected (5%): 169 for a wrong cut, analysis, lemma or
letter and 197 for the gloss alone.

**Blind sample.** 45 verses at random, 407 words: three wrong analyses and no
wrong gloss, about one word in 135. One was a lost अपि (अथाप्यमानिनः, 11.4.15).

**Lost words.** The drafting model had learnt a join that swallows अपि after च or
अथ. `read-text.ts show` now marks a word when a consonant of the print is in none
of its padas. Run over both parvans it found this fault in three more words of the
Strīparvan (11.7.22, 11.16.15, 11.17.29), now corrected; over every other text on the site it
found no word of ours that had lost one. The model no longer learns such joins.

**Doubts left as printed.** सम्परिष्वक्तः 11.5.8, अवलम्बिनः 11.5.16, ते 11.6.6,
अधर्मे 11.13.12, अभि 11.17.12, परिविंशम् 11.19.15, मनः 11.25.8 (a compound's
first member printed apart), आलक्षाणाम् 11.26.10, सङ्कर्षणा लोकाः 11.26.23,
अन्वशासत 11.26.39.

## 2026-12-28 · mahabharata-01-adi, read through twice

104,245 words, 260 adhyāyas and the closing verses, in batches of about 4,000 words. The figures of each
batch are in `content/texts/mahabharata-01-adi/rounds.tsv`.

**First reading.** 15,725 words corrected in cut or analysis (15%) and 14,706 in the
gloss alone (14%). In all, some 1,370 misprints of the edition are mended.

**Second reading.** 1,329 corrected in cut or analysis (1.3%) and 2,294 in the gloss
alone (2.2%). From chapter 72 on the second reader had Nīlakaṇṭha's notes; chapters
1–71 have since been read once more with them (below).

**Blind sample.** 45 verses at random, 385 words: three wrong analyses, about one
word in 130, and six wrong glosses, about one in 65. All are corrected.

**What the sample showed.** Two of the six glosses had one cause: a word governed by
सह or सार्धम् glossed "by" and not "with". A search of the whole parvan found 29 such,
and eight places where ते beside a verb of telling was "your" and not "to you". They
are corrected; the first readers of later parvans are asked to look for both.

**Doubts.** 55, listed in `content/texts/mahabharata-01-adi/doubts.txt`.

## 2026-12-28 · Ādi 1–71, Sauptika and Strī, read again with Nīlakaṇṭha

These were read before the notes of the 1929 edition were brought in. A reader who had
the notes went through them once more.

| Text | Words | Cut or analysis | Gloss alone |
|---|---|---|---|
| Ādi 1–71 | 30,849 | 116 (0.4%) | 394 (1.3%) |
| Sauptika | 7,259 | 19 (0.3%) | 55 (0.8%) |
| Strī | 7,391 | 11 (0.1%) | 63 (0.9%) |

Several doubts logged earlier are settled: स्थित्वा 10.1.13, निकृत्य 10.3.31, अनेयः 10.5.6,
निवारयन्तम् 10.9.5, गत्वा 1.61.27, अधर्मं 11.13.12. वेदीम् 10.7.59 is mended from
10.7.13–14, not from the notes. What is still in doubt is in each text's `doubts.txt`.

## 2026-12-28 · mahabharata-02-sabha, read through twice

The whole parvan: 40,136 words, 103 adhyāyas. The second reader had Nīlakaṇṭha's notes,
which we found for 91 of the chapters.

**First reading.** 6,245 words corrected in cut or analysis (16%) and 5,139 in the gloss
alone (13%). In all, 1090 misprints of the edition are mended.

**Second reading.** 279 corrected in cut or analysis (0.7%) and 698 in the gloss alone
(1.7%).

**Blind sample.** 45 verses at random, 370 words: two wrong analyses, about one word in
185, and three wrong glosses, about one in 125. All are corrected.

**What a search showed.** Words governed by सह and glossed "by": six, corrected. In
2.51.43 the glosses had slipped by one word, so that विष्णुः was "with Brahmā". A search
for the same fault found no other here and three in the Ādi (1.64.137, 1.191.3, 1.196.17),
all corrected. It is now part of finishing a parvan: `read-round.ts slips`.

**Doubts.** 47, listed in `content/texts/mahabharata-02-sabha/doubts.txt`.

## 2026-12-28 · mahabharata-03-vana, read through twice

The whole parvan: 112,586 words, 313 adhyāyas with text (109 and 110 are empty in the
source). The second reader had Nīlakaṇṭha's notes where we found them.

**First reading.** 28,287 words corrected in cut or analysis (25%) and 10,170 in the gloss
alone (9%). In all, 3,526 misprints of the edition are mended.

**Second reading.** 818 corrected in cut or analysis (0.7%) and 2,392 in the gloss alone
(2.1%).

**Blind sample.** 45 verses at random, 344 words: six wrong analyses, about one word in 57,
and one wrong gloss. That is three times as many wrong analyses as in the Sabhāparvan. All
are corrected, and each was looked for elsewhere.

**What a search showed.** We looked through the five parvans read so far.

- उषित "having dwelt" was given to the root आवस् and not to वस्: 49 places.
- A neuter noun was called masculine where the ending does not show which it is, most often
  युद्धे "in battle": 58 places.
- In a speaker's line the name was sometimes called part of a compound with उवाच, or was
  glossed with another sense of the word (मयः as "consisting of", for the Asura Maya), or
  was a misprint. The readers were never shown these lines. We read all of them, and
  corrected 323 words.
- Words governed by सह and glossed "by": 36, all in the Vana.

The search for odd genders and the list of speakers are now part of finishing a parvan:
`read-round.ts slips`.

**Doubts.** 59, listed in `content/texts/mahabharata-03-vana/doubts.txt`.

## 2026-12-28 · mahabharata-04-virata, read through twice

The whole parvan: 34,751 words. The second reader had Nīlakaṇṭha's notes where we found them.

**First reading.** 7,526 words corrected in cut or analysis (22%) and 2,796 in the gloss
alone (8%).

**Second reading.** 794 corrected in cut or analysis (2.3%) and 863 in the gloss alone
(2.5%). Most of the 794 are in adhyāyas 59–66, where the first reader stopped at 61.51 and
the second had the rest from the draft. Those 3,481 words were read a third time: 10 were
corrected in cut or analysis and 13 in the gloss.

**Blind sample.** 45 verses at random, 368 words: six wrong analyses, about one word in 61,
and two wrong glosses. All are corrected, and each was looked for elsewhere.

**What a search showed.** The ल्यप् of a causative (निवेश्य, स्थाप्य) was often not marked णिच्.
It is now, in the six parvans read so far.

**Doubts.** 27 lines, in `content/texts/mahabharata-04-virata/doubts.txt`. In the source
4.70.20 repeats verse 19.

## 2026-12-28 · How each word is formed: the lines for 372 sūtras

The reader's pane shows the steps by which vidyut makes a word, each with a line of English
(`content/rules-in-words.yaml`, `content/formed-indeclinables.yaml`).

**Second reading.** All 392 lines were read against the Kāśikā and against the words they
stand beside. 117 were corrected: some 30 were false of a word shown or left out a condition
that matters, and most of the rest could not be understood without the line before.

**Sample.** 150 words at random: 14 had a wrong sūtra, a wrong state or a wrong order, most
often the case ending put on before the feminine affix. Each fault was mended wherever it
occurs (`mend` in `scripts/build-formed.ts`). The mended steps have not been sampled again.

## 2026-12-28 · The Araṇyakāṇḍa in our own translation

2,060 verses in 71 chapters, with 1,593 notes, read with Rāma's Tilaka and with Govindarāja.

**First pass and second.** One translator drafted each chapter from the Sanskrit and both
commentaries. Another checked every verse and note against the same and corrected it: most
often a word left out, a comment credited to the wrong commentator, or a word added without
brackets.

**Blind sample.** 80 verses at random, read by someone who saw neither pass: none with a
wrong sense or a false note, and eight awkward or unclear in the English. All eight are
corrected.

**Our Sanskrit.** The translators reported about 230 places where our text does not
construe or is misprinted. 216 plain misprints are corrected in
`content/texts/ramayana/corrections.yaml`, on the commentators' reading or the grammar. A
place where ours may be a true variant is left, and the note under the verse gives both.

## 2026-12-28 · The Bālakāṇḍa in our own translation

1,941 verses in 76 chapters, made in the same two passes with the same two commentaries.

**Blind sample.** 80 verses at random, read by someone who saw neither pass: one word added
without brackets, and seven verses awkward or unclear in the English. All eight are
corrected, and so are the four other verses of the two books that began with the same stiff
phrase.

**Our Sanskrit.** 173 misprints corrected, as for the Araṇyakāṇḍa. Every word they touch had
its analysis written out and read again, since a word once broken in two may be cut
differently when it is whole.

## 2026-12-28 · The Ayodhyākāṇḍa in our own translation

3,160 verses in 111 chapters, made in the same two passes with the same two commentaries.

**Blind sample.** 80 verses at random, read by someone who saw neither pass: three with a
fault (a simile that had lost its "like", a name added without brackets, and a note wrong
about the commentators' text) and seven awkward or unclear. All ten are corrected.

**Our Sanskrit.** 475 misprints corrected, as for the other books. About two in five are
compounds that the edition prints as two words.

## 2026-12-28 · mahabharata-05-udyoga, read through twice

The whole parvan: 66,584 words in 196 adhyāyas. Both readers had Nīlakaṇṭha's notes where we found them.

**First reading.** 14,017 words corrected in cut or analysis (21.1%) and 5,501 in the gloss
alone (8.3%).

**Second reading.** 518 corrected in cut or analysis (0.8%) and 1,737 in the gloss alone
(2.6%). No batch had more than 1.4% of its words corrected in cut or analysis.

**Blind sample.** 45 verses at random, 399 words. The reader was sure of three faults, one
in the analysis and two in the gloss, and unsure of three more. All six are corrected.

**What a search showed.** Some 470 words that might have a recurring fault were listed and read; 37
were corrected. Sixteen of them are lines naming Sanatsujāta as speaker, glossed
"by Sanatsujāta"; eight are nouns with सह glossed "by" for "with"; the rest are names of
speakers and genders.

**Doubts.** 29 lines, in `content/texts/mahabharata-05-udyoga/doubts.txt`.

## 2026-12-28 · The Kiṣkindhākāṇḍa in our own translation

1,987 verses in 66 chapters, made in the same two passes with the same two commentaries.

**Blind sample.** 80 verses at random, read by someone who saw neither pass: no fault, and
five awkward or unclear sentences, now rewritten.

**Our Sanskrit.** 246 misprints corrected, as for the other books. A second check, on the ending of
each corrected word, found 29 in the first two books whose analysis still followed the misprint;
these are corrected too.

## 2026-12-28 · The Sundarakāṇḍa in our own translation

2,487 verses in 66 chapters, made in the same two passes with the same two commentaries.

**Blind sample.** 80 verses at random, read by someone who saw neither pass: no fault, and
five awkward sentences or unclear notes, now rewritten.

**Our Sanskrit.** 367 misprints corrected, as for the other books.

## 2026-12-28 · The Yuddhakāṇḍa in our own translation

4,436 verses in 116 chapters, made in the same two passes with the same two commentaries.

**Blind sample.** 80 verses at random, read by someone who saw neither pass: three with a
fault, two of them in a note, and two unclear sentences. All five are corrected. The fault
that recurred was a short gloss of Govindarāja's, garbled in the scan and filled in by guess.

**Our Sanskrit.** 536 misprints corrected, as for the other books.

## 2026-12-28 · The Uttarakāṇḍa in our own translation

2,690 verses in 100 chapters, made in the same two passes with the Tilaka alone. With it the
translation of the whole Rāmāyaṇa is done: 18,761 verses, 13,195 notes.

**Blind sample.** 80 verses at random, read by someone who saw neither pass: no fault, and
eight awkward sentences or unclear notes, now rewritten.

**Our Sanskrit.** 246 misprints corrected, as for the other books.

**The cut of the words.** `scripts/check-cut.ts` joins each word's padas again and lists the words
that come out different. In the seven books it found some fifty misprints that no reader had
reported and about 130 words cut or analysed wrongly; all are corrected.

## 2026-12-28 · The condensed Rāmāyaṇa in our own translation

Its verses take the whole text's translation. The 219 that are in the book and not in the critical
text were translated in the same two passes, with both commentaries, which have these verses.

**Blind sample.** 60 of the 219 at random, read by someone who saw neither pass: two with a fault
(a word left out, and an adverb joined to the wrong verb), and seven awkward sentences or unclear
notes. All nine are corrected.

## 2026-12-28 · mahabharata-06-bhisma, read through twice

The whole parvan: 52,846 words in 122 adhyāyas. Both readers had Nīlakaṇṭha's notes where we found them.

**Second reading.** No batch had more than 1.0% of its words corrected in cut or analysis, nor more
than 4.3% in the gloss alone.

**Blind sample.** 45 verses at random, 398 words. The reader was sure of four faults: a causative
not marked, twice; a lemma without its final न्; and a dative read as a genitive. All are corrected.

**What a search showed.** Each fault was looked for in all the parvans we have read. The causative
was a fault of ours and not of the readers: the program that writes out the analysis of an
indeclinable dropped the णिच् they had marked, in some 1,100 gerunds. It no longer does. 369 more
gerunds were left unmarked where the same word is marked elsewhere, and 39 words in -इन् had the
lemma in -इ; these are corrected. So are ten glosses in this parvan, most of them "by" for "with"
beside सह.

**A second search.** Each printed word was compared with its analysis put together again. It showed 87
misprints which the readers had read past to the right word and nobody had corrected in the line
(यवं for वयम्), and six words cut or analysed wrongly. All are corrected.

**Doubts.** 37 lines, in `content/texts/mahabharata-06-bhisma/doubts.txt`.

## 2026-12-28 · The Ādiparvan in our own translation

12,498 sections in 260 chapters, with 5,940 notes, made in the same two passes with Nīlakaṇṭha's
commentary. 25 chapters of our text were not found in the scan, and were read without it.

**Blind sample.** 160 verses at random, read by two who saw neither pass: three with a fault (a "this"
left out, a "for us" added without brackets, and a note that explained a name wrongly) and twenty
awkward sentences or unclear notes. All are corrected.

**What a search showed.** Some 250 notes said only that a verse has three lines, or one. The reader can
see that; they are taken out, here and in the Rāmāyaṇa.

**Our Sanskrit.** The two passes reported some 720 places. 281 were plain misprints and are corrected,
with their analyses. The rest are words printed without a space, half-verses printed without a break,
and readings that differ from Nīlakaṇṭha's and may be right; these stand as printed.

## 2026-12-28 · The parvans already published, searched again

The search that found 87 misprints in the Bhīṣmaparvan was made on the seven parvans published before
it (Ādi, Sabhā, Vana, Virāṭa, Udyoga, Sauptika, Strī). It showed 272 misprints which the readers had
read past to the right word and nobody had corrected in the line: 115 in the Vana, 57 in the Udyoga,
42 in the Sabhā, 30 in the Virāṭa, 19 in the Ādi, 8 in the Strī and one in the Sauptika. It also
showed 45 words analysed wrongly, most of them because a च that belongs to the next word was counted
in this one, or a च or a vocative was left out. All are corrected.

The search is now a step in finishing a parvan. Words whose spelling differs from ours but is an
accepted one are left as printed.

## 2026-12-29 · The Sabhāparvan in our own translation

4,848 sections in 103 chapters, with 2,524 notes, made in the same two passes with Nīlakaṇṭha's
commentary. Chapters 2.44 to 2.61, on Kṛṣṇa's births and deeds, are not in the northern Sabhāparvan.
Most of their verses are the Harivaṃśa's too, and fifteen of the eighteen were read with Nīlakaṇṭha's
commentary on that book; 2.51, 2.54 and 2.60 were read without a commentary.

**Blind sample.** 200 verses at random, read by two who saw neither pass: two with a fault (a "him" left
out, and "these words and" left out) and two awkward sentences. All are corrected. The second reader
could not find six of the notes' glosses in the scan. Five are there; the sixth, on 2.57.41, gave the
Harivaṃśa's reading of another line, and is mended.

**Our Sanskrit.** 175 plain misprints that the two passes reported are corrected, with their analyses.
Many are one word printed as two (निः श्वसन् for निःश्वसन्), which the page had shown as two scraps.
Readings that differ from Nīlakaṇṭha's and may be right stand as printed.

## 2026-12-29 · mahabharata-07-drona, read through twice

The whole parvan: 86,650 words in 200 chapters (137 and 138 are missing from our source). Both
readers had Nīlakaṇṭha's notes where we found them.

**Second reading.** It corrected 0.8% of the words in cut or analysis and 1.9% in the gloss alone.
The worst batch had 1.4% and 6.1%.

**Blind sample.** 45 verses at random, 390 words. The reader was sure of five faults: an active verb
marked passive, a च that is not there, an adjective taken for a compound's member, युधि given as
masculine twice, and a misprint. Of six doubts, four were accepted. All are corrected.

**What a search showed.** युधि was masculine in some 440 places in all our texts, and दिव् in 143,
because the analyser lists that gender first. A rule now makes them feminine. Every other noun was
compared with the genders Monier-Williams gives: fewer than one in 400 differed, and many of those are
right. The wrong ones in this parvan are corrected.

**The printed line.** 50 more misprints were found by putting each analysis together again
(गिरिविवाचलः for गिरिरिवाचलः). 134 words stood without a space between them (तथाहि for तथा हि)
and are now apart, each with its own reading. The other parvans have the same fault.

**Doubts.** 56 lines, in `content/texts/mahabharata-07-drona/doubts.txt`.

## 2026-12-29 · mahabharata-03-vana, the translation

313 chapters, 13,373 sections, 5,947 notes, read with Nīlakaṇṭha. Every chapter was drafted, then
checked in place by a second reader. Two others, who saw neither pass, read 110 random verses each.

| sample | verses | with a fault | with a blemish |
|---|---|---|---|
| 1 | 110 | 2 | 8 |
| 2 | 110 | 0 | 6 |

The two faults were a "there" the Sanskrit does not have and a "but" left out. All sixteen verses are
corrected. अक्लिष्टकर्मन् had been rendered three ways and is now "whose deeds are done without strain"
everywhere, and a name spelt two ways has one spelling here and in the earlier translations.

**The printed line.** The translators reported where our Sanskrit would not construe. About 1,900 words
the edition prints without a space are now divided, and some 480 other misprints are put right. The notes that
spoke of those misprints now say what the edition prints.

## 2026-12-29 · words printed without a space, in the other parvans

Some 640 words in the Ādi, Sabhā, Virāṭa, Udyoga, Bhīṣma, Sauptika and Strī parvans and the condensed
Mahābhārata are now divided as in the Vana and Droṇa. The list (`scripts/run-on.ts`) was read
first, and the compounds in it, some 90, were left whole (यथाश्रुतं, सहपुरन्दराः, धुरंधरः). About 25
stray letters, most of them a क at the end of a line, are dropped. The Rāmāyaṇa, Bhāgavata and Pañcatantra still have
such words; most of their list is compounds and vocatives, and each needs a reader.

## 2026-12-29 · mahabharata-04-virata, the translation

78 chapters, 3,863 sections, 1,694 notes, read with Nīlakaṇṭha. Every chapter was drafted, then
checked in place by a second reader. Two others, who saw neither pass, read 80 random verses each.

| sample | verses | with a fault | with a blemish |
|---|---|---|---|
| both | 160 | 5 | 11 |

No verse had a wrong sense. The five faults were small words left out (तेन, च, तु) or an English word
added without brackets. All sixteen verses are corrected, and 110 misprints of the edition that
the translators reported are put right.

## 2026-12-29 · analyses that kept a misprint

When a misprint was put right in the line, the word's analysis was left as it was, so some words
were still explained as printed: खम् read as स्वम्, a stray क listed as a part of the word.
`scripts/check-stale.ts` compares each analysis with the letters of its word. It found about
100 in the Vana, 40 in the other parvans and a dozen in the Bhāgavata and Rāmāyaṇa. All are mended. It also
found 35 misprints in the condensed Mahābhārata and five in the Bhāgavata, now corrected.

## 2026-12-29 · mahabharata-05-udyoga, the translation

196 chapters, 7,390 sections, 3,566 notes, read with Nīlakaṇṭha. Every chapter was drafted, then
checked in place by a second reader. Three others, who saw neither pass, read random verses; the
third wrote out the sense of every Sanskrit word before looking at the English.

| sample | verses | with a fault | with a blemish |
|---|---|---|---|
| first and second | 160 | 0 | 4 |
| third, word by word | 60 | 0 | 2 |

The blemishes were a lost "for", and phrases that were not natural English. One of the first four was no
blemish: its verb stands in the verse before, and the note says so. The rest are corrected, with three small words
the readers named but did not count. 262 misprints of the edition that the translators reported
are put right.

The scan of the commentary has lost most of chapters 117 and 118, so those are read without it.

## 2026-12-29 · analyses that kept a misprint, again

`scripts/check-stale.ts` missed some 35 of the words corrected in the Udyoga: those whose old and new
letters differ only in a vowel or a visarga (भरत for भारत). It now also names a word whose parts,
run together, are nearer the printed word than the corrected one. Run on the finished texts, it
found 38 such words in the Vana, ten in the Rāmāyaṇa, two in the Ādi, one in the Bhāgavata and one in the
condensed Mahābhārata. All are mended.

## 2026-12-29 · mahabharata-06-bhisma, the translation

122 chapters, 6,236 sections, 2,777 notes, read with Nīlakaṇṭha. Every chapter was drafted, then
checked in place by a second reader. The Gītā was then read whole once more, by one reader, for one
wording of its terms; 138 of its verses were changed. Three others, who saw none of these passes, read
random verses; the third wrote out the sense of every Sanskrit word before looking at the English.

| sample | verses | with a fault | with a blemish |
|---|---|---|---|
| outside the Gītā | 80 | 0 | 3 |
| the Gītā | 60 | 0 | 5 |
| word by word | 60 | 0 | 3 |

All eleven blemishes are corrected. 224 misprints of the edition that the translators
reported are put right.

## 2026-12-29 · two misprints that recur

The edition prints मृद्ग for मृद्न (the verb मृद्, "crush": प्रमृद्नन्), some 35 times in eight
parvans, and द्ध for द्घ or द्व (युद्धमभूद्घोरम्, सुहृद्वचः). Each word was looked at and put
right.

## 2026-12-29 · mahabharata-08-karna, read through twice

The whole parvan: 48,010 words in 107 parts. Both readers had Nīlakaṇṭha's notes where we found them.

**Second reading.** It corrected 0.6% of the words in cut or analysis and 1.6% in the gloss alone.

**Blind sample.** 45 verses at random, 403 words. The reader was sure of two faults, one in an
analysis and one in a gloss, and doubted six more words. All eight are corrected.

**What a search showed.** Some fifteen words beside सह or सार्धम् were glossed "by" where they mean
"with", and a few names in the speakers' lines were explained as common nouns (विशोकः "free from
sorrow", who is Bhīma's charioteer). All are corrected.

**Doubts.** 52 lines, in `content/texts/mahabharata-08-karna/doubts.txt`.

## 2026-12-29 · mahabharata-07-drona, the translation

200 chapters, 10,447 sections, 4,022 notes, read with Nīlakaṇṭha. Every chapter was drafted, then
checked in place by a second reader. Three others, who saw neither pass, read random verses; the
third wrote out the sense of every Sanskrit word as it compared.

| sample | verses | with a fault | with a blemish |
|---|---|---|---|
| first and second | 160 | 0 | 5 |
| third, word by word | 60 | 0 | 3 |

The blemishes were awkward phrases and one lost "indeed". All are corrected. Some 250 misprints of the
edition that the translators reported are put right, among them fifteen places where a word had dropped out
(हते तु भीष्मे रथसत्तमे). Each corrected word was looked at, for about half still had
the analysis of the misprint.

## 2026-12-29 · mahabharata-08-karna, the translation

107 chapters, 5,404 sections, 2,270 notes, read with Nīlakaṇṭha. Every chapter was drafted, then
checked in place by a second reader. Three others, who saw neither pass, read random verses; the
third wrote out the sense of every Sanskrit word as it compared.

| sample | verses | with a fault | with a blemish |
|---|---|---|---|
| first and second | 160 | 0 | 10 |
| third, word by word | 60 | 0 | 4 |

The blemishes were awkward phrases, an unclear "his", and words supplied without brackets. All are
corrected. 139 misprints of the edition that the translators reported are put right, besides 48
found earlier by the check of the cut. Each corrected word was looked at, and 75 that still had the
analysis of the misprint were mended.

## 2026-12-29 · mahabharata-09-shalya, the words

The whole parvan: 33,199 words in 69 parts. Both readers had Nīlakaṇṭha's notes where we found them.

**Second reading.** It corrected 0.5% of the words in cut or analysis and 1.2% in the gloss alone.

**Blind sample.** 45 verses at random, 402 words. The reader was sure of one fault (नेदिरे taken as a
passive) and doubted one more word. Both are corrected.

**What a search showed.** Thirteen words had a wrong gender, or a gloss "by" where the sense is "with".
All are corrected.

**Doubts.** 32 lines, in `content/texts/mahabharata-09-shalya/doubts.txt`.

## 2026-12-29 · mahabharata-09-shalya, the translation

68 chapters, 3,839 sections, 1,439 notes, read with Nīlakaṇṭha. Every chapter was drafted, then
checked in place by a second reader. Three others, who saw neither pass, read random verses; the
third wrote out the sense of every Sanskrit word as it compared.

| sample | verses | with a fault | with a blemish |
|---|---|---|---|
| first and second | 160 | 0 | 3 |
| third, word by word | 60 | 0 | 4 |

The blemishes were small words left out and awkward phrases. All are corrected. 148 misprints of the
edition, most of them reported by the translators, are put right. Each corrected word was looked at,
and about 70 that still had the analysis of the misprint were mended.

## 2026-12-29 · mahabharata-10-sauptika and mahabharata-11-stri, the translations

Sauptika: 18 chapters, 864 sections, 331 notes. Strī: 26 chapters, 880 sections, 379 notes. Both are
read with Nīlakaṇṭha. Every chapter was drafted, then checked in place by a second reader. Two others
for each parvan, who saw neither pass, read random verses; the second of them wrote out the sense of
every Sanskrit word as it compared.

| sample | verses | with a fault | with a blemish |
|---|---|---|---|
| Sauptika, first | 70 | 0 | 5 |
| Sauptika, word by word | 40 | 1 | 2 |
| Strī, first | 70 | 0 | 1 |
| Strī, word by word | 40 | 1 | 3 |

The faults were a word supplied without brackets that narrowed the sense (10.8.50) and an ablative taken
with the wrong noun (11.27.21). Both are corrected, and so are the blemishes, except one: the
reader asked for a note on महाराज in 11.1.1, a misprint for महाराजः, which is put right in the text
instead. 49 misprints of the edition that the translators reported are put right, and the analysis of
each corrected word was looked at.

## 2026-12-30 · mahabharata-12-shanti, the words

The whole parvan: 144,901 words in 375 parts. Both readers had Nīlakaṇṭha's notes where we found them.

**First reading.** It corrected 16.7% of the draft's words in cut or analysis, and 11.0% in the gloss alone.

**Second reading.** It corrected 1.1% of the words in cut or analysis and 2.3% in the gloss alone.

**Blind sample.** 45 verses at random, 414 words. The reader found no fault in cut or analysis, and doubted
two glosses. Both are corrected.

**What a search showed.** Of 1,224 places where a recurring fault might stand, 117 words had one: a wrong gender, a
gloss that belonged to the next word, or "by" where the sense is "with". All are corrected.

**Doubts.** 193 lines, in `content/texts/mahabharata-12-shanti/doubts.txt`.

## 2026-12-30 · mahabharata-12-shanti, the translation

375 chapters, 16,553 sections, 8,451 notes, read with Nīlakaṇṭha where he has the chapter. Every chapter was
drafted, then checked in place by a second reader. Two others, who saw neither pass, read 60 random
verses each. They wrote out the sense of every Sanskrit word, though both had already seen the English.

| sample | verses | with a fault | with a blemish |
|---|---|---|---|
| first | 60 | 0 | 4 |
| second | 60 | 1 | 2 |

The fault was in a note, which miscounted the syllables lost from a verse (12.304.11). The blemishes were
awkward phrases, a small word left out and a stray quotation mark. All are corrected.

The translators reported some 1,480 misprints of the edition. The readers of the words had already put
right 589 of them, and the others are now put right too. Two readers went over the analysis of every word so
corrected, and mended 430 that still had the analysis of the misprint. The notes that spoke of those
misprints were then rewritten or dropped.

## 2026-12-30 · mahabharata-13-anushasana, the words

The whole parvan: 107,115 words in 275 parts. Both readers had Nīlakaṇṭha's notes where we found them.

**First reading.** It corrected 13.8% of the draft's words in cut or analysis, and 10.9% in the gloss alone.

**Second reading.** It corrected 0.9% of the words in cut or analysis and 2.5% in the gloss alone.

**Blind sample.** 45 verses at random, 392 words. The reader found no fault in cut or analysis, and two in
the gloss. Both are corrected.

**What a search showed.** Of some 870 places where a recurring fault might stand, 111 words had one: a wrong
gender, a gloss that belonged to the next word, "by" where the sense is "with", or a speaker's name glossed as a
common noun. A comparison of every printed word with its analysis found 30 analysed as some other word than the
one printed. All are corrected.

**Doubts.** 113 lines, in `content/texts/mahabharata-13-anushasana/doubts.txt`.

## 2026-12-30 · mahabharata-13-anushasana, the translation

274 chapters, 12,457 sections, 5,249 notes, read with Nīlakaṇṭha where he has the chapter. Every chapter was
drafted, then checked in place by a second reader. Two others, who saw neither pass, wrote out the sense of
every Sanskrit word of 60 random verses each before they opened the English.

| sample | verses | with a fault | with a blemish |
|---|---|---|---|
| first | 60 | 0 | 2 |
| second | 60 | 0 | 4 |

The blemishes were an awkward "too", a question the Sanskrit does not ask, a lost ca, a "they" that pointed
at the wrong noun, "of many kinds" beside the wrong noun, a note that could be read two ways, and a misprint
translated silently as what was meant. All are corrected. The translators reported 2,326 misprints of the
edition with a correction, and they are put right.

## 2026-12-30 · mahabharata-15 to 18, the translation

The Āśramavāsika (41 chapters, 1,185 sections, 436 notes), the Mausala (9 chapters, 318, 157), the
Mahāprasthānika (3 chapters, 133, 63) and the Svargārohaṇa (6 chapters, 351, 150), read with Nīlakaṇṭha.
Every chapter was drafted, then checked in place by a second reader. A third, who saw neither pass, wrote
out the sense of every Sanskrit word of 60 random verses of the four before opening the English.

| sample | verses | with a fault | with a blemish |
|---|---|---|---|
| the four together | 60 | 0 | 3 |

The blemishes were an "even" set beside the wrong word, "great" for "great-souled", and "prince" said to a
king. All are corrected. 486 misprints of the edition are put right.

## 2026-12-30 · mahabharata-14-ashvamedhika, the translation

The Āśvamedhikaparvan (118 chapters, 4,951 sections, 2,023 notes), read with Nīlakaṇṭha up to chapter 95; the
chapters after it are not in his text, and are translated from the Sanskrit alone. Every chapter was drafted, then
checked in place by a second reader. Two more readers, who saw neither pass, each wrote out the sense of every
Sanskrit word of 60 random verses before opening the English.

| reader | verses | with a fault | with a blemish |
|---|---|---|---|
| first | 60 | 0 | 3 |
| second | 60 | 1 | 3 |

The fault, of which its finder was not sure, was a verse (84.3) given to Arjuna whose subject is the horse he
follows. The blemishes were a "but" lost, a wish given as a fact, and four awkward phrases. All are corrected. The
translators reported 1,277 misprints of the edition with a correction, and they are put right.

## 2026-12-30 · mahabharata-14 to 18, the words

The last five parvans: 60,417 words in 177 chapters. Both readers had Nīlakaṇṭha's notes where we found them.
With these every word of the eighteen parvans has been read twice.

| parvan | words | first reading, cut or analysis | gloss alone | second reading, cut or analysis | gloss alone |
|---|---|---|---|---|---|
| Āśvamedhika | 43,221 | 12.2% | 9.2% | 0.8% | 2.8% |
| Āśramavāsika | 10,289 | 10.4% | 8.1% | 0.7% | 1.9% |
| Mausala | 2,750 | 10.3% | 8.4% | 1.2% | 1.6% |
| Mahāprasthānika | 1,138 | 7.0% | 4.7% | 0.5% | 1.6% |
| Svargārohaṇa | 3,019 | 11.0% | 8.8% | 0.6% | 2.6% |

**Blind samples.** 45 verses at random from each parvan, 1,889 words in all. The readers were sure of six faults
and doubted nine words more. All fifteen are corrected.

**What a search showed.** The usual searches found some fifty words at fault in the Āśvamedhika and three in the
other four. A comparison of every printed word with its analysis found eight misprints still standing and
analyses that did not fit the print. All are corrected.

**Doubts.** 55 lines, in each parvan's `doubts.txt`.

## 2026-12-30 · "by" for "with" beside सहित

A sample of the Svargārohaṇa showed "by the gods" where सहित makes it "with the gods". The search for this fault had
looked beside सह, सार्धम्, साकम् and विना, and not beside सहित. It does now. Every place in the whole
Mahābhārata, the Rāmāyaṇa and the Bhāgavata where an instrumental glossed "by" stands near सहित was read: about 140
were wrong and are corrected, in `overrides/sahita.fix.yaml` of each text. Those where "by" is right, with a
passive verb, are left.

## 2026-12-30 · mahabharata-condensed, a selection from the whole

The condensed Mahābhārata had its own reading of its words, made before the parvans were read, and Ganguli's
translation. Both are replaced by the parvans': 2,475 sections, 21,410 words, each with the reading and the
translation it has in its parvan. Every chosen verse was matched to its parvan by its letters, and none failed to
match. Speakers' lines that stood inside a verse are sections of their own, as in the parvans. Ganguli's four
volumes are no longer kept.

## 2026-12-30 · vetala, the whole of the Vetāla's tales

Kathāsaritsāgara 12.8.21 to 12.32.41: 2,175 verses, 19,346 words. The first tale and the frame had been read before;
the rest was read twice, each time by a reader who had not seen the other. The first reader corrected the cut or
analysis of 19% to 23% of the words of a batch, the second 0.4% to 1.2%.

Sample: 45 verses drawn at random, 364 words, read blind. Four words wrong (1.1%): one gender, and three glosses in the
frame, two of them "O king" for a nominative. A search for that gloss on a word not in the vocative found 17 in
this text and three in the older ones. All are corrected.

The source leaves many joins undone and has misprints. 356 are put right in `corrections.yaml`: most are sandhi, and
the rest are words, where the sense or Tawney's English shows what is meant. A reading that only might be better is
left as printed, with a note.

Translation: ours, from the Sanskrit, with Tawney's (1884) as a check; drafted, then checked by a second reader.
Two blind samples of 45 verses found no error that the reader was sure of, and three doubtful points, all mended.
This text takes the place of `vetala-1`, the frame and the first tale with Tawney's translation adapted.
