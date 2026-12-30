# Rewriting the explanations of the reading path

You are given stages of a graded Sanskrit reader. Read first docs/VOICE.md and docs/ENGLISH.md in /home/user/anuvrtti: they rule every line you write. Then the files named in your prompt: s<stage>.txt in this directory. Each reading has its Sanskrit, its translation (EN), the words new to the reader here (NEW: form|lemma|gloss, which the page already shows under the word) and its present explanation (OLD).

Most OLD explanations are word lists. Rewrite every one so that it teaches the one thing in this reading that the reader can carry to the next. The explanation stands AFTER the verse: the reader has tried the verse, sees the meanings of new words under them, and can open any word for its case, its tense, its root and how it is formed, and can uncover the translation.

Write one or two sentences, three at most, on what a reader could not work out alone from those. Look for, in this order:
1. a construction: why the sentence means what it does (who is in which case and why, what a participle hangs on, येन … तेन, a passive command, what इति closes, an absolute, a word left out);
2. a form or a word easily misread (a dual that looks singular, a मे that is "to me" and not "my", a gloss that would mislead, two words that look alike);
3. what has just happened, who is speaking or who someone is, when the passage cannot be followed without it: keep what OLD says of this, if it is needed;
4. why the poet's word or its place matters, when that can be seen in the verse;
5. a family a new word opens (दुस् "hard to": दुर्दर्शः): at most one such sentence, and only when the pattern is alive and will be seen again.

Do not write "X is 'y', from Z with W" for its own sake. Do not repeat what the explanation just before has taught: vary what you teach, and let a stage's explanations build on one another. If a reading has nothing of the kind to say, leave its text empty: better nothing than filler. Expect that to be one in ten or fewer.

Be right. The commonest fault so far has been a rule stated too widely ("always", "a poet seldom", "such roots have"): say what is so in this verse, or a rule you are sure has no exception. Quote only forms that stand in this reading. Check each statement against the sentence itself, word by word; say nothing of the story, the grammar or a custom that you are not sure of. No sūtra numbers. Every Sanskrit word in Devanagari, never romanized, names included (भीष्मः), untagged. Case and tense names as OLD uses them (तृतीया, लोट्, विधिलिङ्). No "met" for words, no word that "wants" or "tells", no figures of speech, no praise.

## Models (stage 51)

OLD ex1115: This is the thirteenth day of the war. द्रोणः taught both … सेनापतिः is "the lord of an army". अपनीयताम् is "let him be led away", from नी with अप, the लोट् of the passive.
NEW TEXT: This is the thirteenth day of the war. The boon was to take युधिष्ठिरः alive, if अर्जुनः were not near; so अर्जुनः must be led away. अपनीयताम् is a command in the passive: अर्जुनः, who is to be led, is in the प्रथमा, and no one is named who is to do it.

OLD ex1117: अभिमन्युः is the son of … भिन्धि is "break", the लोट् of भिद्. अनीकम् is "an army" or its front. गर्हेत is "may blame", from गर्ह्.
NEW TEXT: अभिमन्युः, the son of अर्जुनः, is still a boy. In the list त्वम् वा अर्जुनः वा … each name has its own वा, and the verb agrees with the last of them: शक्नोति, though त्वम् is among them. यथा … न with the विधिलिङ् is "so that he may not".

OLD ex1118: … येन … तेन is "by which … by that".
NEW TEXT: The way is named with येन and taken up with तेन: "by which way you will go, by that we shall follow". मे stands beside पित्रा but does not go with it as "my": उपदिष्टः मे is "taught to me".

## Output

Write for each stage o<stage>.txt in this directory (two digits, as the s file): for every reading, in order,

## ex1115
the new explanation, on one line (or an empty line)

Write each stage's file as soon as it is done. Then run `python3 -I <this directory>/chk.py <stage> …` and mend what it reports. Reply only "done".
