+++
id = "sandhi-vowel"
order = 27
title = "अच्सन्धि — Vowel Sandhi"
titleSanskrit = "अच्सन्धिः"
label = "स्वरसन्धिः"
track = "grammar"
category = "sandhi"
description = "The rules of @term[ac] (vowel) @term[sandhi], which apply when one @term[svara] meets another at the boundary of a @term[pada]."
difficulty = "intermediate"
estimatedTime = "3 hours"
prerequisites = ["introduction"]
+++

## concept - What Is Sandhi?

When two vowels meet, at the end of one word and the beginning of the next or inside a compound, Sanskrit does not usually leave them side by side. They are joined into one, or the first becomes a consonant. This is called @deva[सन्धि], "joining", and the part of it that concerns vowels is @deva[अच्सन्धि].

No kind of sandhi is more common, and running prose and verse cannot be read without it.

**Why does this matter?**

Consider a verse from the Bhagavad Gita:

@deva[न हि ज्ञानेन सदृशं पवित्रम् इह विद्यते] (BG 4.38)

In continuous text, this is written:

@deva[न हि ज्ञानेन सदृशं पवित्रमिह विद्यते]

Here no vowel has been changed; the @deva[म्] is only written together with the @deva[इ]. But if @deva[न] stood before @deva[इह], the two would be read @deva[नेह]. We must know the rules both to read the joined text and to divide it again.

This path has eight rules. The simplest come first.

---

## concept - The Vowel Landscape

The rules name groups of vowels by @deva[प्रत्याहार]:

| Pratyahara      | Vowels                                    | Description                   |
| --------------- | ----------------------------------------- | ----------------------------- |
| @pratyahara[ac] | @deva[अ इ उ ऋ ऌ ए ओ ऐ औ] (and long forms) | All vowels                    |
| @pratyahara[ik] | @deva[इ उ ऋ ऌ] (and long forms)           | Simple vowels except @deva[अ] |
| @deva[अक्]      | @deva[अ इ उ ऋ ऌ] (and long forms)         | Simple (non-diphthong) vowels |
| @deva[एच्]      | @deva[ए ओ ऐ औ]                            | Diphthongs                    |
| @deva[एङ्]      | @deva[ए ओ]                                | Simple diphthongs             |

The introduction path gave these grades of the vowels:

| Base (@pratyahara[ik]) | Guna       | Vrddhi     |
| ---------------------- | ---------- | ---------- |
| @deva[इ/ई]             | @deva[ए]   | @deva[ऐ]   |
| @deva[उ/ऊ]             | @deva[ओ]   | @deva[औ]   |
| @deva[ऋ/ॠ]             | @deva[अर्] | @deva[आर्] |
| @deva[ऌ]               | @deva[अल्] | @deva[आल्] |

Two vowels are @deva[सवर्ण] ("homogeneous") if they share the same point and manner of articulation, differing only in length. So @deva[अ] and @deva[आ] are savarna, @deva[इ] and @deva[ई] are savarna, but @deva[अ] and @deva[इ] are not.

---

## 6.1.101 - Like + Like = Long (Savarna-Dirgha)

**Key Terms:** @deva[अक्], @deva[सवर्ण], @deva[दीर्घ]

@deva[अकः सवर्णे दीर्घः] — When a simple vowel (@deva[अक्]) is followed by a homogeneous (@deva[सवर्ण]) vowel, the long form of that vowel is the single substitute (@deva[एकादेश]) for both.

Two vowels of the same kind, long or short, become one long vowel.

@deva[एकादेश] means "one substitute for two". By @ref[6.1.84] it replaces both the vowel before and the vowel after.

