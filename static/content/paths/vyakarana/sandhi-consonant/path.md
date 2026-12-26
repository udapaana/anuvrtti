+++
id = "sandhi-consonant"
order = 29
title = "हल्सन्धि — Consonant Sandhi"
titleSanskrit = "हल्सन्धिः"
label = "व्यञ्जनसन्धिः"
track = "grammar"
category = "sandhi"
description = "Consonant sandhi: how a stop, a nasal or a sibilant changes beside another consonant."
difficulty = "intermediate"
estimatedTime = "3 hours"
prerequisites = ["sandhi-vowel"]
+++

## concept - How Consonants Interact at Boundaries

When two consonants meet, at the end of a word or inside it, the first is often changed to be more like the second. This is **assimilation**. When two vowels meet they may become one; here both consonants remain.

@deva[सत्] + @deva[गुरुः] is @deva[सद्गुरुः]: the voiceless @deva[त्] has become the voiced @deva[द्] before the voiced @deva[ग्]. @deva[सत्] + @deva[चित्] is @deva[सच्चित्]: the dental @deva[त्] has become the palatal @deva[च्] before a palatal.

There are three main dimensions of consonant change:

| Dimension   | What changes                     | Example                                                              |
| ----------- | -------------------------------- | -------------------------------------------------------------------- |
| **Voicing** | Voiced vs. voiceless             | @deva[वाच्] → @deva[वाग्] (voiceless → voiced at word-end)           |
| **Place**   | Dental vs. palatal vs. retroflex | @deva[तत्] + @deva[शिवः] = @deva[तच्छिवः] (dental → palatal)         |
| **Manner**  | Stop vs. nasal                   | @deva[वाक्] + @deva[नयति] = @deva[वाङ्नयति] (stop → nasal, optional) |

To follow these rules, you need to know Panini's sound-groups:

- @deva[झल्] = all non-nasal stops and @deva[श ष स ह] (the "obstruents")
- @deva[जश्] = the five voiced unaspirated stops: @deva[ज ब ग ड द]
- @deva[चर्] = the five voiceless unaspirated stops @deva[च ट त क प], and the sibilants @deva[श ष स]
- @deva[खर्] = all voiceless consonants (stops + sibilants)
- @deva[झश्] = the voiced stops, aspirated and unaspirated: @deva[झ भ घ ढ ध ज ब ग ड द]

We begin with the consonant at the end of a word.

---

## 8.2.39 - Word-Final Voicing

**Key Terms:** @deva[झल्], @deva[जश्], @deva[अन्त]

@deva[झलां जशोऽन्ते] -- For @deva[झल्] consonants at word-end, the corresponding @deva[जश्] letter substitutes.

At the end of a word a stop becomes voiced and loses its aspiration. The five @deva[जश्] letters are the only stops that this rule leaves there.

Each stop becomes the one of its own class:

| Original (any of these) | Becomes   | Place     |
| ----------------------- | --------- | --------- |
| @deva[क ख ग घ]          | @deva[ग्] | velar     |
| @deva[च छ ज झ]          | @deva[ज्] | palatal   |
| @deva[ट ठ ड ढ]          | @deva[ड्] | retroflex |
| @deva[त थ द ध]          | @deva[द्] | dental    |
| @deva[प फ ब भ]          | @deva[ब्] | labial    |

**Examples:**

| Stem                            | Word-final form                 | Source                |
| ------------------------------- | ------------------------------- | --------------------- |
| @deva[वाच्] (speech)            | @deva[वाग्]                     | @deva[च्] → @deva[ग्] |
| @deva[अग्निचित्] (fire-builder) | @deva[अग्निचिद्]                | @deva[त्] → @deva[द्] |
| @deva[सम्राज्] (emperor) | @deva[सम्राष्] → @deva[सम्राड्] | @deva[ष्] → @deva[ड्] (the @deva[ष्] is by @ref[8.2.36]) |
| @deva[ककुभ्] (direction)        | @deva[ककुब्]                    | @deva[भ्] → @deva[ब्] |

