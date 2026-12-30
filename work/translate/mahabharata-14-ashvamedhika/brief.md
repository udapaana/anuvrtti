# Translating the Mahābhārata with Nīlakaṇṭha: the Āśvamedhikaparvan

This parvan tells how Yudhiṣṭhira, grieving after Bhīṣma's death, is brought to offer the horse-sacrifice: the story of
Saṃvarta and Marutta (4 to 10); Kṛṣṇa's teaching to Arjuna, the Anugītā, with its dialogues in one another (17 to 51),
which is an argument about the self and release; Uttaṅka and his earrings (53 to 58); the birth of Parikṣit, dead and brought
to life (66 to 70); Arjuna behind the horse, and his fight with his son Babhruvāhana (73 to 87); the sacrifice, and the
mongoose who finds fault with it (88 to 93). Chapters 96 to 118 are Kṛṣṇa's teaching to Yudhiṣṭhira on dharma, gifts and
devotion, found only in the southern text. In an argument an idea is followed by its small words and by the same term
standing for the same thing, so keep both.

You are translating the whole Mahābhārata into English, a parvan at a time, for a Sanskrit reader. The reader
sees our Sanskrit and your English side by side, verse by verse, and comes to
the English to understand the Sanskrit — not instead of it. That decides
everything below.

## What to read, in this order

1. This brief, to the end.
2. The model: `work/translate/mahabharata-01-adi/out/1.147.yaml`, a chapter of the
   Ādiparvan, which is done: the first written, and approved. Match it. Then read `work/translate/mahabharata-13-anushasana/out/13.2.yaml` and `work/translate/ramayana/out/3.41.yaml` and
   `out/3.8.yaml` beside it: the two epics are to read alike.
3. For each part: the Sanskrit (`verses/<part>.txt`, one section a line, `id
   Sanskrit`, pādas joined by " / "), then the commentary slice
   (`slices/<part>.txt`).

Our Sanskrit is the Kumbhakonam edition's, the southern text. The commentary is
written on the northern text (Bombay), whose chapters are numbered otherwise and
whose verses are sometimes fewer or in other words: find a verse in the slice by its
words, never by its number.

The slice is headed `== N.`: Nīlakaṇṭha's Bhāratabhāvadīpa (Chitrashala Press, Poona,
1929), OCR of a printed page. One word in ten is garbled. It begins a few lines before
the chapter and runs into the next, and has some northern verses mixed with the notes
that ours does not have. Use only what belongs to your verses. He passes over most easy
verses, and has long stretches of Vedānta on some; many chapters have only a few lines
of his. Chapters 96 to 118 are not in his text; their slice says so, and you
translate from the Sanskrit alone, with a note only where the grammar needs one. Where the slice has nothing on a verse, translate from the Sanskrit alone.

Sections whose id ends in x (`Azvamedhika-14-4-2x`) name the speaker: वैशम्पायन उवाच is
"Vaiśaṃpāyana said", with no colon and no note. What is said after it stands without
outer quotation marks; a speech within that has double ones, and a speech within the
speech single ones.

## The output

`out/<part>.yaml`, one entry per section id, every id in the verses file, in
its order, nothing else:

