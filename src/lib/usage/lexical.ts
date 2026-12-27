/**
 * lexical.ts — the tags that follow from a lemma or an affix, not from a reading.
 *
 * The completeness report has a long tail that looks like an authoring backlog
 * and is not one. सर्वनाम was 0% complete across 393 words, entirely because
 * every one of them lacked सर्वनाम-भेद — and सर्वनाम-भेद is not a judgement
 * about an occurrence. The pronoun stems are a closed list of nine, Pāṇini's
 * own, and किम् is प्रश्नवाचक in every sentence it will ever appear in. Asking a
 * person to write that tag 393 times is asking them to transcribe a lookup
 * table, and a transcribed table is a table with typos in it.
 *
 * So these are the lookups. Each maps a closed set to a value that the set
 * determines, the same way गण is determined by a root and विकरण by a गण — both
 * of which the schema already calls `derived` for exactly this reason.
 *
 * THE RULE FOR ADDING TO THIS FILE. An entry belongs here only if the value
 * follows from the key ALONE, with no appeal to the sentence. Where it does
 * not, the entry is left out and the tag stays authored — which is why क्त and
 * the कृत्य affixes are conspicuously absent below, and why अण् is missing from
 * the तद्धित table. Half a table is fine; a table that is right most of the
 * time is not, because a derived tag is asserted with the same confidence as an
 * authored one and the reader cannot tell them apart.
 *
 * An authored tag always wins over these — see `derivedFeatures` in
 * build-readings.ts. So a genuine exception is corrected by annotating it,
 * never by weakening the table.
 */

/**
 * सर्वनाम-भेद, from the pronoun stem. 1.1.27's सर्वादीनि list is closed and the
 * nine true pronouns in it each belong to exactly one class.
 */
export const SARVANAMA_BHEDA: Record<string, string> = {
  तद्: 'निर्देशवाचक',
  एतद्: 'निर्देशवाचक',
  इदम्: 'निर्देशवाचक',
  अदस्: 'निर्देशवाचक',
  किम्: 'प्रश्नवाचक',
  यद्: 'सम्बन्धवाचक',
  अस्मद्: 'पुरुषवाचक',
  युष्मद्: 'पुरुषवाचक',
  भवत्: 'आदरवाचक'
};

/**
 * संख्या-भेद, from the numeral stem.
 *
 * पूरण is the ordinal — the one that fills a place (5.2.48 तस्य पूरणे डट्).
 * संख्येय is the plain cardinal. संख्यान, the act of counting, is not asserted
 * here: it needs the sentence, and the corpus's collectives (त्रितय, दशक) are
 * तद्धित derivatives whose own affix already says so.
 */
export const SANKHYA_BHEDA: Record<string, string> = {
  // cardinals
  एक: 'संख्येय', द्वि: 'संख्येय', त्रि: 'संख्येय', चतुर्: 'संख्येय',
  पञ्चन्: 'संख्येय', षष्: 'संख्येय', सप्तन्: 'संख्येय', सप्त: 'संख्येय',
  अष्टन्: 'संख्येय', नवन्: 'संख्येय', दशन्: 'संख्येय',
  एकादशन्: 'संख्येय', द्वादशन्: 'संख्येय', चतुर्दशन्: 'संख्येय', विंशति: 'संख्येय',
  त्रिंशत्: 'संख्येय', षष्टि: 'संख्येय', शत: 'संख्येय', सहस्र: 'संख्येय',
  शतसहस्र: 'संख्येय', कोटिशत: 'संख्येय',
  // ordinals
  प्रथम: 'पूरण', द्वितीय: 'पूरण', तृतीय: 'पूरण', चतुर्थ: 'पूरण',
  पञ्चम: 'पूरण', षष्ठ: 'पूरण', सप्तम: 'पूरण', अष्टम: 'पूरण',
  नवम: 'पूरण', दशम: 'पूरण', आद्य: 'पूरण'
};