Before a pause the voiced stop may again become voiceless, by @ref[8.4.56]. So @deva[सत्] and @deva[सद्] are both correct at the end of a sentence, and texts usually write @deva[सत्].

When another word follows, @ref[8.4.55] makes the stop voiceless again if its first sound is voiceless.

---

## 8.2.30 - Palatals Revert to Velars

**Key Terms:** @deva[चु], @deva[कु], @deva[पद]

@deva[चोः कुः] -- A velar (@deva[कु]) substitutes for a palatal (@deva[चु]) before @deva[झल्] consonants or at word-end.

A palatal at the end of a word, or before a stop or a sibilant, becomes the velar of the same kind. This happens before @ref[8.2.39], so that @deva[च्] becomes @deva[क्] and then @deva[ग्].

The mapping:

| Palatal   | Becomes   | Then at word-end            |
| --------- | --------- | --------------------------- |
| @deva[च्] | @deva[क्] | @deva[ग्] (by @ref[8.2.39]) |
| @deva[छ्] | @deva[ख्] | @deva[ग्]                   |
| @deva[ज्] | @deva[ग्] | @deva[ग्]                   |
| @deva[झ्] | @deva[घ्] | @deva[ग्]                   |
| @deva[ञ्] | @deva[ङ्] | @deva[ङ्]                   |

**Examples:**

| Underlying form        | After this rule             | Context                 |
| ---------------------- | --------------------------- | ----------------------- |
| @deva[वाच्]            | @deva[वाक्] → @deva[वाग्]   | "speech" at word-end    |
| @deva[त्यज्] | @deva[त्यग्] | "abandoner" at word-end |
| @deva[पच्] + @deva[ता] | @deva[पक्ता]                | "cook" + agent suffix   |
| @deva[भुज्] + @deva[ति] | @deva[भुग्] + @deva[ति] → @deva[भुक्ति] | "enjoyment" (@deva[ग्] → @deva[क्] by @ref[8.4.55]) |

Take @deva[वाच्] "speech". At the end of a word it is @deva[वाक्] by this rule, and @deva[वाग्] by @ref[8.2.39]. Before a voiceless consonant we have @deva[वाक्पतिः] "lord of speech", and before a voiced one @deva[वाग्दानम्] "the giving of one's word".

---

## 8.4.53 - Voicing Before Voiced Sounds

**Key Terms:** @deva[झल्], @deva[जश्], @deva[झश्]

@deva[झलां जश् झशि] -- For @deva[झल्] letters, @deva[जश्] substitutes when a @deva[झश्] letter follows.

A stop before a voiced stop becomes voiced itself, and loses its aspiration. It keeps its class.

The rule is of use chiefly inside words, where @ref[8.2.39] does not apply: @deva[बुध्] + @deva[धि] is @deva[बुद्धि].

**Examples:**

| Before      | + After      | = Result         | Change                                 |
| ----------- | ------------ | ---------------- | -------------------------------------- |
| @deva[युध्] | @deva[ध] (from @deva[त]) | @deva[युद्ध] | @deva[ध्] → @deva[द्] before @deva[ध्] |
| @deva[लभ्] | @deva[ध] (from @deva[त]) | @deva[लब्ध] | @deva[भ्] → @deva[ब्] before @deva[ध्] |
| @deva[दुघ्] | @deva[ध] (from @deva[त]) | @deva[दुग्ध] | @deva[घ्] → @deva[ग्] before @deva[ध्] |
| @deva[बुध्] | @deva[धि] (from @deva[ति]) | @deva[बुद्धि] | @deva[ध्] → @deva[द्] before @deva[ध्] |

In these the @deva[त्] of the affix has first become @deva[ध्] by @ref[8.2.40]. In @deva[सद्गुरुः] and @deva[वाग्दानम्] the first member is a @deva[पद], and its stop is already voiced by @ref[8.2.39].

This rule makes a stop voiced before a voiced one. The next, @ref[8.4.55], makes it voiceless before a voiceless one.