| First vowel | Second vowel | Result   | Example                                          |
| ----------- | ------------ | -------- | ------------------------------------------------ |
| @deva[अ]    | @deva[अ]     | @deva[आ] | @deva[दण्ड] + @deva[अग्रम्] = @deva[दण्डाग्रम्]  |
| @deva[अ]    | @deva[आ]     | @deva[आ] | @deva[हिम] + @deva[आलयः] = @deva[हिमालयः]        |
| @deva[आ]    | @deva[अ]     | @deva[आ] | @deva[विद्या] + @deva[अर्थी] = @deva[विद्यार्थी] |
| @deva[इ]    | @deva[इ]     | @deva[ई] | @deva[कवि] + @deva[इन्द्रः] = @deva[कवीन्द्रः]   |
| @deva[इ]    | @deva[ई]     | @deva[ई] | @deva[गिरि] + @deva[ईशः] = @deva[गिरीशः]         |
| @deva[उ]    | @deva[उ]     | @deva[ऊ] | @deva[गुरु] + @deva[उपदेशः] = @deva[गुरूपदेशः]   |
| @deva[ऋ]    | @deva[ऋ]     | @deva[ॠ] | @deva[पितृ] + @deva[ऋणम्] = @deva[पितॄणम्]       |

**From the Bhagavad Gītā (2.47):**

@deva[कर्मण्येव] + @deva[अधिकारः ते] → @deva[कर्मण्येवाधिकारस्ते]

Here @deva[अ] + @deva[अ] is @deva[आ].

---

## 6.1.87 - Guna Substitution

**Key Terms:** @deva[आत्], @deva[गुण]

@deva[आद्गुणः] — When @deva[अ] or @deva[आ] is followed by a simple @pratyahara[ik] vowel (@deva[इ/ई], @deva[उ/ऊ], @deva[ऋ/ॠ], @deva[ऌ]), the guna vowel is the single substitute for both.

When @deva[अ] or @deva[आ] meets a simple vowel of another kind, the two become the @deva[गुण] of the second.

The @deva[गुण] vowels are @deva[अ], @deva[ए] and @deva[ओ] (@ref[1.1.2]). For @deva[ऋ] the substitute is @deva[अ] followed by @deva[र्], and for @deva[ऌ] it is @deva[अ] followed by @deva[ल्] (@ref[1.1.51]).

| First      | Second     | Guna result | Example                                       |
| ---------- | ---------- | ----------- | --------------------------------------------- |
| @deva[अ/आ] | @deva[इ/ई] | @deva[ए]    | @deva[न] + @deva[ईशः] = @deva[नेशः]           |
| @deva[अ/आ] | @deva[उ/ऊ] | @deva[ओ]    | @deva[सूर्य] + @deva[उदयः] = @deva[सूर्योदयः] |
| @deva[अ/आ] | @deva[ऋ/ॠ] | @deva[अर्]  | @deva[महा] + @deva[ऋषिः] = @deva[महर्षिः]     |
| @deva[अ/आ] | @deva[ऌ]   | @deva[अल्]  | (rare in practice)                            |

Two compounds in common use:

@deva[देव] + @deva[इन्द्रः] = @deva[देवेन्द्रः] "lord of the gods"

Here @deva[अ] + @deva[इ] = @deva[ए] (guna).

@deva[महा] + @deva[उत्सवः] = @deva[महोत्सवः] "great festival"

Here @deva[आ] + @deva[उ] = @deva[ओ] (guna).

---

## 6.1.88 - Vrddhi Substitution

**Key Terms:** @deva[वृद्धि], @deva[एच्]

@deva[वृद्धिरेचि] — When @deva[अ] or @deva[आ] is followed by a diphthong (@deva[एच्]: @deva[ए], @deva[ऐ], @deva[ओ], @deva[औ]), the vrddhi vowel is the single substitute for both.

This rule goes with @ref[6.1.87]. That one is for @deva[अ] or @deva[आ] before a simple vowel, and this one for @deva[अ] or @deva[आ] before a diphthong.

The vrddhi vowels are @deva[आ], @deva[ऐ] and @deva[औ], by the definition in @ref[1.1.1] (@deva[वृद्धिरादैच्]).

