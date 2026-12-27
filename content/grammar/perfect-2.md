---
title: "The perfect: particular roots, and the periphrastic perfect"
part: Verbs
order: 565
kale: 509-528
summary: Roots that lose a nasal or a vowel in the weak forms of the perfect, the roots that take ए without reduplication, the irregular perfects, and the periphrastic perfect with आम्.
---

The chapter on the perfect built the reduplicative perfect for the ordinary
root, and said which roots take the periphrastic perfect instead.
This chapter does two things with it. First it takes the roots whose perfect
departs from the general rules, and sorts them by how they depart: a nasal or a
vowel lost, an ए where none was expected, a substitute root, a changed
reduplication. Then it forms the periphrastic perfect, with the affix आम्
and an auxiliary verb.

Nearly everything below depends on two facts from that chapter, and we
recall them.

- **Strong and weak endings.** The three singular endings of the परस्मैपद,
  अ, थ, अ, are strong; every other ending of the perfect is weak. A weak
  ending is कित् after a root that does not end in a conjunct consonant
  (@sutra[1.2.5]), and before it the root's vowel takes no गुण: बिभिदुः,
  not बिभेदुः.
- **The ए of पेचुः.** A root with a short अ between two single consonants,
  whose first consonant is not changed in the reduplication, replaces the अ
  with ए and drops the reduplication before a weak ending (@sutra[6.4.120]),
  and before थ when it takes इ (@sutra[6.4.121]): पच्, पेचुः, पेचिथ
  (@ref[500]).

The first accounts for the roots of the next section; the roots of the
section after it take the second because the grammar names them.

## Roots that lose a sound in the weak forms

### The nasal

A root with a nasal before its last consonant loses it before an affix that is
कित् or ङित् (@sutra[6.4.24]). In the perfect this almost never happens, for a
simple reason: such a root ends in a conjunct, so by @sutra[1.2.5] its weak
endings are not कित्. ननन्द, ननन्दुः keep the nasal throughout.

Four roots are the exception. A वार्त्तिक on @sutra[1.2.6] makes the
endings of लिट् optionally कित् after श्रन्थ् "loosen", ग्रन्थ् "string
together", दम्भ् "deceive" and स्वञ्ज् "embrace", and the nasal is then lost. With
it gone, the first three also take the ए of @ref[500]: श्रेथुः, ग्रेथुः, देभुः.
For दम्भ् that is the ordinary rule at work, since देभुः is to दभ् what पेचुः
is to पच्. For the other two it is not: श्र and ग्र are not single consonants,
and the ग् of ग्रथ् becomes ज् in the reduplication. The forms are recorded;
they must be learned.

```conjugation
root: श्रन्थ्
dhatu: { aupadeshika: 'SranTa~', gana: Kryadi }
lakara: लिट्
gloss: loosen
from: 509
forms: |
  शश्रन्थ/श्रेथ शश्रन्थतुः/श्रेथतुः शश्रन्थुः/श्रेथुः
  शश्रन्थिथ/श्रेथिथ शश्रन्थथुः/श्रेथथुः शश्रन्थ/श्रेथ
  शश्रन्थ/श्रेथ शश्रन्थिव/श्रेथिव शश्रन्थिम/श्रेथिम
```

Kāle allows the short form in the strong singulars as well: श्रेथ, श्रेथिथ.
The reader will find grammars that give the singular with the nasal only, as
the ordinary rule would.

```verbforms
cells: [3.s, 2.s, 3.p]
from: 509
rows:
  - { root: ग्रन्थ्, gloss: string together, at: { 3.s: जग्रन्थ/ग्रेथ, 2.s: जग्रन्थिथ/ग्रेथिथ, 3.p: जग्रन्थुः/ग्रेथुः } }
  - { root: दम्भ्, gloss: deceive, at: { 3.s: ददम्भ/देभ, 2.s: ददम्भिथ/देभिथ, 3.p: ददम्भुः/देभुः } }
  - { root: स्वञ्ज्, dhatu: { aupadeshika: 'zva\nja~\', gana: Bhvadi }, lakara: लिट्, gloss: embrace }
```