---

## 8.4.55 - Devoicing Before Voiceless Sounds

**Key Terms:** @deva[झल्], @deva[चर्], @deva[खर्]

@deva[खरि च] -- For @deva[झल्] consonants, @deva[चर्] substitutes when @deva[खर्] follows.

This is the opposite case. A stop before a voiceless consonant becomes voiceless, and loses its aspiration: @deva[च ट त क प] are the only stops left.

So @deva[छिद्] + @deva[ता] is @deva[छेत्ता] "one who cuts", and @deva[युयुध्] + @deva[सु] is @deva[युयुत्सु] "eager to fight".

**Examples:**

| Before      | + After   | = Result                       | Change                                     |
| ----------- | --------- | ------------------------------ | ------------------------------------------ |
| @deva[लभ्] | @deva[स्यते] | @deva[लप्स्यते] | @deva[भ्] → @deva[प्] before @deva[स्] |
| @deva[भेद्] | @deva[ता] | @deva[भेत्ता] | @deva[द्] → @deva[त्] before @deva[त्] |
| @deva[युयुध्] | @deva[सु] | @deva[युयुत्सु] | @deva[ध्] → @deva[त्] before @deva[स्] |
| @deva[धोघ्] | @deva[स्यति] | @deva[धोक्ष्यति] | @deva[घ्] → @deva[क्] before @deva[स्], and @deva[स्] → @deva[ष्] by @ref[8.3.59] |

@deva[षट्पदः] "six-footed" is a bee. The word for six is @deva[षष्], which becomes @deva[षड्] at the end of a word by @ref[8.2.39], and @deva[षट्] before @deva[प्] by this rule.

**The voicing harmony pair:**

| Following sound        | Rule         | Substitute              |
| ---------------------- | ------------ | ----------------------- |
| Voiced (@deva[झश्])    | @ref[8.4.53] | Voice it (@deva[जश्])   |
| Voiceless (@deva[खर्]) | @ref[8.4.55] | Devoice it (@deva[चर्]) |

---

## 8.4.40 - Place Assimilation: Dental to Palatal

**Key Terms:** @deva[स्तु], @deva[श्चु]

@deva[स्तोः श्चुना श्चुः] -- When a dental (@deva[स्तु] = @deva[स त थ द ध न]) comes in contact with a palatal (@deva[श्चु] = @deva[श च छ ज झ ञ]), the dental becomes the corresponding palatal.

A dental beside a palatal becomes the palatal that corresponds to it:

| Dental    | Becomes (palatal) |
| --------- | ----------------- |
| @deva[स्] | @deva[श्]         |
| @deva[त्] | @deva[च्]         |
| @deva[थ्] | @deva[छ्]         |
| @deva[द्] | @deva[ज्]         |
| @deva[ध्] | @deva[झ्]         |
| @deva[न्] | @deva[ञ्]         |

The order does not matter. The dental may come before the palatal or after it, and in either case it is the dental that changes: @deva[यज्] + @deva[न] is @deva[यज्ञ] "sacrifice". But after @deva[श्] a dental stop or @deva[न्] does not change, by @ref[8.4.44]: @deva[प्रश्न] "question".

**Examples:**

| Before       | + After      | = Result        | What changed                             |
| ------------ | ------------ | --------------- | ---------------------------------------- |
| @deva[सत्]   | @deva[चित्]  | @deva[सच्चित्]  | @deva[त्] → @deva[च्] before @deva[च्]   |
| @deva[तत्]   | @deva[जयम्]  | @deva[तज्जयम्]  | @deva[त्] → @deva[ज्] before @deva[ज्]   |
| @deva[तत्] | @deva[शिवम्] | @deva[तच्छिवम्] | @deva[त्] → @deva[च्], and @deva[श्] → @deva[छ्] by @ref[8.4.63] |
| @deva[रामस्] | @deva[च]     | @deva[रामश्च]   | @deva[स्] → @deva[श्] before @deva[च्]   |