| First      | Second   | Vrddhi result | Example                                            |
| ---------- | -------- | ------------- | -------------------------------------------------- |
| @deva[अ/आ] | @deva[ए] | @deva[ऐ]      | @deva[तस्य] + @deva[एव] = @deva[तस्यैव]            |
| @deva[अ/आ] | @deva[ऐ] | @deva[ऐ]      | @deva[महा] + @deva[ऐश्वर्यम्] = @deva[महैश्वर्यम्] |
| @deva[अ/आ] | @deva[ओ] | @deva[औ]      | @deva[वन] + @deva[ओषधिः] = @deva[वनौषधिः]          |
| @deva[अ/आ] | @deva[औ] | @deva[औ]      | @deva[परम] + @deva[औदार्यम्] = @deva[परमौदार्यम्]  |

**From the Bhagavad Gita (6.32):**

@deva[आत्म] + @deva[औपम्येन] → @deva[आत्मौपम्येन] "by comparison with oneself"

Here @deva[अ] + @deva[औ] is @deva[औ].

**How to distinguish 6.1.87 from 6.1.88:**

Look at what follows @deva[अ] or @deva[आ]:

- Before a simple vowel (@deva[इ उ ऋ ऌ] or their long forms) we have guna (@ref[6.1.87]).
- Before a diphthong (@deva[ए ओ ऐ औ]) we have vrddhi (@ref[6.1.88]).

---

## 6.1.77 - Semivowel Substitution (Ik to Yan)

**Key Terms:** @deva[इक्], @deva[यण्], @deva[अच्]

@deva[इको यणचि] — An @pratyahara[ik] vowel (@deva[इ/ई], @deva[उ/ऊ], @deva[ऋ/ॠ], @deva[ऌ]) becomes the corresponding @deva[यण्] semivowel when followed by a dissimilar vowel.

An @deva[इ], @deva[उ], @deva[ऋ] or @deva[ऌ], long or short, before a vowel of another kind becomes the semivowel that is made in the same part of the mouth:

| Vowel      | Becomes semivowel | Why            |
| ---------- | ----------------- | -------------- |
| @deva[इ/ई] | @deva[य्]         | Both palatal   |
| @deva[उ/ऊ] | @deva[व्]         | Both labial    |
| @deva[ऋ/ॠ] | @deva[र्]         | Both retroflex |
| @deva[ऌ]   | @deva[ल्]         | Both dental    |

| First    | Second   | Result    | Example                                           |
| -------- | -------- | --------- | ------------------------------------------------- |
| @deva[इ] | @deva[अ] | @deva[य]  | @deva[इति] + @deva[अपि] = @deva[इत्यपि]           |
| @deva[ई] | @deva[आ] | @deva[या] | @deva[नदी] + @deva[आगच्छति] = @deva[नद्यागच्छति]  |
| @deva[उ] | @deva[अ] | @deva[व]  | @deva[मधु] + @deva[अत्र] = @deva[मध्वत्र]         |
| @deva[उ] | @deva[ए] | @deva[वे] | @deva[अनु] + @deva[एषणम्] = @deva[अन्वेषणम्]      |
| @deva[ऋ] | @deva[अ] | @deva[र]  | @deva[पितृ] + @deva[अनुमतिः] = @deva[पित्रनुमतिः] |

**An example of the rule:**

@deva[दधि] + @deva[अत्र] = @deva[दध्यत्र] "yogurt here"

The @deva[इ] of @deva[दधि] becomes @deva[य्] before @deva[अ].

**Important:** This rule does not apply when the following vowel is savarna. @deva[दधि] + @deva[इदम्] follows @ref[6.1.101] instead, and becomes @deva[दधीदम्].

---

## 6.1.78 - Diphthong Resolution

**Key Terms:** @deva[एच्], @deva[अय्], @deva[आय्], @deva[अव्], @deva[आव्]

