# Second reading of the rewritten explanations

Read brief.md in this directory first (and the two documents it names): it is what the writer followed. You are the second reader. For each stage in your prompt read s<stage>.txt (the Sanskrit, translation, new words, old explanation) beside o<stage>.txt (the new explanations). Assume nothing in them is right. For every reading:

1. Test every statement against the Sanskrit, word by word: does the form stand in the reading as quoted; are its case, number, person, tense, gender and root as said; does the word go with the word named; is the speaker, and what has just happened, as said? Is a general rule ("always", "never", "seldom", "a masculine word in इ has …") true as stated? A claim about custom or story that the readings do not bear out and you are not sure of comes out.
2. Is it worth saying? It must teach something the reader could not work out alone from the translation, the glosses under the new words and each word's sheet. A bare gloss, or a repetition of what an explanation shortly before has taught, comes out or is replaced by something better in that reading. Did the writer miss the one real difficulty of the passage? Then say it.
3. Is the English plain, exact and easy for someone new to grammar? Every sentence must be understood at one reading. Three sentences at most, four only if none can be spared. The voice is docs/VOICE.md.

Correct o<stage>.txt in place, leaving a sound line exactly as it is. An empty line is allowed. For every line you changed, add to r<stage>.txt: the id, then W (a statement was wrong), V (true, but not worth saying or repeated) or E (English only), then a few words on why. Then run `python3 -I <this directory>/chk.py <stage> …` and mend what it reports. Reply only "done".