/**
 * प्रयोग, from the कृत् affix.
 *
 * 3.4.67 कर्तरि कृत् is the general rule: a कृत् affix denotes the agent unless
 * a later rule overrides. The overrides are 3.4.70 तयोरेव कृत्यक्तखलर्थाः — the
 * कृत्य affixes and क्त are कर्मणि or भावे — and the भावे section from 3.3.18
 * onwards, which is where घञ्, ल्युट् and क्तिन् live.
 *
 * WHAT IS DELIBERATELY MISSING. क्त and the कृत्य affixes (तव्य, अनीयर्, ण्यत्,
 * यत्, क्यप्) are cited above as the very rule that makes them ambiguous:
 * 3.4.70 offers कर्मणि AND भावे, and 3.4.72 sends क्त back to कर्तरि for
 * गत्यर्थ and अकर्मक roots — गतः is कर्तरि, दत्तः is कर्मणि. Choosing between
 * them needs the root's transitivity, and data/dhatupatha.tsv carries only
 * (code, dhātu, artha) — no सकर्मक/अकर्मक column. So they stay authored, which
 * is honest: they are 47 of the corpus's कृदन्त and the two commonest tags in
 * it, and guessing would put a wrong voice on all of them.
 */
export const KRT_PRAYOGA: Record<string, string> = {
  // 3.4.67 कर्तरि कृत् — agent participles and agent nouns
  शतृ: 'कर्तरि', शानच्: 'कर्तरि', क्वसु: 'कर्तरि', कानच्: 'कर्तरि',
  क्तवतु: 'कर्तरि', तृच्: 'कर्तरि', तृन्: 'कर्तरि', ण्वुल्: 'कर्तरि',
  णिनि: 'कर्तरि',
  /*
    The कृदव्यय. They take no ending and name no participant; the action they
    carry belongs to the main verb's agent — पठित्वा गच्छति is one person doing
    both — so they are कर्तरि in the only sense the term can have here.
  */
  'क्त्वा': 'कर्तरि', 'ल्यप्': 'कर्तरि', 'तुमुन्': 'कर्तरि', 'णमुल्': 'कर्तरि',
  // 3.3.18 भावे and the section it governs — the action itself, named
  घञ्: 'भावे', ल्युट्: 'भावे', क्तिन्: 'भावे', अच्: 'भावे',
  /*
    3.1.96 तव्यत्तव्यानीयरः, कृत्याः — the gerundives. "That which is TO BE done"
    names the object, so a कृत्य is passive by nature: कर्तव्यम् कार्यम् deyam are
    all कर्मणि. Unlike क्त (कर्मणि only when the root is transitive, 3.4.72,
    which is why it is left off), these five are unconditional and derive safely.
  */
  तव्य: 'कर्मणि', अनीयर्: 'कर्मणि', ण्यत्: 'कर्मणि', यत्: 'कर्मणि', क्यप्: 'कर्मणि',
  // The class itself is passive, so a word tagged only with the generic कृत्य
  // (not yet its specific affix) still derives कर्मणि.
  कृत्य: 'कर्मणि'
};

/**
 * The voice of a क्त participle, from its root's transitivity.
 *
 * क्त is left out of KRT_PRAYOGA because its voice is not the affix's: 3.4.70
 * तयोरेव कृत्यक्तखलर्थाः makes it भावे/कर्मणि, and 3.4.72 गत्यर्थाकर्मकश्लिष-
 * शीङ्स्थासवसजनरुहजीर्यतिभ्यश्च lets it be कर्तरि for motion verbs, for
 * intransitives, and for the roots that sūtra names. So कृतः "done" is कर्मणि
 * and गतः "gone" कर्तरि, and the difference is a fact about the ROOT — which is
 * what this table records, for the roots the corpus uses. A root missing here
 * derives nothing; a guess would be worse than the gap.
 */