@deva[एचोऽयवायावः] — When a diphthong (@deva[एच्]: @deva[ए], @deva[ऐ], @deva[ओ], @deva[औ]) is followed by any vowel, it resolves into two components.

We may think of each diphthong as @deva[अ] or @deva[आ] with an @deva[इ] or @deva[उ]. Before a vowel this second part becomes @deva[य्] or @deva[व्]:

| Diphthong | Resolves to | Analysis             |
| --------- | ----------- | -------------------- |
| @deva[ए]  | @deva[अय्]  | @deva[अ] + @deva[य्] |
| @deva[ऐ]  | @deva[आय्]  | @deva[आ] + @deva[य्] |
| @deva[ओ]  | @deva[अव्]  | @deva[अ] + @deva[व्] |
| @deva[औ]  | @deva[आव्]  | @deva[आ] + @deva[व्] |

The rule is used mostly inside words. Between words, @deva[ए] or @deva[ओ] before @deva[अ] falls under @ref[6.1.109]. Before any other vowel the @deva[य्] or @deva[व्] is usually dropped by @ref[8.3.19]: @deva[ते] + @deva[आगच्छन्ति] is @deva[त आगच्छन्ति].

| Input                | Result     | Example                                                                                |
| -------------------- | ---------- | -------------------------------------------------------------------------------------- |
| @deva[ने] + @deva[अ] | @deva[नय]  | @deva[नी] → @deva[ने] (guna) → @deva[नय] (before @deva[अ] of @deva[शप्]) → @deva[नयति] |
| @deva[भो] + @deva[अ] | @deva[भव]  | @deva[भू] → @deva[भो] (guna) → @deva[भव] (before @deva[अ] of @deva[शप्]) → @deva[भवति] |
| @deva[नै] + @deva[अ] | @deva[नाय] | In the causative: @deva[नी] → @deva[नै] (vrddhi) → @deva[नाय] → @deva[नाययति]          |
| @deva[भौ] + @deva[अ] | @deva[भाव] | @deva[भू] → @deva[भौ] (vrddhi) → @deva[भाव] → @deva[भावः] "existence"                  |

**Derivation of @deva[भवति]:**

This rule is why @deva[भू] becomes @deva[भव] in the present tense:

1. @deva[भू] + @deva[शप्] (= @deva[अ]) + @deva[ति]
2. Guna by @ref[7.3.84]: @deva[ऊ] → @deva[ओ], giving @deva[भो] + @deva[अ] + @deva[ति]
3. @ref[6.1.78]: @deva[ओ] → @deva[अव्], giving @deva[भव्] + @deva[अ] + @deva[ति]
4. Result: @deva[भवति]

---

## 6.1.109 - Purva-Rupa: Word-Final e/o + a

**Key Terms:** @deva[एङ्], @deva[पदान्त], @deva[अत्]

@deva[एङः पदान्तादति] — When word-final @deva[ए] or @deva[ओ] (@deva[एङ्]) is followed by short @deva[अ], the first vowel remains unchanged and the @deva[अ] is elided.

The first vowel (@deva[पूर्वरूप]) stands for both. The mark @deva[ऽ], @deva[अवग्रह], is written where the @deva[अ] was.

It is an exception to @ref[6.1.78], by which @deva[ए] would have become @deva[अय्]. It applies only when:

- the first vowel is @deva[ए] or @deva[ओ] (not @deva[ऐ] or @deva[औ])
- the first vowel is @deva[पदान्त] (word-final, that is, at the end of a @deva[पद])
- the second vowel is short @deva[अ] (not @deva[आ])

| First word   | Second word | Result           | Note                   |
| ------------ | ----------- | ---------------- | ---------------------- |
| @deva[हरे]   | @deva[अव]   | @deva[हरेऽव]     | Vocative + @deva[अव]   |
| @deva[प्रभो] | @deva[अत्र] | @deva[प्रभोऽत्र] | Vocative + @deva[अत्र] |
| @deva[सो]    | @deva[अपि]  | @deva[सोऽपि]     | "he also"              |
| @deva[ते]    | @deva[अपि]  | @deva[तेऽपि]     | "they also"            |