In @deva[सच्चिदानन्दः], "being, consciousness, bliss", the @deva[त्] of @deva[सत्] has become @deva[च्] before @deva[चित्].

Similarly, the common phrase @deva[रामश्च] "and Rama" comes from @deva[रामस्] + @deva[च] → the @deva[स्] becomes @deva[श्] before the palatal @deva[च्].

---

## 8.4.41 - Place Assimilation: Dental to Retroflex

**Key Terms:** @deva[ष्टु]

@deva[ष्टुना ष्टुः] -- When a dental (@deva[स्तु]) comes in contact with a retroflex (@deva[ष्टु] = @deva[ष ट ठ ड ढ ण]), the dental becomes the corresponding retroflex.

A dental beside a retroflex becomes a retroflex. The rule is the same as the last, with another class of sounds:

| Dental    | Becomes (retroflex) |
| --------- | ------------------- |
| @deva[स्] | @deva[ष्]           |
| @deva[त्] | @deva[ट्]           |
| @deva[थ्] | @deva[ठ्]           |
| @deva[द्] | @deva[ड्]           |
| @deva[ध्] | @deva[ढ्]           |
| @deva[न्] | @deva[ण्]           |

**Examples:**

| Before       | + After      | = Result          | What changed                           |
| ------------ | ------------ | ----------------- | -------------------------------------- |
| @deva[तत्]   | @deva[टीका]  | @deva[तट्टीका]    | @deva[त्] → @deva[ट्] before @deva[ट्] |
| @deva[रामस्] | @deva[षष्ठः] | @deva[रामष्षष्ठः] | @deva[स्] → @deva[ष्] before @deva[ष्] |
| @deva[उत्]   | @deva[डयनम्] | @deva[उड्डयनम्]   | @deva[त्] → @deva[ड्] before @deva[ड्] |

The word @deva[उड्डयनम्] "flying up" comes from the preverb @deva[उत्] + @deva[डयनम्] (from @deva[डी] "to fly"). The dental @deva[त्] assimilates to retroflex @deva[ड्] before the retroflex @deva[ड्] of the root.

**Place assimilation summary:**

| When dental meets...    | It becomes... | Rule         |
| ----------------------- | ------------- | ------------ |
| Palatal (@deva[श्चु])   | Palatal       | @ref[8.4.40] |
| Retroflex (@deva[ष्टु]) | Retroflex     | @ref[8.4.41] |

In both rules it is the dental that changes.

---

## 8.4.45 - Optional Nasalization

**Key Terms:** @deva[यर्], @deva[अनुनासिक], @deva[वा]

@deva[यरोऽनुनासिकेऽनुनासिको वा] -- For a @deva[यर्] letter (any consonant but @deva[ह्]) at word-end, there is optionally a nasal substitute when a nasal follows.

A final stop before a nasal may become the nasal of its own class. Both forms are correct.

The nasal substitute matches the place of the original stop:

| Stop class                  | Nasal substitute |
| --------------------------- | ---------------- |
| @deva[क्]-class (velar)     | @deva[ङ्]        |
| @deva[च्]-class (palatal)   | @deva[ञ्]        |
| @deva[ट्]-class (retroflex) | @deva[ण्]        |
| @deva[त्]-class (dental)    | @deva[न्]        |
| @deva[प्]-class (labial)    | @deva[म्]        |

**Examples:**

| Before      | + After        | Without nasalization | With nasalization |
| ----------- | -------------- | -------------------- | ----------------- |
| @deva[वाक्] | @deva[नयति]    | @deva[वाग्नयति]      | @deva[वाङ्नयति]   |
| @deva[तत्]  | @deva[मित्रम्] | @deva[तद्मित्रम्]    | @deva[तन्मित्रम्] |
| @deva[एतत्] | @deva[नाम]     | @deva[एतद्नाम]       | @deva[एतन्नाम]    |
| @deva[षट्]  | @deva[मासाः]   | @deva[षड्मासाः]      | @deva[षण्मासाः]   |

