+++
id = "prakriya-nayati"
order = 54
title = "Prakriyā: Derive नयति"
titleSanskrit = "नयतिप्रक्रिया"
label = "प्र॰नयति"
track = "grammar"
category = "prakriya"
description = "Trace the derivation of नयति \"he leads\", with गुण and the sandhi of ए before अ."
difficulty = "intermediate"
estimatedTime = "30 minutes"
prerequisites = ["prakriya-bhavati", "prakarana-sandhi"]
+++

## concept - Guṇa and the Sandhi of ए

This path derives @deva[नयति] "he leads" from the root @deva[नी]. In @deva[भवति], @deva[ओ] before @deva[अ] becomes @deva[अव्]. Here @deva[ए] before @deva[अ] becomes @deva[अय्]. One rule gives both.

@prakriya[nI + laT + tip]

---

## concept - Step 1: The Input

We start with:

1. **Root**: @deva[नी] "to lead, carry" (Class 1, भ्वादिगण)
2. **Meaning**: present tense, active voice, 3rd singular
3. **Target**: @deva[नयति]

The @deva[ई] of the root changes twice: first by @deva[गुण], and then by sandhi.

---

## 3.2.123 - Add the Present Marker

**Key Terms:** vartamāna, laṭ

@deva[वर्तमाने लट्] — The affix @deva[लट्] comes for present action.

> @deva[नी] + @deva[लट्]

---

## 3.4.78 - Select the Ending

**Key Terms:** tiṅ, tip

@deva[तिप्तस्झि...] — The @deva[ल्] is replaced by @deva[तिप्] (3sg parasmaipada).

> @deva[नी] + @deva[तिप्]

When its @term[it] is dropped, @deva[तिप्] becomes @deva[ति].

---

## 3.1.68 - Insert the Class Affix

**Key Terms:** śap, kartari

@deva[कर्तरि शप्] — The affix @deva[शप्] comes between the root and the ending.

@deva[नी] is of Class 1 (@deva[भ्वादि]), so it takes @deva[शप्]:

> @deva[नी] + @deva[शप्] + @deva[ति]

The @deva[श्] and @deva[प्] are markers. When they are dropped, @deva[शप्] becomes @deva[अ]:

> @deva[नी] + @deva[अ] + @deva[ति]

---

## 7.3.84 - Apply Guṇa

**Key Terms:** guṇa, sārvadhātuka, ik

@deva[सार्वधातुकार्धधातुकयोः] — An @pratyahara[ik] vowel of the stem takes @term[guṇa] before @term[sārvadhātuka] or @term[ārdhadhātuka] affixes.

The root vowel @deva[ई] is an @pratyahara[ik] vowel. The following @deva[शप्] is @term[sārvadhātuka]. So guṇa applies:

> @deva[ई] → @deva[ए] (guṇa of @deva[ई])

Our form is now:

> @deva[ने] + @deva[अ] + @deva[ति]

Compare @deva[भू]: there @deva[ऊ] becomes @deva[ओ], and here @deva[ई] becomes @deva[ए]. Both are guṇa of @pratyahara[ik] vowels.

---

## 6.1.78 - Diphthong Resolution

**Key Terms:** ec, ayavāyāv

@deva[एचोऽयवायावः] — An @pratyahara[ec] vowel followed by a vowel becomes @deva[अय्], @deva[अव्], @deva[आय्] or @deva[आव्].

Before a vowel the four diphthongs become:

| @pratyahara[ec] | Before vowel |
|-----------------|--------------|
| @deva[ए] | @deva[अय्] |
| @deva[ओ] | @deva[अव्] |
| @deva[ऐ] | @deva[आय्] |
| @deva[औ] | @deva[आव्] |

So @deva[ए] becomes @deva[अय्]:

> @deva[ने] + @deva[अ] + @deva[ति] → @deva[नय्] + @deva[अ] + @deva[ति] = @deva[नयति]

---

## concept - Comparing भवति and नयति

The two derivations side by side:

| Step | @deva[भू] → @deva[भवति] | @deva[नी] → @deva[नयति] |
|------|-------------------------|-------------------------|
| Root vowel | @deva[ऊ] | @deva[ई] |
| Guṇa | @deva[ऊ] → @deva[ओ] | @deva[ई] → @deva[ए] |
| Before @deva[अ] | @deva[ओ] + @deva[अ] | @deva[ए] + @deva[अ] |
| Sandhi (6.1.78) | @deva[ओ] → @deva[अव्] | @deva[ए] → @deva[अय्] |
| Result | @deva[भव] + @deva[ति] | @deva[नय] + @deva[ति] |

@ref[6.1.78] serves for both.

---

## concept - The Complete Rule Chain

| # | Rule | Operation |
|---|------|-----------|
| 1 | @ref[3.2.123] | Add @deva[लट्] |
| 2 | @ref[3.4.78] | Select @deva[तिप्] → @deva[ति] |
| 3 | @ref[3.1.68] | Insert @deva[शप्] → @deva[अ] |
| 4 | @ref[7.3.84] | Guṇa: @deva[ई] → @deva[ए] |
| 5 | @ref[6.1.78] | Sandhi: @deva[ए] + @deva[अ] → @deva[अय] |
| 6 | @ref[1.3.9] | Delete @term[it] markers |

Final form: **@deva[नयति]** — "he leads"

---

## concept - The Guṇa-Sandhi Pattern

Other roots of Class 1 follow the same course:

| Root | Guṇa | + @deva[अ] | Result |
|------|------|-----------|--------|
| @deva[नी] "lead" | @deva[ने] | @deva[नय] | @deva[नयति] |
| @deva[जि] "conquer" | @deva[जे] | @deva[जय] | @deva[जयति] |
| @deva[द्रु] "run" | @deva[द्रो] | @deva[द्रव] | @deva[द्रवति] |
| @deva[भू] "be" | @deva[भो] | @deva[भव] | @deva[भवति] |
| @deva[स्रु] "flow" | @deva[स्रो] | @deva[स्रव] | @deva[स्रवति] |

In each, @ref[7.3.84] gives a diphthong, and @ref[6.1.78] changes it before the @deva[अ] of @deva[शप्].

---

## concept - Try Other Forms

@prakriya[nI + laT + sip]{collapsed}

@deva[नयसि] — "you lead" (same pattern, different ending)

@prakriya[ji + laT + tip]{collapsed}

@deva[जयति] — "he conquers" (parallel to @deva[नयति])

@prakriya[nI + laT + Jhi]{collapsed}

@deva[नयन्ति] — "they lead" (the 3pl has the same stem)

---

## concept - Reading Such Verbs

In a verb of Class 1 a @deva[य] or @deva[व] before the ending may come from the vowel of the root. To find the root, undo the two steps: @deva[नय] comes from @deva[ने], and @deva[ने] from @deva[नी]; @deva[भव] from @deva[भो], and @deva[भो] from @deva[भू].

---

## concept - What Comes Next

These paths treat related forms:

- **Class 10 verbs**: @deva[णिच्] is added to the root first, and then @deva[शप्]: @deva[चुर्] → @deva[चोरि] → @deva[चोरयति]
- **Passive**: @deva[नीयते], which is made with the passive affix
- **Causative**: @deva[नाययति], which has the causative affix as well