**From the Bhagavad Gītā (15.13):**

@deva[गाम् आविश्य च भूतानि धारयामि अहम् ओजसा]. Here @deva[धारयामि] + @deva[अहम्] is @deva[धारयाम्यहम्] by @ref[6.1.77], for the first vowel is @deva[इ] and not @deva[ए].

But in @deva[सः] + @deva[अहम्], "that am I", the @deva[ः] first becomes @deva[ओ], and then this rule gives @deva[सोऽहम्].

---

## 6.1.127 - Shakalya's Option

**Key Terms:** @deva[इक्], @deva[असवर्ण], @deva[ह्रस्व], @deva[शाकल्य]

@deva[इकोऽसवर्णे शाकल्यस्य ह्रस्वश्च] — According to the teacher Shakalya, an @pratyahara[ik] vowel before a dissimilar vowel may optionally remain as a short vowel (with hiatus), instead of becoming a semivowel by @ref[6.1.77].

The vowels may also be left apart, and a long one is then shortened.

| Standard (@ref[6.1.77])                   | Shakalya option | Meaning                            |
| ----------------------------------------- | --------------- | ---------------------------------- |
| @deva[दधि] + @deva[अत्र] = @deva[दध्यत्र] | @deva[दधि अत्र] | "yogurt here"                      |
| @deva[मधु] + @deva[अत्र] = @deva[मध्वत्र] | @deva[मधु अत्र] | "honey here" |
| @deva[नदी] + @deva[अत्र] = @deva[नद्यत्र] | @deva[नदि अत्र] | "river here" (@deva[ई] → @deva[इ]) |

This is found chiefly in the Veda. Classical prose and verse use the semivowel, and inside a compound it is the only form.

@deva[शाकल्य] was a grammarian before @deva[पाणिनि], and a recension of the @deva[ऋग्वेद] bears his name. The @deva[अष्टाध्यायी] records the opinions of several such teachers.

---

## 1.1.11 - Pragrihya: Exceptions to Sandhi

**Key Terms:** @deva[प्रगृह्य], @deva[द्विवचन], @deva[ई], @deva[ऊ], @deva[ए]

@deva[ईदूदेद्द्विवचनं प्रगृह्यम्] — The dual endings @deva[ई], @deva[ऊ] and @deva[ए] are called @deva[प्रगृह्य] ("held apart").

A @deva[प्रगृह्य] vowel is left as it is before another vowel. The rule that says so is @ref[6.1.125], @deva[प्लुतप्रगृह्या अचि नित्यम्].

| Form            | Analysis                                           | Why pragrihya           |
| --------------- | -------------------------------------------------- | ----------------------- |
| @deva[हरी एतौ]  | @deva[हरी] (nom. du. of @deva[हरि]) + @deva[एतौ]   | @deva[ई] is dual ending |
| @deva[गुरू इमौ] | @deva[गुरू] (nom. du. of @deva[गुरु]) + @deva[इमौ] | @deva[ऊ] is dual ending |
| @deva[फले इमे] | @deva[फले] (nom. du. of @deva[फलम्]) + @deva[इमे] | @deva[ए] is dual ending |

**Without pragrihya**, @ref[6.1.77] would apply:

- \*@deva[हरी] + @deva[एतौ] would wrongly become @deva[हर्येतौ]
- \*@deva[गुरू] + @deva[इमौ] would wrongly become @deva[गुर्विमौ]

Because the vowel is @deva[प्रगृह्य], the dual keeps its form.

**Other @deva[प्रगृह्य] vowels** are those of @deva[अमी] "those" and @deva[अमू], by @ref[1.1.12], and a particle that is a single vowel, such as @deva[इ] or @deva[उ], by @ref[1.1.14]. The prefix @deva[आ] (@deva[आङ्]) is excepted, and is joined: @deva[आ] + @deva[इहि] is @deva[एहि] "come".