The nasal form is the more usual: @deva[षण्मासाः] "six months". Before an affix that begins with a nasal it is always used: @deva[तन्मात्रम्] "that alone".

In the Śivasaṅkalpa hymn we have @deva[तन्मे मनः शिवसङ्कल्पमस्तु], "may that mind of mine be of good resolve", where @deva[तत्] + @deva[मे] is @deva[तन्मे].

---

## 8.4.2 - Retroflexion of न्

**Key Terms:** @deva[अट्], @deva[ण], @deva[न]

@deva[अट्कुप्वाङ्नुम्व्यवायेऽपि] -- @deva[ण्] substitutes for @deva[न्] when @deva[र्] or @deva[ष्] precedes, even with intervening @deva[अट्] (vowels, @deva[ह्], @deva[य्], @deva[व्], @deva[र्]), gutturals (@deva[कु]), labials (@deva[पु]), @deva[आङ्], or @deva[नुम्].

When @deva[र्], @deva[ष्] or @deva[ऋ] comes earlier in a word, a following @deva[न्] becomes @deva[ण्]. Vowels, semivowels other than @deva[ल्], gutturals and labials may stand between.

A dental, a palatal, a retroflex, @deva[ल्], @deva[श्] or @deva[स्] prevents the change: @deva[रथेन], @deva[अर्जुनेन].

**Examples:**

| Word             | Analysis                                                                  | Why @deva[ण्]                                            |
| ---------------- | ------------------------------------------------------------------------- | -------------------------------------------------------- |
| @deva[ब्राह्मणः] | @deva[र्] ... आ ... @deva[ह्] ... @deva[म्] ... अ ... @deva[न] → @deva[ण] | vowels, @deva[ह्] and @deva[म्] may stand between |
| @deva[करणम्]     | @deva[र्] ... @deva[अ] ... @deva[न] → @deva[ण]                            | @deva[र्] triggers, vowel is transparent                 |
| @deva[नारायणः]   | @deva[र्] ... @deva[आ] ... @deva[य्] ... @deva[अ] ... @deva[न] → @deva[ण] | @deva[य्] is transparent                                 |
| @deva[रामानुजः] | No @deva[ण] | @deva[र्] is in @deva[राम] and @deva[न्] in @deva[अनुज], two members of a compound |
| @deva[कर्तनम्]   | No @deva[ण]                                                               | @deva[त्] intervenes (blocks retroflexion)               |

This is why many words have @deva[ण]: @deva[कारण], @deva[भूषण], @deva[रामायण]. In each there is an @deva[र्] or @deva[ष्] before it.

---

## 8.3.23 - Anusvara for Final म्

**Key Terms:** @deva[म], @deva[अनुस्वार]

@deva[मोऽनुस्वारः] -- @deva[अनुस्वार] (@deva[ं]) substitutes for @deva[म्] at word-end when a consonant follows.

When a word ends in @deva[म्] and the next begins with a consonant, the @deva[म्] becomes @deva[ं].

Before a vowel it remains @deva[म्]. The rule is also given in the path on visarga sandhi.

**Examples:**

| Before         | + After       | = Result                                    |
| -------------- | ------------- | ------------------------------------------- |
| @deva[फलम्]    | @deva[करोति]  | @deva[फलं करोति]                            |
| @deva[वनम्]    | @deva[गच्छति] | @deva[वनं गच्छति]                           |
| @deva[ज्ञानम्] | @deva[ददाति]  | @deva[ज्ञानं ददाति]                         |
| @deva[रामम्]   | @deva[पश्यति] | @deva[रामं पश्यति]                          |
| @deva[फलम्]    | @deva[अस्ति]  | @deva[फलमस्ति] (no change -- vowel follows) |

The anusvara is often further assimilated to the class-nasal of the following stop by @ref[8.4.58]: @deva[सं] + @deva[गमः] → @deva[सङ्गमः]. But @deva[अनुस्वार] remains as @deva[ं] before sibilants and @deva[ह्]: @deva[संस्कृतम्], @deva[संहिता].

