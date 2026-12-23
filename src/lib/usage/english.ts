/**
 * english.ts — the plain English name of a grammatical tag, where one exists.
 *
 * A tag in the reader is Pāṇini's own word: प्रथमा, कर्तृ, लङ्. A beginner reads
 * the English beside it and learns the Sanskrit from that; `termNames` in the
 * preferences turns the English off. Only names an English grammar really uses
 * are here. शप् or भ्वादि gets "class 1" or nothing, never an invented word.
 *
 * Keys are schema values, checked by scripts/check-systems.ts.
 */
export const ENGLISH: Record<string, string> = {
  // case
  प्रथमा: 'nominative', द्वितीया: 'accusative', तृतीया: 'instrumental', चतुर्थी: 'dative',
  पञ्चमी: 'ablative', षष्ठी: 'genitive', सप्तमी: 'locative', सम्बोधन: 'vocative',
  // number, gender, person
  एकवचन: 'singular', द्विवचन: 'dual', बहुवचन: 'plural',
  पुंलिङ्ग: 'masculine', स्त्रीलिङ्ग: 'feminine', नपुंसकलिङ्ग: 'neuter',
  प्रथमपुरुष: 'third person', मध्यमपुरुष: 'second person', उत्तमपुरुष: 'first person',
  // role in the sentence
  कर्तृ: 'doer', कर्मन्: 'object', करण: 'instrument', सम्प्रदान: 'recipient',
  अपादान: 'source', अधिकरण: 'place', सम्बन्ध: 'relation',
  हेतु: 'cause', सहार्थ: 'accompaniment', निर्धारण: 'one of a group',
  // tense and mood
  'लट्': 'present', 'लङ्': 'imperfect', 'लिट्': 'perfect', 'लुट्': 'periphrastic future',
  'लृट्': 'future', 'लोट्': 'imperative', 'विधिलिङ्': 'optative', 'आशीर्लिङ्': 'benedictive',
  'लुङ्': 'aorist', 'लृङ्': 'conditional', 'लेट्': 'subjunctive',
  // voice, and the two sets of endings
  कर्तरि: 'active', कर्मणि: 'passive', भावे: 'impersonal',
  परस्मैपद: 'active endings', आत्मनेपद: 'middle endings',
  // the ten classes of root
  भ्वादि: 'class 1', अदादि: 'class 2', जुहोत्यादि: 'class 3', दिवादि: 'class 4', स्वादि: 'class 5',
  तुदादि: 'class 6', रुधादि: 'class 7', तनादि: 'class 8', क्र्यादि: 'class 9', चुरादि: 'class 10',
  // derived verbs
  'णिच्': 'causative', 'सन्': 'desiderative', 'यङ्': 'intensive',
  // participles and the like
  'क्त': 'past participle', 'क्तवतु': 'past active participle', 'शतृ': 'present participle',
  'शानच्': 'present middle participle', 'क्त्वा': 'gerund', 'ल्यप्': 'gerund, with a preverb',
  'तुमुन्': 'infinitive', कृत्य: 'gerundive', 'तव्य': 'gerundive', 'अनीयर्': 'gerundive',
  'ण्यत्': 'gerundive', 'तृच्': 'agent noun', 'ल्युट्': 'action noun', 'घञ्': 'action noun',
  'क्तिन्': 'action noun',
  // compounds
  तत्पुरुष: 'determinative', कर्मधारय: 'descriptive', द्विगु: 'numeral compound',
  बहुव्रीहि: 'possessive', द्वन्द्व: 'copulative', अव्ययीभाव: 'adverbial',
  // comparison
  'तरप्': 'comparative', 'तमप्': 'superlative',
  // kinds of word
  अव्यय: 'indeclinable', सर्वनाम: 'pronoun', विशेषण: 'adjective', संख्या: 'numeral',
  निपात: 'particle', उपसर्ग: 'preverb', क्रियाविशेषण: 'adverb', धातु: 'root', समास: 'compound',
  निर्देशवाचक: 'demonstrative', पुरुषवाचक: 'personal', प्रश्नवाचक: 'interrogative',
  सम्बन्धवाचक: 'relative'
};

export const englishOf = (tag: string): string => ENGLISH[tag] ?? '';