---

## concept - Putting It Together: Splitting Sandhi

To read Sanskrit we must also divide what has been joined. Take this line:

**Bhagavad Gita 2.47:**

@deva[कर्मण्येवाधिकारस्ते मा फलेषु कदाचन]

The first half is one unbroken word on the page:

1. @deva[कर्मण्ये]: a @deva[य्] before a vowel may have been @deva[इ]. So @deva[कर्मणि] + @deva[ए]…, by @ref[6.1.77].
2. @deva[वा]: a long @deva[आ] may be @deva[अ] + @deva[अ]. So @deva[एव] + @deva[अधिकारः], by @ref[6.1.101].
3. @deva[स्ते]: a @deva[स्] before @deva[त] may be @deva[विसर्ग]. So @deva[अधिकारः] + @deva[ते].

The words are @deva[कर्मणि] + @deva[एव] + @deva[अधिकारः] + @deva[ते].
   "In action alone is your right."

**Another example from BG 9.22:**

@deva[अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते]

Focus on @deva[अनन्याश्चिन्तयन्तो]:

- @deva[अनन्याः] + @deva[चिन्तयन्तः] — visarga sandhi (@deva[ः] + @deva[च] → @deva[श्च])
- @deva[चिन्तयन्तः] + next word — @deva[ः] + @deva[म] → @deva[ो] (visarga sandhi, not vowel sandhi)

And @deva[पर्युपासते]:

- @deva[परि] + @deva[उपासते] — @ref[6.1.77] applies: @deva[इ] + @deva[उ] → @deva[य्] + @deva[उ] = @deva[पर्युपासते]

---

## concept - Summary: Which Rule Applies

When two vowels meet, apply the first matching rule:

| First vowel                         | Second vowel                     | Rule          | Result                 | Example                                         |
| ----------------------------------- | -------------------------------- | ------------- | ---------------------- | ----------------------------------------------- |
| @deva[प्रगृह्य] (dual @deva[ई/ऊ/ए]) | Any vowel                        | @ref[1.1.11]  | No change              | @deva[हरी एतौ]                                  |
| @deva[अक्] (simple)                 | Savarna                          | @ref[6.1.101] | Long vowel             | @deva[न] + @deva[अपि] = @deva[नापि]             |
| @deva[अ/आ]                          | @pratyahara[ik] (@deva[इ/उ/ऋ/ऌ]) | @ref[6.1.87]  | Guna                   | @deva[देव] + @deva[इन्द्रः] = @deva[देवेन्द्रः] |
| @deva[अ/आ]                          | @deva[एच्] (diphthong)           | @ref[6.1.88]  | Vrddhi                 | @deva[सदा] + @deva[एव] = @deva[सदैव]             |
| Word-final @deva[ए/ओ]               | Short @deva[अ]                   | @ref[6.1.109] | Purva-rupa (ऽ)         | @deva[सो] + @deva[अपि] = @deva[सोऽपि]           |
| @pratyahara[ik] (@deva[इ/उ/ऋ/ऌ])    | Dissimilar vowel                 | @ref[6.1.77]  | Semivowel              | @deva[इति] + @deva[अपि] = @deva[इत्यपि]         |
| @deva[एच्] (diphthong)              | Any vowel                        | @ref[6.1.78]  | @deva[अय्/आय्/अव्/आव्] | @deva[ने] + @deva[अनम्] = @deva[नयनम्]          |

**Order matters.** For a final @deva[ए] or @deva[ओ] before @deva[अ], use @ref[6.1.109] and not @ref[6.1.78].

**In brief:**