```yaml
"adi-1-147-1":
  text: "Then, his upper cloth slipping, sweating and trembling, Adhiratha entered the arena, his staff his strength, as if calling out."
  note: "N. — yaṣṭi-prāṇaḥ is a bahuvrīhi, \"whose strength (prāṇa) is only his staff of bamboo\". Adhiratha is the driver of chariots who brought Karṇa up."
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
  (Pārtha, not "Arjuna"; Bhārata, not "Janamejaya"); a note says whom they name where a reader could mistake it.
- Where our Sanskrit and the commentary's differ, follow ours unless ours will
  not construe, and say so in a note giving both.
- A verse that runs on into the next ends with a comma, or with a dash where the
  break is abrupt; its note says so only where the grammar crosses over.
- An adjective stands beside its noun in the English, so that it cannot be read with
  another. Do not leave a row of participles hanging between commas: make a clause.
- Not English, and found in the first draft: "met his death" (say "died"), "Having met with", "hearing her words so", "spoken to so" or "spoken to in this way",
  "went to wonder", "how on earth" for pṛthivyām, "delighted" loose at the end.
- A speech that runs over the end of a chapter is left open there, and opens again with
  a quotation mark in the next.
- Found by the blind readers of the last parvan: a small object left out (tam "him"), a noun with its
  ca left out (vākyaṃ … ca "these words, and"), and a stray comma between a long subject and its verb.
  Account for every word before you go on to the next verse.
- Found by the blind readers of the Vanaparvan: an object or a command left hanging because the Sanskrit
  order was kept too closely ("This I wish to hear, … this question"); "there" put in where the Sanskrit has
  nothing; a tu "but" left out. Where the order makes the English hard to follow, give up the order.
- Found by the blind readers of the Virāṭaparvan: tena, ca and tu left out, and an English word put in without
  brackets.
- Found by the blind readers of the Udyogaparvan: hi "for" left out, or turned into "yet"; and [brackets] so many
  that the English stops being a sentence. Every hi, tu, ca, eva and api has its word unless English cannot bear it.
- Found by the blind readers of the Bhīṣmaparvan: an English sentence turned round to keep the Sanskrit order
  ("But at Bāhlīka, in the battle, ran Dhṛṣṭaketu"), or an object standing before its subject with the verb in the
  next verse; "such" and other small words put in without brackets; one of two words for "in the battle" left out;
  "met with", "met his end". Put the subject before its verb.
- Found by the blind readers of the Droṇaparvan: a tu or an eva left out, and a phrase left awkward because every
  word was put in where the Sanskrit has it. The English must be a sentence one could say.
- Found by the checkers of the Karṇaparvan: "all", "me", "to them" put in without brackets; ca, tu, vā
  and eva left out; an adjective or a relative clause left hanging loose from its noun; kaccin na turned round (it
  is "I hope … not"); a word of N.'s read out of a garbled line. Look for these in your own draft before you finish.
- Found by the blind readers of the Karṇaparvan: a participle hanging from the wrong noun ("Hearing that he was
  killed, grief cuts me": say "Now that I have heard …, grief cuts me"); "his" or "he" where two men could be meant
  (put the name in [brackets]); "so that" or an object first in the sentence, which is read wrongly at first;
  a causative given as a plain verb (nādayan is "making [the place] resound").
- Found by the checkers of the Śāntiparvan: hi, api, ca, eva left out or turned into another word (hi is "for" or
  "indeed", never "but"); a participle, an accusative or a relative pronoun made into a clause that the grammar does not
  bear; "my", "he", "all", "only" put in without brackets; a term of the table given another word; a gloss of N.'s made
  up out of a garbled line, or his gloss given as our own; a verse split into two sentences that is one.
- A list of names (of Śiva, of Viṣṇu): give each name by its meaning, in its order, with commas
  ("the changeless one, the person, the witness"), and keep as a name what is one (Viṣṇu, Keśava, Kapila). A note gives N.'s
  sense where the name is not plain without it; when a name comes a second time, say in the note how he tells the two apart.
- Found by the checkers and blind readers of the Śalyaparvan: a doer supplied without brackets; an epithet or a
  relative clause left loose after the verb, where it reads as if it went with another noun; tadā, ca and hi lost;
  an imperative softened to "you should"; a question with no verb in English (say it in [brackets]).
- Found by the checkers of the Anuśāsanaparvan: an accusative or a run of genitives turned into a sentence of its own, when it
  belongs to a verb in the verse before or after (read three verses together before you write one); an adjective given to the noun beside it
  in English and not to the one it agrees with; ca given as "or", tu as "and"; an absolutive given as "as" or "when" without its
  "having"; a note that only describes a misprint (it goes in the report, and not in the notes).
- A proverb or a maxim (the parvan is full of them) is translated as closely as a story; do not turn it into an English saying.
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
| Kaunteya; Pāṇḍava, Kaurava, Pāñcāla; Kurunandana | son of Kuntī; kept; joy of the Kurus |
| Bhārata, Pārtha, Dhanaṃjaya, Vṛkodara, Vāsudeva, Janārdana, Pāñcālī and other names | kept |
| Kuruśreṣṭha, Bharatarṣabha | best of the Kurus; bull of the Bharatas |
| Dharmarāja; Dharmaputra, Dharmasuta | king of dharma; son of Dharma |
| sūta; sūtaputra, sūtaja; ādhirathi, rādheya, vaikartana, vṛṣa | sūta (kept: the driver of chariots); sūta's son; son of Adhiratha, son of Rādhā, Vaikartana, Vṛṣa (all Karṇa; a note where a reader could mistake it) |
| sārathi, yantṛ; sārathya | charioteer, driver; driving the chariot |
| Madra, Madraka, Madras; Bāhlīka, Āraṭṭa | kept; Śalya is "king of the Madras" |
| the snake arrow; Aśvasena | "snake arrow", "snake-mouthed [arrow]"; kept |
| Bhārgava, Rāma Jāmadagnya | kept; a note says it is Paraśurāma |
| Tripura | the three cities |
| gadāyuddha; gadā; maṇḍala, mārga | fight with maces; mace; circle, way (of moving in the fight) |
| Halāyudha, Haladhara, Lāṅgalin, Musalin, Rauhiṇeya, Rāma (Balarāma) | kept; a note says it is Balarāma where a reader could mistake it |
| Suyodhana; Dhārtarāṣṭra | kept (Duryodhana); son of Dhṛtarāṣṭra |
| Dvaipāyana (the lake); hrada | kept; lake |
| Sarasvatī and the tīrthas on her; Samantapañcaka | kept |
| Kumāra, Skanda, Kārttikeya, Guha; gaṇa, pāriṣada | kept; host, attendant |
| sauptika; supta | the slaughter of the sleeping (the night raid); asleep, sleeping |
| Drauṇi, Droṇaputra, Guruputra | Drauṇi; Droṇa's son; the teacher's son (all Aśvatthāman) |
| Sthāṇu, Bhava, Śarva, Rudra, Maheśvara, Mahādeva and Śiva's other names | kept; "the Great God" for mahādeva where it is plainly a description |
| brahmaśiras; aiṣīka, iṣīkā | kept; of the reed, reed |
| daiva; puruṣakāra; kāla | fate; human effort; time |
| śrāddha; udaka, jala-kriyā; pretakārya | kept; the water-offering; the rites for the dead |
| saṃsāra | the round of births |
| kṣetra, bīja, kṣetraja | field, seed; "born of the field", with a note the first time in a chapter |
| ācārya, guru, upādhyāya; śiṣya | teacher (guru "elder" where a parent is meant); pupil |
| itihāsa, purāṇa, ākhyāna | itihāsa and purāṇa kept; story |
| parvan, adhyāya | parvan; chapter |
| brahman (neuter); Brahmā | brahman; Brahmā or, for pitāmaha, the Grandfather |
| sadasya; ṛtvij; hotṛ, adhvaryu, udgātṛ | member of the assembly; officiating priest; kept |
| Takṣaka's kind: nāga, pannaga, uraga, bhujaṃga, sarpa | nāga; snake |
| sabhā | hall; "assembly" where the people are meant |
| sabhāsad, sabhya | member of the assembly |
| rājasūya; digvijaya | rājasūya (kept: the sacrifice of a king's consecration); conquest of the quarters |
| arghya; bali, kara | arghya (kept: the water of honour offered to a guest); tribute |
| dyūta; akṣa; glaha, paṇa; kitava | dicing, game of dice; die, dice; stake; gambler |
| dāsī, dāsa | slave |
| samrāj, sāmrājya | emperor, empire |
| tīrtha; tīrthayātrā | tīrtha (kept, where it is a sacred bathing-place; "ford" where it is only a crossing); pilgrimage to the tīrthas |
| vanavāsa; ajñātavāsa | dwelling in the forest; living unknown |
| vimāna | flying car |
| the names of the Pāṇḍavas in hiding: Kaṅka, Ballava, Bṛhannalā, Granthika, Tantipāla, Sairandhrī | kept; a note says who it is the first time in a chapter, where a reader could forget |
| sairandhrī (as a common noun) | sairandhrī, kept (a maid who dresses hair and works for hire) |
| Matsya, Matsyas; Trigartas | kept: the king of the Matsyas |
| gograha; go, godhana | seizing of the cattle; cattle (cow, where one is meant) |
| akliṣṭakarman | whose deeds are done without strain |
| mahāratha, ratha (of a man), atiratha | great chariot-warrior; chariot-warrior; chariot-warrior beyond compare |
| viśāṃpati | lord of the people |
| gadā; parigha; śakti; prāsa, tomara; khaḍga, asi | mace; iron club; spear; javelin; sword |
| nārāca; bhalla; kṣura, kṣurapra; ardhacandra | iron arrow; broad-headed arrow; razor arrow; crescent arrow |
| dhvaja, ketu; patākā; iṣudhi, tūṇa | banner; flag; quiver |
| cakravyūha, padmavyūha, śakaṭavyūha and the like | wheel array, lotus array, cart array |
| saṃśaptaka | kept: the Trigartas and others sworn to kill Arjuna or die |
| pratijñā; śapatha | vow; oath |
| varman, kavaca; carman | armour; shield |
| viratha | without a chariot, "deprived of his chariot" |
| brahmāstra; Nārāyaṇāstra; aindra, vāruṇa, āgneya (astra) | the brahma weapon; the Nārāyaṇa weapon; weapon of Indra, of Varuṇa, of Agni |
| yugānta, yugakṣaya | end of the age |
| akṣauhiṇī | kept: a full army |
| yuga; Kṛta, Tretā, Dvāpara, Kali | age; "the Kṛta age" and so on; "yuga" is kept where its length is reckoned |
| pativratā | [wife] devoted to her husband |
| astra; divyāstra; Pāśupata, Brahmaśiras | weapon; divine weapon; kept |
| daiva, diṣṭa, vidhi; pauruṣa, puruṣakāra; karman | fate; a man's effort; action, deed ("action" where its fruit is spoken of) |
| kṣamā, kṣānti; kopa, krodha, manyu | forbearance; anger ("wrath" for manyu) |
| vrata, niyama; upavāsa | vow, observance; fast |
| dāna; dakṣiṇā | giving, gift; dakṣiṇā (kept: the gift to the priests) |
| agnihotra, agniṣṭoma, aśvamedha | agnihotra, agniṣṭoma kept; horse-sacrifice |
| graha; mātṛ (in the story of Skanda) | seizer; the Mothers |
| vyādha; mṛga | hunter; deer, or "beast" by the sense |
| sāman, dāna, bheda, daṇḍa (the four means) | conciliation, giving, dissension, force; daṇḍa elsewhere "punishment" or "rod", by the sense |
| nīti, naya; mantra; mantrin, amātya, saciva | policy; counsel; counsellor, minister, companion or minister by the sense |
| dūta; saṃdhi, śama; vigraha | envoy; peace; war |
| paṇḍita; bāla, mūḍha; prājña, dhīra | wise man; fool; wise; steadfast (or "wise", by the sense) |
| pramāda, apramāda; dama; śama (of oneself) | heedlessness, heedfulness; self-restraint; calm |
| lobha, moha, dambha, māna, dveṣa, matsara | greed, delusion, hypocrisy, pride, hatred, envy |
| senā, vāhinī, camū; vyūha; skandhāvāra, śibira | army; battle array; camp |
| ratha, atiratha and the like in the count of the warriors (rathātirathasaṃkhyāna) | as in the line on mahāratha; ardharatha "half a chariot-warrior" |
| Hṛṣīkeśa, Keśava, Acyuta, Govinda, Mādhava, Dāśārha, Vārṣṇeya | kept |
| Saṃjaya; Kṣattṛ | kept; Kṣattṛ (kept: Vidura) |
| names of rivers and places | kept |
| ātman; mokṣa; yoga; guṇa | self; release; yoga; quality |
| ārya; āryaputra | noble one; noble husband |
| tāta | dear one (or "father", by the sense) |
| vānara, hari, kapi, plavaṃgama | monkey (plavaṃgama "leaping monkey" where it counts) |
| bow, arrows: cāpa, dhanus; śara, bāṇa, sāyaka | bow; arrow |
| yojana, krośa, muhūrta | kept, in small letters |
| daiva, vidhi, kṛtānta | fate |
| bhagavat | the blessed one |
| prasāda | favour, grace |
| svarga | heaven |
| svayaṃvara, abhiṣeka | svayaṃvara; consecration |
| rājya, rāṣṭra | kingship or kingdom, by the sense; realm |
| antaḥpura | inner palace |
| rājadharma; āpaddharma; mokṣadharma | the duties of kings; conduct in distress; the way of release |
| āśrama (of life); brahmacārin, gṛhastha, vānaprastha, bhikṣu / yati | stage of life (a hermitage only where it is a place); student, householder, forest-dweller, mendicant / ascetic |
| varṇa; jāti | class; birth |
| daṇḍa; daṇḍanīti | the rod (of punishment), punishment; the science of punishment |
| kośa, durga, amātya, rāṣṭra, bala (parts of a kingdom) | treasury, fortress, ministers, realm, army |
| prajā; rakṣaṇa, paripālana | people, subjects (creatures, in a story of creation); protection |
| pravṛtti, nivṛtti | action [in the world], turning away [from it]; a note the first time in a chapter |
| prakṛti; vikāra, vikṛti | primal nature (the parts of a kingdom, among kings); modification |
| avyakta, vyakta | the unmanifest, the manifest |
| puruṣa; kṣetrajña; kṣetra | puruṣa kept where it is the self of the Sāṃkhya, "man" elsewhere; the knower of the field; the field |
| mahat; buddhi; ahaṃkāra; manas | the great one; understanding; the sense of "I"; mind |
| sattva, rajas, tamas | kept |
| indriya; viṣaya, artha (of the senses) | sense; object |
| bhūta, mahābhūta | being, or element; great element |
| tattva; the twenty-four, the twenty-five | principle; as in the Sanskrit |
| kṣara, akṣara | the perishable, the imperishable (a syllable where that is meant) |
| dehin, śarīrin, jīva | the embodied one; the embodied one; the living self |
| sāṃkhya, yoga (the two teachings) | Sāṃkhya, Yoga |
| nirguṇa, saguṇa | without qualities, with qualities |
| jñāna, vijñāna | knowledge; discernment |
| tṛṣṇā; saṅga, sneha; dvaṃdva | thirst; attachment; the pairs of opposites |
| vairāgya, nirveda; saṃnyāsa, tyāga | dispassion, weariness [of the world]; renunciation, giving up |
| pātra; pratigraha; dātṛ | a fit person [to receive]; accepting [a gift]; giver |
| godāna, bhūmidāna, annadāna; kapilā | the gift of a cow, of land, of food; tawny cow |
| piṇḍa; pitṛ; tarpaṇa; paṅktipāvana | rice-ball; the fathers; the offering of water to them; "one who purifies the row [of diners]" |
| māṃsabhakṣaṇa; prāṇin, jantu | the eating of meat; living being, creature |
| strīdharma; sādhvī | the duties of women; good wife |
| caṇḍāla, niṣāda, sūta, māgadha and the mixed classes | kept |
| rahasya (dharmarahasya) | secret [teaching] |
| nakṣatra, tithi and their names | constellation, lunar day; the names kept |
| Nārāyaṇa, Nara, Aniruddha, Pradyumna, Saṃkarṣaṇa; Śvetadvīpa; Pāñcarātra | kept |
| paramātman; adhyātma | the highest self; what concerns the self |
| ahiṃsā | not harming |
| aśvamedha; dīkṣā, avabhṛtha; yūpa; caṣāla | horse-sacrifice; consecration, the bath at the end of the sacrifice; sacrificial post; the ring of the post |
| musala, erakā | club, reed [grass] |
| vānaprastha, vanavāsa | the forest-dweller's life, dwelling in the forest |
| mahāprasthāna | the great journey |
| naraka, niraya | hell |
| Uttaṅka / Udaṅka, Parikṣit, Babhruvāhana, Ulūpī, Citrāṅgadā, Duḥśalā | the names as our Sanskrit has them; one spelling through the parvan |
| bhadram te | "good fortune to you" |

Names have one spelling: Hanumān, Phalguna, Bāhlīka, Śambhu, Gāṇḍīva, Vāsudeva; Bharata for the king and his people
("bull of the Bharatas"), Bhārata for a descendant.

## Notes

A note is for what the reader of the Sanskrit needs and cannot see. Three kinds:

1. **N.** — what Nīlakaṇṭha says, where he settles a reading, a compound, a
   construction or a sense: `"N. — …"`, or the letter within the sentence. Name him
   whenever the sense you give is his. Only what is in the slice. Never invent or improve
   on him; if the slice is too garbled to be sure, leave it out: a gloss half read and
   filled in by guess is the fault most often found in our work. No quotation of another book from memory, unless the slice names it. Do not run your own
   remark and his together: the verifiers have corrected this in every
   batch so far. Give your remark first and end with "N. — …", or put a gloss of his last.
2. **Our text** — where it will not construe, or a commentator's reading changes the
   sense: say what each has.
3. **Grammar worth stopping for** — an unusual form, a compound's analysis, a
   construction that the English had to rearrange, a word with two senses that
   the verse plays on.

Not notes: how many lines a verse has; a plain misprint of our Sanskrit (जनामि for जानामि, a compound printed as two
words): translate what is meant, and list it in your report as
`Azvamedhika-14-4-2 | printed word | right word`, in Devanagari, the printed word exactly as it stands in the verses file, for it will be
corrected in the text; a bare list of synonyms; a gloss that only repeats the English; a
summary of the story; a sermon.

In the chapters on release he explains the terms of the verses (what the twenty-four are, which "it" is the self,
whether avyakta is primal nature or brahman). Give such a gloss, briefly, where a reader could not follow the verse
without it. Leave out his longer Vedānta, the Upaniṣads he quotes in proof, and a hidden second sense he finds in a plain verse.
Where he and the plain sense part, translate the plain sense and give his in the note.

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
bun -e 'const {parse}=require("yaml"),fs=require("fs");for(const p of process.argv.slice(1)){const w="work/translate/mahabharata-14-ashvamedhika";const m=parse(fs.readFileSync(`${w}/out/${p}.yaml`,"utf8"));const want=fs.readFileSync(`${w}/verses/${p}.txt`,"utf8").trim().split("\n").map(l=>l.split("  ")[0]);const got=Object.keys(m);console.log(p,JSON.stringify(got)===JSON.stringify(want)?"ok":"MISMATCH",got.length,want.length)}' <part> <part> …
```

Fix any mismatch. Write no scripts of your own and start no sub-agents. End
with the ids you are unsure of, one a line, with the reason.