स्वञ्ज् takes only the आत्मनेपद, where every ending is weak, so it has
the two forms everywhere. Its स्व is a conjunct, and it keeps its
reduplication: सस्वजे, not स्वेजे.

### The vowel

The अ of गम् "go", हन् "kill", जन् "be born", खन् "dig" and घस् "eat" is lost
before a weak ending that begins with a vowel (@sutra[6.4.98]). The strong
forms are regular: जगाम, जघान, चखान. In the weak forms the root is reduced to two
consonants, which then meet as the rules of sandhi require.

- हन् has घ् for its ह् after the reduplication, in every form
  (@sutra[7.3.55]): जघान, जघ्नुः.
- जन् becomes ज्ञ्, the न् turning palatal after ज् (@sutra[8.4.40]): जज्ञे.
- घस् becomes क्ष्: the घ् is unvoiced before स् (@sutra[8.4.55]), and the स्
  becomes ष् (@sutra[8.3.60]): जक्षुः.

```conjugation
root: गम्
dhatu: { aupadeshika: 'ga\mx~', gana: Bhvadi }
lakara: लिट्
gloss: go
```

> नन्दं जघान चाणक्यस् तीक्ष्णदूतप्रयोगतः ।
> तद् दूरान्तरितं दूतं पश्येद् वीरसमन्वितः ॥
>
> चाणक्य killed नन्द by sending a sharp agent. So a king should receive an
> envoy at a distance, with warriors about him. — हितोपदेश 3.62

```verbforms
cells: [3.s, 3.p, 2.s, 1.p]
rows:
  - { root: हन्, dhatu: { aupadeshika: 'ha\na~', gana: Adadi }, lakara: लिट्, gloss: kill }
  - { root: खन्, dhatu: { aupadeshika: 'Kanu~^', gana: Bhvadi }, lakara: लिट्, pada: P, gloss: dig }
  - { root: खन्, dhatu: { aupadeshika: 'Kanu~^', gana: Bhvadi }, lakara: लिट्, pada: A }
  - { root: जन्, dhatu: { aupadeshika: 'janI~\', gana: Divadi }, lakara: लिट्, gloss: be born }
```

> भरतो नाम कैकेय्यां जज्ञे सत्यपराक्रमः
>
> The one named भरत, whose valour was true, was born of कैकेयी. —
> रामायण [1.17.8](/reader/text/ramayana?part=1.17&section=1.17.8)

घस् is rare in the present; its perfect serves as the perfect of अद् "eat",
and is shown with the substitutes below. The rule does not apply to the second
aorist, whose weak forms keep the अ (अगमत्); that is the subject of the
chapter on the first and second forms of the aorist.

In Kāle: @ref[509] on the nasal, @ref[510] on the vowel.

## More roots that take ए

The rule that gives पेचुः has three conditions: a short अ, single consonants on
either side of it, and a first consonant that the reduplication does not change.
A root of the shape पत् meets all three. The roots of this section fail at
least one, and the grammar names them so that they take the ए all the same.

Five take it always (@sutra[6.4.122], @sutra[6.4.123]):

- तॄ "cross": its ॠ becomes अर् in the perfect, so the अ is a गुण
  substitute, which @sutra[6.4.126] would otherwise exclude.
- फल् "bear fruit" and भज् "share, serve": their first consonant is changed in
  the reduplication, पफाल, बभाज.
- त्रप् "be ashamed": it begins with two consonants.
- राध् in the sense "injure", which in practice means with अप: its vowel is
  आ.

```verbforms
cells: [3.s, 3.p, 2.s]
caption: Roots that take ए always
rows:
  - { root: तॄ, dhatu: { aupadeshika: 'tF', gana: Bhvadi }, lakara: लिट्, gloss: cross }
  - { root: फल्, dhatu: { aupadeshika: 'Pala~', gana: Bhvadi }, lakara: लिट्, gloss: bear fruit }
  - { root: भज्, dhatu: { aupadeshika: 'Ba\ja~^', gana: Bhvadi }, lakara: लिट्, pada: P, gloss: share }
  - { root: भज्, dhatu: { aupadeshika: 'Ba\ja~^', gana: Bhvadi }, lakara: लिट्, pada: A }
  - { root: त्रप्, dhatu: { aupadeshika: 'trapU~\z', gana: Bhvadi }, lakara: लिट्, gloss: be ashamed }
  - { root: राध्, dhatu: { aupadeshika: 'rA\Da~', gana: Svadi, prefixes: [apa] }, lakara: लिट्, gloss: "with अप, injure" }
```