export const KTA_VOICE: Record<string, 'कर्तरि' | 'कर्मणि'> = {
  // गत्यर्थ — motion (3.4.72)
  गम्: 'कर्तरि', या: 'कर्तरि', इ: 'कर्तरि', पत्: 'कर्तरि', सृ: 'कर्तरि',
  // अकर्मक — intransitive states and processes (3.4.72)
  क्रुध्: 'कर्तरि', कुप्: 'कर्तरि', शम्: 'कर्तरि', तुष्: 'कर्तरि', तृप्: 'कर्तरि',
  तृष्: 'कर्तरि', स्वप्: 'कर्तरि', मस्ज्: 'कर्तरि', लज्ज्: 'कर्तरि', सद्: 'कर्तरि',
  मूर्च्छ्: 'कर्तरि', भी: 'कर्तरि', नश्: 'कर्तरि', वृध्: 'कर्तरि', श्रम्: 'कर्तरि',
  रम्: 'कर्तरि', लग्: 'कर्तरि', नम्: 'कर्तरि', नृत्: 'कर्तरि', रुद्: 'कर्तरि',
  हृष्: 'कर्तरि', शुष्: 'कर्तरि', मुह्: 'कर्तरि', भू: 'कर्तरि',
  // named in 3.4.72 itself
  स्था: 'कर्तरि', रुह्: 'कर्तरि', जन्: 'कर्तरि', वस्: 'कर्तरि', आस्: 'कर्तरि',
  शी: 'कर्तरि', श्लिष्: 'कर्तरि', जॄ: 'कर्तरि',
  // सकर्मक — the क्त names the object (3.4.70)
  कृ: 'कर्मणि', वच्: 'कर्मणि', श्रु: 'कर्मणि', पा: 'कर्मणि', हन्: 'कर्मणि',
  बन्ध्: 'कर्मणि', धृ: 'कर्मणि', त्यज्: 'कर्मणि', स्मृ: 'कर्मणि', दृश्: 'कर्मणि',
  खाद्: 'कर्मणि', लिप्: 'कर्मणि', रक्ष्: 'कर्मणि', जि: 'कर्मणि', भज्: 'कर्मणि',
  ज्ञा: 'कर्मणि', दा: 'कर्मणि', नी: 'कर्मणि', हृ: 'कर्मणि', लभ्: 'कर्मणि',
  पठ्: 'कर्मणि', पूज्: 'कर्मणि', युज्: 'कर्मणि', सृज्: 'कर्मणि', क्षिप्: 'कर्मणि',
  ग्रह्: 'कर्मणि', प्रच्छ्: 'कर्मणि', दह्: 'कर्मणि', पच्: 'कर्मणि', भक्ष्: 'कर्मणि',
  दुष्: 'कर्मणि', तॄ: 'कर्मणि', विद्: 'कर्मणि', चिन्त्: 'कर्मणि'
};

/**
 * लिङ्ग of an action noun, from its कृत् affix.
 *
 * A participle takes the gender of what it describes, so most कृत् carry none
 * of their own. The भाव nouns are the exception: the affix fixes the gender.
 * 3.3.94 स्त्रियां क्तिन् teaches क्तिन् *in the feminine*; 3.3.115 ल्युट् च sits
 * under 3.3.114 नपुंसके भावे क्तः, so ल्युट् nouns are neuter; and the
 * लिङ्गानुशासन's घञबन्तः puts घञ् nouns in the masculine. गमनम्, कृतिः, पाकः —
 * the gender was never in doubt, only unrecorded. अच् is left out: it also
 * makes agent adjectives (पचः "cooking"), which agree with their noun.
 */
export const KRT_LINGA: Record<string, string> = {
  ल्युट्: 'नपुंसकलिङ्ग', क्तिन्: 'स्त्रीलिङ्ग', घञ्: 'पुंलिङ्ग'
};

/**
 * लिङ्ग of an abstract noun, from its तद्धित affix.
 *
 * 5.1.119 तस्य भावस्त्वतलौ teaches त्व and तल् together, and the
 * लिङ्गानुशासन files them apart: त्वान्तं नपुंसकम्, तलन्तं स्त्रियाम् —
 * शूरत्वम्, शूरता. ष्यञ् (5.1.123, सौन्दर्यम्) is neuter and इमनिच् (5.1.122,
 * महिमा) masculine. Like KRT_LINGA, only affixes whose output is a NOUN of
 * fixed gender; मतुप् and the rest make adjectives and agree.
 */
export const TADDHITA_LINGA: Record<string, string> = {
  त्व: 'नपुंसकलिङ्ग', तल्: 'स्त्रीलिङ्ग', ष्यञ्: 'नपुंसकलिङ्ग', इमनिच्: 'पुंलिङ्ग'
};

/**
 * तद्धित अर्थ, from the तद्धित affix.
 *
 * Each affix in 4.1–5.4 is taught under a heading that IS its sense: इञ् under
 * 4.1.95 अत इञ् in the अपत्य section, मतुप् under 5.2.94 तदस्यास्त्यस्मिन्निति
 * मतुप्, त्व and तल् under 5.1.119 तस्य भावस्त्वतलौ. The affix names the sense.
 *
 * अण् is missing on purpose: it is the general affix and is taught in the
 * अपत्य, तस्येदम् and विकार sections alike, so the affix alone does not settle
 * which. ठक्, छ and यत् are out for the same reason.
 */
