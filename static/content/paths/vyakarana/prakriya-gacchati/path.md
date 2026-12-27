+++
id = "prakriya-gacchati"
order = 53
title = "Prakriyā: Derive गच्छति"
titleSanskrit = "गच्छतिप्रक्रिया"
label = "प्र॰गच्छति"
track = "grammar"
category = "prakriya"
description = "Trace the derivation of गच्छति \"he goes\", in which the last consonant of the root is replaced."
difficulty = "intermediate"
estimatedTime = "45 minutes"
prerequisites = ["prakriya-bhavati"]
+++

## concept - A Root That Changes

In @deva[भवति] the vowel of the root takes @deva[गुण], and sandhi does the rest. In @deva[गच्छति] "he goes" there is one thing more: before @deva[शप्] the @deva[म्] of the root @deva[गम्] is **replaced** by @deva[छ्].

The whole derivation:

@prakriya[gam + laT + tip]

The steps below give the rules one by one.

---

## concept - Step 1: The Starting Point

Our inputs:

1. **Root** (@deva[धातु]): @deva[गम्] "to go" — listed in the Dhātupāṭha as @deva[गमॢ] (Class 1, Bhvādi)
2. **Meaning**: present tense, active voice, third person singular
3. **Class**: Bhvādi (Class 1) — takes @deva[शप्] as its @deva[विकरण]

The @deva[ऌ] of @deva[गमॢ] is an @deva[इत्] by @ref[1.3.2]. It has an effect in the aorist, where by @ref[3.1.55] the root takes @deva[अङ्]: @deva[अगमत्]. It has none in the present.

---

## 3.2.123 - Add the Tense Marker: लट्

**Key Terms:** vartamAna, laT

@deva[वर्तमाने लट्] — The affix @deva[लट्] comes after a root when the action is in the present.

This step is the same as in the derivation of @deva[भवति]:

> @deva[गम्] + @deva[लट्]

---

## 3.4.78 - Select the Ending: तिप्

**Key Terms:** tiN, tip

@deva[तिप्तस्झि...] — The @deva[ल] is replaced by one of 18 @deva[तिङ्] endings.

For the third person singular @deva[परस्मैपद]:

> @deva[गम्] + @deva[तिप्]

By @ref[1.3.78] (@deva[शेषात् कर्तरि परस्मैपदम्]), @deva[गम्] takes @deva[परस्मैपद] endings by default.

---

## 3.1.68 - Insert the Class Affix: शप्

**Key Terms:** Sap, vikaraNa, kartari

@deva[कर्तरि शप्] — The affix @deva[शप्] comes between a Class 1 root and a @deva[सार्वधातुक] ending.

> @deva[गम्] + @deva[शप्] (= @deva[अ]) + @deva[ति]

So far the derivation is that of @deva[भवति]. The next rule is new.

---

## 7.3.77 - The Root Substitution: गम् → गच्छ

**Key Terms:** gam, iSgamyamAm

@deva[इषुगमियमां छः] — For the final consonant of @deva[इष्] "to desire", @deva[गम्] "to go" and @deva[यम्] "to restrain", @deva[छ्] is substituted before an affix marked with @deva[श्], such as @deva[शप्].

The @deva[म्] of @deva[गम्] is replaced by @deva[छ्]:

> @deva[गम्] + @deva[अ] + @deva[ति] → @deva[गछ्] + @deva[अ] + @deva[ति]

---

## 6.1.73 - Augment Before छ: तुक्

**Key Terms:** tuk, Che

@deva[छे च] — A short vowel takes the augment @deva[तुक्] (that is, @deva[त्]) before @deva[छ्].

> @deva[गछ्] → @deva[गत्छ्]

The @deva[त्] becomes @deva[च्] before @deva[छ्] by @ref[8.4.40]:

> @deva[गत्छ्] → @deva[गच्छ्]

---

## concept - No गुण Needed

In @deva[भवति] @ref[7.3.84] gave @deva[गुण] to the @deva[ऊ] of the root. That rule, with @ref[1.1.3], is of @deva[इ], @deva[उ], @deva[ऋ] and @deva[ऌ] only. The vowel of @deva[गम्] is @deva[अ], and the rule does not apply.

---

## 1.3.3 - Delete Marker Letters

**Key Terms:** hal, antyam, it

@deva[हलन्त्यम्] — The final consonant of an affix is an @deva[इत्].

By this rule the @deva[प्] of @deva[तिप्] and of @deva[शप्] is an @deva[इत्], and by @ref[1.3.8] so is the @deva[श्] of @deva[शप्]. All three are dropped by @ref[1.3.9]:

> @deva[गच्छ्] + @deva[अ] + @deva[ति] = @deva[गच्छति]

---

## concept - The Complete Rule Chain

| # | Rule | What it does |
|---|------|-------------|
| 1 | @ref[3.2.123] | Adds @deva[लट्] (present tense) |
| 2 | @ref[3.4.78] | Replaces @deva[ल] with @deva[तिप्] (3sg parasmaipada) |
| 3 | @ref[3.1.68] | Inserts @deva[शप्] (= @deva[अ]) as class affix |
| 4 | @ref[7.3.77] | Replaces @deva[म्] with @deva[छ] for the root @deva[गम्] |
| 5 | @ref[6.1.73] | Inserts @deva[त्] before @deva[छ्] → @deva[गत्छ्] |
| 6 | @ref[8.4.40] | @deva[त्] → @deva[च्] before @deva[छ्] |
| 7 | @ref[1.3.3] + @ref[1.3.9] | Deletes marker letters |

The result: **@deva[गच्छति]** — "he goes".

Compare this with @deva[भवति]:

| Feature | @deva[भवति] | @deva[गच्छति] |
|---------|------------|--------------|
| Root vowel | @deva[ऊ] → @deva[ओ] | @deva[अ], unchanged |
| Root | @deva[भू], @deva[भो] | @deva[गम्] → @deva[गच्छ्] |
| Particular rule | @ref[7.3.84] | @ref[7.3.77] |
| Sandhi | @ref[6.1.78] (@deva[ओ] → @deva[अव्]) | @ref[8.4.40] (@deva[त्] → @deva[च्]) |

---

## concept - Other Forms of the Present

Two other forms of the same root:

@prakriya[gam + laT + sip]{collapsed}

@prakriya[gam + laT + Jhi]{collapsed}

@deva[गच्छ्] appears wherever @deva[शप्] follows: in the present, the imperfect, the imperative and the optative. In the future and the infinitive it does not: @deva[गमिष्यति], @deva[गन्तुम्]. The rule also gives @deva[इच्छति] from @deva[इष्] and @deva[यच्छति] from @deva[यम्].

---

## concept - What Comes Next

Three derivations compared:

1. **@deva[भवति]**: @deva[गुण], and then sandhi of the vowels
2. **@deva[रामस्य]**: an ending replaced by another
3. **@deva[गच्छति]**: a consonant of the root replaced