The second person singular of भज् shows the second half of the rule. Without
इ the थ is not covered by @sutra[6.4.121], and the reduplication stays:
बभक्थ beside भेजिथ.

> रामः क्रोधं परं भेजे वधार्थं सर्वरक्षसाम्
>
> राम gave himself to the utmost anger, to slay all the राक्षसs. —
> रामायण [3.25.2](/reader/text/ramayana?part=3.25&section=3.25.2)

Ten more take it or not, as the speaker pleases (@sutra[6.4.124],
@sutra[6.4.125]): जॄ "grow old", भ्रम् "wander", त्रस् "tremble", and the
seven roots that begin with फण् in the धातुपाठ: फण्, राज्, भ्राज्, भ्राश्,
भ्लाश्, स्यम्, स्वन्.

```verbforms
cells: [3.s, 3.p, 2.s]
caption: Roots that take ए optionally
rows:
  - { root: जॄ, dhatu: { aupadeshika: 'jFz', gana: Divadi }, lakara: लिट्, gloss: grow old }
  - { root: भ्रम्, dhatu: { aupadeshika: 'Bramu~', gana: Bhvadi }, lakara: लिट्, gloss: wander }
  - { root: त्रस्, dhatu: { aupadeshika: 'trasI~', gana: Divadi }, lakara: लिट्, gloss: tremble }
  - { root: फण्, dhatu: { aupadeshika: 'PaRa~', gana: Bhvadi }, lakara: लिट्, gloss: go }
  - { root: राज्, dhatu: { aupadeshika: 'rAjf~^', gana: Bhvadi }, lakara: लिट्, pada: A, gloss: shine }
  - { root: भ्राज्, dhatu: { aupadeshika: 'wuBrAjf~\', gana: Bhvadi }, lakara: लिट्, gloss: shine }
  - { root: स्यम्, dhatu: { aupadeshika: 'syamu~', gana: Bhvadi }, lakara: लिट्, gloss: sound }
  - { root: स्वन्, dhatu: { aupadeshika: 'svana~', gana: Bhvadi }, lakara: लिट्, gloss: sound }
```

In Kāle: @ref[512], with @ref[500] for the rule itself.

## Irregular perfects

The reader may pass over this section on a first reading. Each root in it has
a rule of its own, and the rule is given beside it; nothing here bears on the
roots of the other sections.

### A substitute root

Five roots are replaced by another in the perfect, always or optionally.

- अद् "eat" by घस्, optionally (@sutra[2.4.40]): आद or जघास, and in the weak
  forms जक्षुः, by the rule of the last section.
- अज् "drive" by वी in the general tenses (@sutra[2.4.56]): विवाय, विव्युः.
  Before थ, व and म with इ, a वार्त्तिक on that सूत्र makes the replacement
  optional: आजिथ, आजिव, आजिम beside विवेथ, विव्यिव, विव्यिम.
- इ with अधि, "study", by गा (@sutra[2.4.49]): अधिजगे.
- चक्ष् "say" by ख्या, optionally in the perfect and always in the other
  general tenses (@sutra[2.4.54], @sutra[2.4.55]); a वार्त्तिक adds क्शा.
  ख्या is marked with ञ्, and so takes either pada, though चक्ष् itself is
  आत्मनेपद: आचख्यौ, आचख्ये, beside आचचक्षे.
- प्याय् "swell" by पी (@sutra[6.1.29]): पिप्ये. Kāle quotes the root as
  प्यै; the सूत्र is about प्याय्, ओप्यायी of the धातुपाठ, and the root प्यै
  of the धातुपाठ has the regular पप्ये.