export const TADDHITA_ARTHA: Record<string, string> = {
  // 4.1.92 ff. — descent
  इञ्: 'अपत्य', ढक्: 'अपत्य', यञ्: 'अपत्य',
  // 5.2.94 — possession
  मतुप्: 'मतुबर्थ', विनि: 'मतुबर्थ', इन्: 'मतुबर्थ', इनि: 'मतुबर्थ', वत्: 'मतुबर्थ',
  // 5.1.119 ff. — the abstract quality
  त्व: 'भाव', तल्: 'भाव', ष्यञ्: 'भाव', इमनिच्: 'भाव',
  // 5.3.55 ff. — degree
  तरप्: 'अतिशायन', तमप्: 'अतिशायन', इष्ठन्: 'अतिशायन', ईयसुन्: 'अतिशायन',
  // 5.2.41 — how many
  डति: 'संख्या',
  // 5.3–5.4 — affixes that make an indeclinable of manner, place or number
  तसिल्: 'अव्ययीकरण', तसि: 'अव्ययीकरण', वति: 'अव्ययीकरण', त्रल्: 'अव्ययीकरण',
  धा: 'अव्ययीकरण', कृत्वसुच्: 'अव्ययीकरण', दा: 'अव्ययीकरण', था: 'अव्ययीकरण'
};

/**
 * अव्यय-भेद, from the indeclinable itself.
 *
 * This is the one table that is a list rather than a rule, because अव्यय is
 * where Sanskrit keeps everything that does not inflect and the classes are
 * distinguished by what a word DOES. Three of them are decidable from the word
 * alone and are written out here:
 *
 *   उपसर्ग       1.4.59's closed list of twenty-two, and only when the word
 *                stands as one — प्र, वि, आ. (A उपसर्ग bound to a verb is
 *                already carried as the verb's own उपसर्ग tag.)
 *   निपात        1.4.56 प्राग्रीश्वरान्निपाताः — the particles: च, वा, हि, तु,
 *                एव, अपि, न, इति. They connect or colour; they never modify.
 *   क्रियाविशेषण  adverbs of time, place and manner, including everything the
 *                तद्धित adverbial affixes make (ततस्, सर्वत्र, शनैस्).
 *
 * कर्मप्रवचनीय is absent, and that absence is the point: 1.4.83 defines it by
 * USE, not by form. अनु and अपि are निपात in one sentence and कर्मप्रवचनीय in
 * the next, so only the sentence can say, and only an author can read it.
 */