---

## concept - Putting It Together

Three compounds will show several rules at work.

**Example: @deva[सच्चिदानन्दः]** (being-consciousness-bliss)

This is @deva[सत्] + @deva[चित्] + @deva[आनन्दः].

Step 1: @deva[सत्] + @deva[चित्] is @deva[सच्चित्], by @ref[8.4.40].

Step 2: @deva[सच्चित्] + @deva[आनन्दः]. A vowel follows the final @deva[त्]. At the end of a member of a compound @ref[8.2.39] applies, and the @deva[त्] becomes @deva[द्].

The result is @deva[सच्चिदानन्दः].

**Example: @deva[तच्छ्रुत्वा]** (having heard that)

This is @deva[तत्] + @deva[श्रुत्वा].

Step 1: @deva[तत्] + @deva[श्रुत्वा]
- The @deva[त्] stands before @deva[श्], and by @ref[8.4.40] it becomes @deva[च्]
- After a stop @deva[श्] may become @deva[छ्], by @ref[8.4.63]
- Result: @deva[तच्छ्रुत्वा]

The epics use it constantly: @deva[तच्छ्रुत्वा वचनं तस्य] "having heard that speech of his".

**Example: @deva[षण्मासाः]** (six months)

This is @deva[षष्] + @deva[मासाः].

Step 1: @deva[षष्] at word-end

- By @ref[8.2.39], @deva[ष्] → @deva[ड्]
- Result: @deva[षड्]

Step 2: @deva[षड्] + @deva[मासाः]

- @deva[ड्] stands before the nasal @deva[म्]
- By @ref[8.4.45] (optional nasalization), @deva[ड्] → @deva[ण्]
- Result: @deva[षण्मासाः]

All these rules belong to the last three pādas of the @deva[अष्टाध्यायी], where rules are applied in the order in which they stand.

---

## concept - Summary

The rules of this path:

| Type                               | Rule         | What happens                                                     |
| ---------------------------------- | ------------ | ---------------------------------------------------------------- |
| **Word-final neutralization**      | @ref[8.2.39] | All obstruents become voiced unaspirate (@deva[जश्]) at word-end |
| **Palatal → velar** | @ref[8.2.30] | Palatals become velars before a stop or sibilant, and at word-end |
| **Voicing assimilation**           | @ref[8.4.53] | Voice before voiced                                              |
| **Devoicing assimilation**         | @ref[8.4.55] | Devoice before voiceless                                         |
| **Place assimilation (palatal)**   | @ref[8.4.40] | Dentals become palatals before palatals                          |
| **Place assimilation (retroflex)** | @ref[8.4.41] | Dentals become retroflexes before retroflexes                    |
| **Optional nasalization**          | @ref[8.4.45] | Stop optionally becomes class-nasal before nasal                 |
| **@deva[ण]-retroflexion**          | @ref[8.4.2]  | @deva[न्] → @deva[ण्] after @deva[र्] or @deva[ष्]               |
| **Anusvara**                       | @ref[8.3.23] | @deva[म्] → @deva[ं] before consonants                           |

In reading, the work is the reverse. We see @deva[सद्गुरुः] and must ask what the @deva[द्] was.

---

## concept - What's Next?

There are three kinds of sandhi, each with its path:

1. **Vowel Sandhi** (@deva[अच्सन्धिः]) -- how vowels merge
2. **Visarga Sandhi** (@deva[विसर्गसन्धिः]) -- how final @deva[स्] and @deva[र्] transform
3. **Consonant Sandhi** (@deva[हल्सन्धिः]) -- how stops, nasals, and sibilants assimilate

These paths make use of the rules:

- **Compound Formation** (@deva[समासः]) -- the members of a compound are joined by sandhi
- **Consonant-Stem Nouns** (@deva[हलन्तसुबन्तम्]) -- stems whose last consonant changes before the case endings
- **Verb Forms** -- the same rules inside the verb