```verbforms
cells: [3.s, 3.p, 2.s]
caption: Substitute roots
rows:
  - { root: अद्, dhatu: { aupadeshika: 'a\da~', gana: Adadi }, lakara: लिट्, gloss: eat }
  - { root: अज्, dhatu: { aupadeshika: 'aja~', gana: Bhvadi }, lakara: लिट्, gloss: drive }
  - { root: इ, dhatu: { aupadeshika: 'i\N', gana: Adadi, prefixes: [aDi] }, lakara: लिट्, gloss: "with अधि, study" }
  - { root: चक्ष्, dhatu: { aupadeshika: 'ca\kzi~\N', gana: Adadi, prefixes: [AN] }, lakara: लिट्, pada: P, gloss: "with आ, tell" }
  - { root: चक्ष्, dhatu: { aupadeshika: 'ca\kzi~\N', gana: Adadi, prefixes: [AN] }, lakara: लिट्, pada: A }
  - { root: प्याय्, dhatu: { aupadeshika: 'o~pyAyI~\', gana: Bhvadi }, lakara: लिट्, gloss: swell }
```

### The reduplication or the root changed

- भू "be" takes व् before a vowel in the perfect (@sutra[6.4.88]), its
  reduplication has अ (@sutra[7.4.73]), and all its endings are कित्
  (@sutra[1.2.6]), even the strong ones. So बभूव, with neither गुण nor वृद्धि.
- जि "conquer" and हि "send" become गि and घि after the reduplication
  (@sutra[7.3.57], @sutra[7.3.56]): जिगाय, जिघाय. चि "gather" may become कि
  (@sutra[7.3.58]): चिकाय or चिचाय.
- इ "go" lengthens its reduplication before a weak ending
  (@sutra[7.4.69]): इयाय but ईयुः.
- दे "protect" has the base दिगि (@sutra[7.4.9]): दिग्ये.
- द्युत् "shine" and व्यथ् "tremble" take सम्प्रसारण in the reduplication
  (@sutra[7.4.67], @sutra[7.4.68]): दिद्युते, विव्यथे.
- दी "perish" inserts य् before a weak ending that begins with a vowel
  (@sutra[6.4.63]): दिदीये.

```verbforms
cells: [3.s, 3.p, 2.s]
rows:
  - { root: भू, dhatu: { aupadeshika: BU, gana: Bhvadi }, lakara: लिट्, gloss: be }
  - { root: जि, dhatu: { aupadeshika: 'ji\', gana: Bhvadi }, lakara: लिट्, gloss: conquer }
  - { root: हि, dhatu: { aupadeshika: 'hi\', gana: Svadi }, lakara: लिट्, gloss: send }
  - { root: चि, dhatu: { aupadeshika: 'ci\Y', gana: Svadi }, lakara: लिट्, pada: P, gloss: gather }
  - { root: इ, dhatu: { aupadeshika: 'i\R', gana: Adadi }, lakara: लिट्, gloss: go }
  - { root: दे, dhatu: { aupadeshika: 'de\N', gana: Bhvadi }, lakara: लिट्, gloss: protect }
  - { root: द्युत्, dhatu: { aupadeshika: 'dyuta~\', gana: Bhvadi }, lakara: लिट्, gloss: shine }
  - { root: व्यथ्, dhatu: { aupadeshika: 'vyaTa~\', gana: Bhvadi }, lakara: लिट्, gloss: tremble }
  - { root: दी, dhatu: { aupadeshika: 'dI\N', gana: Divadi }, lakara: लिट्, gloss: perish }
```

ऊर्णु "cover" begins with a vowel, and reduplicates its second syllable. The र् of
र्णु is not repeated, since it is the first of a cluster (@sutra[6.1.3]), and so
ऊर्णुनाव, ऊर्णुनुवुः. Before इ the गुण of its vowel is optional (@sutra[1.2.3]):
ऊर्णुनुविथ or ऊर्णुनविथ.

### The augment इ before थ

अद्, ऋ "go" and व्ये "cover" always take इ before थ (@sutra[7.2.66]): आदिथ,
आरिथ, विव्ययिथ. The इ after विज् "tremble" is treated as ङित्
(@sutra[1.2.2]), so the root before it keeps its short vowel: विविजिथ, not
विवेजिथ. मस्ज् "sink" takes a nasal before a consonant (@sutra[7.1.60]), and
so its थ without इ is ममङ्क्थ.

