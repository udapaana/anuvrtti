+++
id = "prakriya-ramasya"
order = 56
title = "Prakriyā: Derive रामस्य"
titleSanskrit = "रामस्यप्रक्रिया"
label = "प्र॰रामस्य"
track = "grammar"
category = "prakriya"
description = "Trace the derivation of रामस्य \"of Rāma\" from its stem and its ending."
difficulty = "intermediate"
estimatedTime = "30 minutes"
prerequisites = ["subanta-pratipadika"]
+++

## concept - Deriving a Noun Form

A noun is formed much as a verb is. A verb has a root, a sign of tense and a personal ending; a noun has a stem and a case ending.

This path derives @deva[रामस्य] "of Rāma", the genitive singular of @deva[राम].

The whole derivation:

@prakriya[rAma + Nas + pum]

The steps below give the rules one by one.

---

## concept - Step 1: The Starting Point

Our inputs:

1. **Stem** (@deva[प्रातिपदिक]): @deva[राम] — a masculine a-stem
2. **Meaning**: genitive (possession, "of")
3. **Number**: singular (@deva[एकवचन])
4. **Gender**: masculine (@deva[पुंलिङ्ग])

The Aṣṭādhyāyī classifies @deva[राम] as a @deva[प्रातिपदिक] by @ref[1.2.45]: it is a meaningful unit that is not a root and has no case ending yet.

---

## 2.3.50 - When the Genitive Applies

**Key Terms:** SaSThI, Seza

@deva[षष्ठी शेषे] — The sixth case (@deva[षष्ठी], genitive) is used for the remaining relationships not covered by other cases.

The genitive is used for a relation that no other case expresses, such as that of an owner to what is owned. So we need an ending of the @deva[षष्ठी].

---

## 4.1.2 - Add सुप् Endings to Stems

**Key Terms:** svOH, sup

@deva[स्वौजसमौट्...] — The 21 @deva[सुप्] endings are added after a @deva[प्रातिपदिक].

This is the nominal parallel to @ref[3.4.78] (which lists verbal endings). The 21 endings are arranged in 7 cases and 3 numbers:

| Case | Singular | Dual | Plural |
|------|----------|------|--------|
| 1st | @deva[सु] | @deva[औ] | @deva[जस्] |
| 2nd | @deva[अम्] | @deva[औट्] | @deva[शस्] |
| 3rd | @deva[टा] | @deva[भ्याम्] | @deva[भिस्] |
| 4th | @deva[ङे] | @deva[भ्याम्] | @deva[भ्यस्] |
| 5th | @deva[ङसि] | @deva[भ्याम्] | @deva[भ्यस्] |
| 6th | @deva[ङस्] | @deva[ओस्] | @deva[आम्] |
| 7th | @deva[ङि] | @deva[ओस्] | @deva[सुप्] |

For the genitive singular, the ending is @deva[ङस्]:

> @deva[राम] + @deva[ङस्]

---

## 1.3.8 - Initial ङ Is a Marker

**Key Terms:** Na, it, lasya

@deva[लशक्वतद्धिते] — The initial @deva[ल्], @deva[श्] or guttural of an affix that is not a @deva[तद्धित] is an @deva[इत्].

@deva[ङ्] is a guttural, and so it is dropped by @ref[1.3.9]. The @deva[स्] at the end is kept, by @ref[1.3.4]:

> @deva[राम] + @deva[अस्]

The marker @deva[ङ्] has its use in other stems. By @ref[7.3.111] a stem in short @deva[इ] or @deva[उ] takes @deva[गुण] before such an ending: @deva[अग्नि] has @deva[अग्नेः].

---

## 7.1.12 - Replace With स्य for A-stems

**Key Terms:** Tasya, syaH

@deva[टाङसिङसामिनात्स्याः] — For stems ending in @deva[अ], the endings @deva[टा], @deva[ङसि] and @deva[ङस्] are replaced by @deva[इन], @deva[आत्] and @deva[स्य] respectively.

After a stem in @deva[अ] the genitive ending is @deva[स्य] in place of @deva[ङस्]:

> @deva[राम] + @deva[अस्] → @deva[राम] + @deva[स्य]

This explains why the genitives of a-stems look different from those of other stems. Compare:
- @deva[रामस्य] (a-stem, with @deva[स्य])
- @deva[अग्नेः] (i-stem, with @deva[अस्] → visarga)

---

## concept - Joining the Two

The ending now begins with a consonant, and there are no two vowels to join:

> @deva[राम] + @deva[स्य] = @deva[रामस्य]

---

## concept - The Final Result

After all rules have applied:

> **@deva[रामस्य]** — "of Rāma"

| # | Rule | What it does |
|---|------|-------------|
| 1 | @ref[2.3.50] | Assigns genitive case (the meaning requires @deva[षष्ठी]) |
| 2 | @ref[4.1.2] | Adds @deva[ङस्] (6th case, singular ending) |
| 3 | @ref[1.3.8] + @ref[1.3.9] | Deletes @deva[ङ] marker → ending is @deva[अस्] |
| 4 | @ref[7.1.12] | Replaces @deva[ङस्] with @deva[स्य] after a stem in @deva[अ] |

This is shorter than the derivation of @deva[भवति], for a noun has no @deva[विकरण].

---

## concept - Compare Other Cases

Three other cases of the same stem:

@prakriya[rAma + su + pum]{collapsed}

@prakriya[rAma + am + pum]{collapsed}

@prakriya[rAma + wA + pum]{collapsed}

In @deva[रामः] the @deva[स्] of @deva[सु] becomes @deva[विसर्ग] by @ref[8.2.66] and @ref[8.3.15]. In @deva[रामम्], @deva[अ] + @deva[अम्] is @deva[अम्] by @ref[6.1.107]. In @deva[रामेण] the ending @deva[टा] is replaced by @deva[इन], by @ref[7.1.12], and the @deva[न्] becomes @deva[ण्] by @ref[8.4.2].

---

## concept - What Comes Next

Verbs and nouns compared:

| Feature | Tiṅanta (verbs) | Subanta (nouns) |
|---------|----------------|-----------------|
| Starting unit | @deva[धातु] (root) | @deva[प्रातिपदिक] (stem) |
| Endings | 18 @deva[तिङ्] | 21 @deva[सुप्] |
| Class affix | @deva[विकरण] (शप्, etc.) | None |
| Vowel change | @deva[गुण]/वृद्धि common | Depends on stem type |
| Replacement rules | Limited | Extensive (@ref[7.1.12], etc.) |

Try tracing other noun forms to see how different stem types (i-stems, u-stems, consonant stems) interact with the same case endings through different rules.