export const AVYAYA_BHEDA: Record<string, string> = {
  // 1.4.59 उपसर्गाः क्रियायोगे — standing alone in the corpus
  प्र: 'उपसर्ग', परा: 'उपसर्ग', अप: 'उपसर्ग', सम्: 'उपसर्ग', अनु: 'उपसर्ग',
  अव: 'उपसर्ग', निस्: 'उपसर्ग', निर्: 'उपसर्ग', दुस्: 'उपसर्ग', दुर्: 'उपसर्ग',
  वि: 'उपसर्ग', आ: 'उपसर्ग', नि: 'उपसर्ग', अधि: 'उपसर्ग',
  अति: 'उपसर्ग', सु: 'उपसर्ग', उद्: 'उपसर्ग', अभि: 'उपसर्ग', प्रति: 'उपसर्ग',
  परि: 'उपसर्ग', उप: 'उपसर्ग',
  /*
    अपि is in 1.4.59's list of twenty-two, but that designation holds only
    क्रियायोगे — bound to a verb, where it is already carried as the verb's own
    उपसर्ग tag. The word this table classifies is the one STANDING ALONE in a
    sentence, and standalone अपि ("also, even") is a particle. Filing it उपसर्ग
    put "prefix" on twenty-one occurrences of plain "also".
  */
  अपि: 'निपात',

  // 1.4.56 निपाताः — particles
  च: 'निपात', वा: 'निपात', तु: 'निपात', हि: 'निपात', एव: 'निपात',
  न: 'निपात', मा: 'निपात', इति: 'निपात', इव: 'निपात', उत: 'निपात',
  उ: 'निपात', ह: 'निपात', वै: 'निपात', स्म: 'निपात', खलु: 'निपात',
  नु: 'निपात', किल: 'निपात', अङ्ग: 'निपात', अथ: 'निपात', भोस्: 'निपात', तावत्: 'निपात', अथवा: 'निपात', साधु: 'निपात', अहो: 'निपात',
  यदि: 'निपात', चेत्: 'निपात', किन्तु: 'निपात', परन्तु: 'निपात',
  हे: 'निपात', धिक्: 'निपात', नूनम्: 'निपात', बत: 'निपात',
  // सह governs the तृतीया (2.3.19) and नमस् the चतुर्थी (2.3.16) — उपपद particles
  सह: 'निपात', नमस्: 'निपात',

  // adverbs — time
  अद्य: 'क्रियाविशेषण', श्वस्: 'क्रियाविशेषण', ह्यस्: 'क्रियाविशेषण',
  अधुना: 'क्रियाविशेषण', इदानीम्: 'क्रियाविशेषण', सदा: 'क्रियाविशेषण',
  सर्वदा: 'क्रियाविशेषण', तदा: 'क्रियाविशेषण', यदा: 'क्रियाविशेषण',
  कदा: 'क्रियाविशेषण', एकदा: 'क्रियाविशेषण', पुरा: 'क्रियाविशेषण',
  पश्चात्: 'क्रियाविशेषण', सायम्: 'क्रियाविशेषण', प्रातर्: 'क्रियाविशेषण',
  नित्यम्: 'क्रियाविशेषण', प्रतिदिनम्: 'क्रियाविशेषण', पूर्वम्: 'क्रियाविशेषण',
  पुनर्: 'क्रियाविशेषण', तर्हि: 'क्रियाविशेषण', अहर्निशम्: 'क्रियाविशेषण',

  // adverbs — place
  अत्र: 'क्रियाविशेषण', तत्र: 'क्रियाविशेषण', यत्र: 'क्रियाविशेषण',
  कुत्र: 'क्रियाविशेषण', कथम्: 'क्रियाविशेषण', इह: 'क्रियाविशेषण', सर्वत्र: 'क्रियाविशेषण',
  अन्यत्र: 'क्रियाविशेषण', उपरि: 'क्रियाविशेषण', अधस्: 'क्रियाविशेषण',
  बहिस्: 'क्रियाविशेषण', अन्तर्: 'क्रियाविशेषण', दूरम्: 'क्रियाविशेषण',
  समीपम्: 'क्रियाविशेषण', पुरतस्: 'क्रियाविशेषण', इतस्ततस्: 'क्रियाविशेषण',

  // adverbs — manner, cause and degree
  एवम्: 'क्रियाविशेषण', तथा: 'क्रियाविशेषण', यथा: 'क्रियाविशेषण',
  अन्यथा: 'क्रियाविशेषण', इत्था: 'क्रियाविशेषण', ततस्: 'क्रियाविशेषण',
  यतस्: 'क्रियाविशेषण', अतस्: 'क्रियाविशेषण', कुतस्: 'क्रियाविशेषण',
  विश्वतस्: 'क्रियाविशेषण', शनैस्: 'क्रियाविशेषण', उच्चैस्: 'क्रियाविशेषण',
  नीचैस्: 'क्रियाविशेषण', अतीव: 'क्रियाविशेषण', भृशम्: 'क्रियाविशेषण',
  वृथा: 'क्रियाविशेषण', तूष्णीम्: 'क्रियाविशेषण', स्वयम्: 'क्रियाविशेषण',
  बहुधा: 'क्रियाविशेषण', प्रत्यक्षम्: 'क्रियाविशेषण', मिथस्: 'क्रियाविशेषण',
  शीघ्रम्: 'क्रियाविशेषण', अवश्यम्: 'क्रियाविशेषण', चिरम्: 'क्रियाविशेषण', परस्परम्: 'क्रियाविशेषण',
  कुतः: 'क्रियाविशेषण', ततः: 'क्रियाविशेषण', मध्ये: 'क्रियाविशेषण', तथापि: 'निपात', अतः: 'निपात', नाम: 'निपात', अन्ते: 'क्रियाविशेषण', ऊर्ध्वम्: 'क्रियाविशेषण', यतः: 'निपात', स्वागतम्: 'निपात', परम्: 'क्रियाविशेषण', यावत्: 'निपात', सत्यम्: 'निपात', सहसा: 'क्रियाविशेषण', आम्: 'निपात', पृष्ठतस्: 'क्रियाविशेषण', आः: 'निपात', प्रथमम्: 'क्रियाविशेषण', नित्य: 'क्रियाविशेषण', दूरात्: 'क्रियाविशेषण', दूरे: 'क्रियाविशेषण', कश्चन: 'निपात'
};