```verbforms
cells: [3.s, 2.s, 1.d]
rows:
  - { root: अद्, dhatu: { aupadeshika: 'a\da~', gana: Adadi }, lakara: लिट्, gloss: eat, only: '^A' }
  - { root: ऋ, dhatu: { aupadeshika: 'f\', gana: Bhvadi }, lakara: लिट्, gloss: go }
  - { root: व्ये, dhatu: { aupadeshika: 'vye\Y', gana: Bhvadi }, lakara: लिट्, pada: P, gloss: cover }
  - { root: विज्, dhatu: { aupadeshika: 'o~vijI~', gana: Rudhadi }, lakara: लिट्, gloss: tremble }
  - { root: मस्ज्, dhatu: { aupadeshika: 'wuma\sjo~', gana: Tudadi }, lakara: लिट्, gloss: sink }
  - { root: ऊर्णु, dhatu: { aupadeshika: 'UrRuY', gana: Adadi }, lakara: लिट्, pada: P, gloss: cover }
```

In Kāle: @ref[511] on अद्; @ref[513] on भू; @ref[514] on जि, हि, चि;
@ref[515] on ऋ, अद्, व्ये, मस्ज् and अज्; @ref[516] on इ; @ref[517] on
अधि-इ; @ref[518] on ऊर्णु; @ref[519] on चक्ष्; @ref[520] on दी; @ref[521]
on दे; @ref[522] on द्युत्; @ref[523] on प्याय्; @ref[524] on व्यथ्;
@ref[525] on विज्.

## The periphrastic perfect

The chapter on the perfect defined the periphrastic perfect, आम् with a
perfect of कृ, भू or अस् after it (@sutra[3.1.35], @sutra[3.1.40]), and said
which roots take it. Here we form it.

### How it is made

The word in आम् is indeclinable, and the auxiliary carries the person, the
number and the pada. With कृ the pada is the root's own (@sutra[1.3.63]): an
आत्मनेपद root has चक्रे, a परस्मैपद root चकार. भू and अस् are परस्मैपद
roots, and take the परस्मैपद whatever the root before them. The perfect of
अस् is आस, a form found only here; elsewhere अस् has बभूव, the perfect of भू.

The म् of आम् becomes अनुस्वार before the auxiliary, and that अनुस्वार may be
written as the nasal of the next consonant: ईडांचक्रे or ईडाञ्चक्रे, the same
form. Before the vowel of आस it stays म्: ईडामास.

```conjugation
root: ईड्
dhatu: { aupadeshika: 'Iqa~\', gana: Adadi }
lakara: लिट्
gloss: praise
```

The roots that take आम् were listed in the chapter on the perfect: always the
derived roots and कास् (@sutra[3.1.35]), the roots that begin with a vowel
other than अ or आ and contain a heavy syllable (@sutra[3.1.36]), and दय्,
अय्, आस् (@sutra[3.1.37]); optionally उष्, विद् and जागृ (@sutra[3.1.38]).
The table takes one or two of each. Where a root has both perfects, both are
given.