- **A simple vowel before its like:** the long vowel (@ref[6.1.101])
- **@deva[अ] before another simple vowel:** guna (@ref[6.1.87])
- **@deva[अ] before a diphthong:** vrddhi (@ref[6.1.88])
- **@deva[इ/उ/ऋ/ऌ] before a different vowel:** the semivowel (@ref[6.1.77])
- **A diphthong before a vowel:** @deva[अय्/आय्/अव्/आव्] (@ref[6.1.78])
- **A word-final @deva[ए/ओ] before @deva[अ]:** the @deva[अ] is lost, and avagraha is written (@ref[6.1.109])

---

## concept - Practice Exercises

**Exercise 1: Apply sandhi.** Identify the rule and give the result.

| First        | Second         | Your answer |
| ------------ | -------------- | ----------- |
| @deva[राम]   | @deva[इन्द्रः] | ?           |
| @deva[गुरु]  | @deva[उपदेशः]  | ?           |
| @deva[नदी]   | @deva[अस्ति]   | ?           |
| @deva[महा]   | @deva[ईश्वरः]  | ?           |
| @deva[तथा]   | @deva[एव]      | ?           |
| @deva[प्रभो] | @deva[अत्र]    | ?           |

**Answers:**

1. @deva[रामेन्द्रः] — @ref[6.1.87] (guna: @deva[अ] + @deva[इ] = @deva[ए])
2. @deva[गुरूपदेशः] — @ref[6.1.101] (savarna-dirgha: @deva[उ] + @deva[उ] = @deva[ऊ])
3. @deva[नद्यस्ति] — @ref[6.1.77] (yan: @deva[ई] → @deva[य्] before @deva[अ])
4. @deva[महेश्वरः] — @ref[6.1.87] (guna: @deva[आ] + @deva[ई] = @deva[ए])
5. @deva[तथैव] — @ref[6.1.88] (vrddhi: @deva[आ] + @deva[ए] = @deva[ऐ])
6. @deva[प्रभोऽत्र] — @ref[6.1.109] (purva-rupa: word-final @deva[ओ] + short @deva[अ])

**Exercise 2: Split these compounds.** Identify the sandhi and recover the original words.

1. @deva[विद्यालयः] → ?
2. @deva[सूर्योदयः] → ?
3. @deva[देवर्षिः] → ?
4. @deva[इत्यादि] → ?
5. @deva[महैश्वर्यम्] → ?

**Answers:**

1. @deva[विद्या] + @deva[आलयः] — @ref[6.1.101] (@deva[आ] + @deva[आ] = @deva[आ])
2. @deva[सूर्य] + @deva[उदयः] — @ref[6.1.87] (@deva[अ] + @deva[उ] = @deva[ओ])
3. @deva[देव] + @deva[ऋषिः] — @ref[6.1.87] (@deva[अ] + @deva[ऋ] = @deva[अर्])
4. @deva[इति] + @deva[आदि] — @ref[6.1.77] (@deva[इ] → @deva[य्] before @deva[आ])
5. @deva[महा] + @deva[ऐश्वर्यम्] — @ref[6.1.88] (@deva[आ] + @deva[ऐ] = @deva[ऐ])

---

## concept - What Comes Next

These are the chief rules of vowel sandhi in the Aṣṭādhyāyī:

- @ref[6.1.101] — savarna-dirgha (two like vowels become one long vowel)
- @ref[6.1.87] — guna (@deva[अ/आ] before a simple vowel)
- @ref[6.1.88] — vrddhi (@deva[अ/आ] before a diphthong)
- @ref[6.1.77] — yan (a vowel becomes a semivowel)
- @ref[6.1.78] — diphthong resolution
- @ref[6.1.109] — purva-rupa (word-final @deva[ए/ओ] before @deva[अ])

Recommended next steps:

1. **Visarga Sandhi** — What happens when @deva[ः] meets consonants and vowels
2. **Consonant Sandhi** — How stops, nasals and sibilants change at boundaries
3. **Noun Declensions** (@deva[सुबन्त]) — How the sandhi rules apply within the paradigms