```verbforms
cells: [3.s, 3.p, 2.s]
caption: Periphrastic perfects, with कृ only; भू and अस् serve as well
rows:
  - { root: चुर्, dhatu: { aupadeshika: 'cura~', gana: Curadi }, lakara: लिट्, pada: P, gloss: steal, only: '^(?!.*(AmbaBU|AmAs))' }
  - { root: कास्, dhatu: { aupadeshika: 'kAsf~\', gana: Bhvadi }, lakara: लिट्, gloss: cough, only: '^(?!.*(AmbaBU|AmAs))' }
  - { root: एध्, dhatu: { aupadeshika: 'eDa~\', gana: Bhvadi }, lakara: लिट्, gloss: grow, only: '^(?!.*(AmbaBU|AmAs))' }
  - { root: ईक्ष्, dhatu: { aupadeshika: 'Ikza~\', gana: Bhvadi }, lakara: लिट्, gloss: see, only: '^(?!.*(AmbaBU|AmAs))' }
  - { root: दय्, dhatu: { aupadeshika: 'daya~\', gana: Bhvadi }, lakara: लिट्, gloss: give, only: '^(?!.*(AmbaBU|AmAs))' }
  - { root: आस्, dhatu: { aupadeshika: 'Asa~\', gana: Adadi }, lakara: लिट्, gloss: sit, only: '^(?!.*(AmbaBU|AmAs))' }
  - { root: उष्, dhatu: { aupadeshika: 'uza~', gana: Bhvadi }, lakara: लिट्, gloss: burn, only: '^(?!.*(AmbaBU|AmAs))' }
  - { root: विद्, dhatu: { aupadeshika: 'vida~', gana: Adadi }, lakara: लिट्, gloss: know, only: '^(?!.*(AmbaBU|AmAs))' }
  - { root: जागृ, dhatu: { aupadeshika: 'jAgf', gana: Adadi }, lakara: लिट्, gloss: wake, only: '^(?!.*(AmbaBU|AmAs))' }
```

> ओषांचकार कामाग्निर् दशवक्त्रम् अहर्निशम् ।
> विदांचकार वैदेहीं रामाद् अन्यनिरुत्सुकाम् ॥
>
> The fire of love burned the ten-faced one day and night. He knew that
> वैदेही cared for no one but राम. — भट्टिकाव्य 6.1. The poem was written to
> show the rules of grammar at work, and its sixth canto opens with the two
> optional roots of @sutra[3.1.38]. The source prints
> दशा- for दश-.

**Roots with a secondary base.** गुप् "protect", धूप् "heat", विच्छ् "go",
पण् "praise" and पन् "praise" take the affix आय in the special tenses
(@sutra[3.1.28]), and ऋत् "pity" takes ईय (@sutra[3.1.29]). In the general
tenses the affix is optional (@sutra[3.1.31]). Where it is kept, the root ends
in an affix, and so takes आम् by @sutra[3.1.35]: गोपायांचकार beside जुगोप,
ऋतीयांचक्रे beside आनर्त.

### The vowel before आम्

आम् is an आर्धधातुक affix, and before it the root takes गुण of a final vowel
and of a short vowel before a final consonant, as before any such affix
(@sutra[7.3.84], @sutra[7.3.86]): उष् → ओषाम्, जागृ → जागराम्. विद् is the
exception, and keeps its इ: विदाम्. The grammar gives the form in
@sutra[3.1.41], which has विदांकुर्वन्तु; there is no further rule.

### Four roots reduplicated before आम्

भी "fear", ह्री "be ashamed", भृ "bear" and हु "offer" take आम् optionally,
and when they do they are first reduplicated, as in the present of the third
class (@sutra[3.1.39]): बिभयांचकार, जिह्रयांचकार, बिभरांचकार,
जुहवांचकार. The vowel before आम् takes गुण, as above.

```verbforms
cells: [3.s, 3.p, 2.s]
rows:
  - { root: भी, dhatu: { aupadeshika: 'YiBI\', gana: Juhotyadi }, lakara: लिट्, gloss: fear, only: '^(?!.*(AmbaBU|AmAs))' }
  - { root: ह्री, dhatu: { aupadeshika: 'hrI\', gana: Juhotyadi }, lakara: लिट्, gloss: be ashamed, only: '^(?!.*(AmbaBU|AmAs))' }
  - { root: भृ, dhatu: { aupadeshika: 'quBf\Y', gana: Juhotyadi }, lakara: लिट्, pada: P, gloss: bear, only: '^(?!.*(AmbaBU|AmAs))' }
  - { root: हु, dhatu: { aupadeshika: 'hu\', gana: Juhotyadi }, lakara: लिट्, gloss: offer, only: '^(?!.*(AmbaBU|AmAs))' }
```

In Kāle: @ref[526] on the formation; @ref[527] on गुण before आम्, with the
paradigms of ईड्, दय्, आस्, उष्, विद्, जागृ and the roots in आय; @ref[528]
on भी, ह्री, भृ, हु.
