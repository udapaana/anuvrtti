# User approved (30 Dec ~14:10): four jobs before Vetāla
1 vocabulary into the path: new short readings (ids from ex1417) telling events of the epics, 1-in-5 new words at most, 2-4 target words each, few to a stage; a verse only if it stands alone. Targets: voc/all.txt (word, Rām, Mbh, Bhāg counts, guess, gloss); voc/intales.json = words a closing passage shows. Prefer words shown nowhere.
2 passages (tale) for stage 23 The leap: ramayana 4.56.9-19 or 4.57.2-11; 24 aśoka grove: 5.31.10-21; 32 Two families: mahabharata-01-adi part 1.139 adi-1-139-9..16 (check >=80% met; voc/win.ts)
3 participles of the texts into usage page (scripts/build-usage-texts.ts leaves them out)
4 taddhita annotation (coverage 73.5%; अर्थ 82.8, कारक 83.9)
Told user: readings+passages; 148 of top 300 missing do occur in passages.
Work in $S/so (merge dev first). Second reader for every line. docs/READER-PATH.md table and counts to update.
Working candidates of verses: voc/out.txt
DECISION (told the user): vocabulary goes into NEW STAGES for events the path skips, each ~8 readings, closing on a passage of the text (>=80% met):
 after 28 "Laṅkā burns" (Rām 5.39-5.56); after 30 "The bridge" (6.15, crossing, armies), "Kumbhakarṇa" (6.48-55), "The death of Rāvaṇa" (6.59-73 Indrajit; 6.90-99) ; Mahābhārata: pick 2-4 (Śāntanu & Gaṅgā; Nala; Sāvitrī; tīrthas...; check which stages exist); Bhāgavata before/after Prahlāda: Kṛṣṇa's birth, the cowherds, Kāliya, Govardhana, the flute (10.x).
 Tales: 23 -> ramayana 4.56.9-18; 24 -> 5.31.10-21 (stage 25 overlaps? ex821-825 are those verses; check, else 5.32.8-21); 32 -> adi-1-139-9..17.
Files: $S/path2/M.src (Laṅkā burns) etc.
mkread2 codes: roles k o goal i ab g l r(=dative recipient) cause(=हेतु, Ab/I) with(सह) abs L(सति) dur A, dat D, cmp Ab, among, adj|word (add < if noun is before), adj1 pred of doer, adjO pred of object. Run from $S/so: python3 $S/path2/mkread2.py M.src  (name relative to path2/). M.txt -> expand.py -> M.src (bare words filled from path2/base.txt and earlier .src).
Stage M (ex1417-1424) "Laṅkā burns" WRITTEN in path2/M.txt.
M: tale 5.51.1-13; order 1417-1422,1425,1423,1424
Stage N (ex1426-1433, order 1426 1427 1428 1433 1429 1430 1431 1432) "The bridge" WRITTEN; tale 6.15.4-13 or 8-14 (>=80%). Checked with: cd $S; bash voc/mk.sh N; bun voc/pass.ts "<stage before>" ramayana '<chapter regex>' M.src N.src ; SHOW="6.15 from to" shows words lacking.
Next O Kumbhakarṇa (6.48-55), P Indrajit & Rāvaṇa's death (6.59-99); then Bhāgavata Kṛṣṇa's childhood; Mbh. Then second reader, path.yaml, docs, patterns, check-path.
WRITTEN & linted: M (after 28 "The jewel"; tale ramayana 5.51.1-13), N (after 30; tale 6.15.4-14), O Kumbhakarṇa ex1434-1439 (tale 6.56.9-18), P ex1440-1446 Rāvaṇa's death (tale 6.99.33-43). Next free id ex1447.
STILL: path.yaml entries for M N O P; tales for 23 (4.56.9-18), 24, 32; Kṛṣṇa's childhood stages (Bhāg 10); Mbh stage(s); second reader for all (check facts vs the poem, Sanskrit, voice); READER-PATH.md; patterns.yaml; check-path; merge to dev; deploy.
mk.sh: keep C: before |target ; a verb's ātmanepada is Ā not A; निर् = pre:निस्.
15:10 stages M-P + Q readings on path.yaml in so; second reader agent running over ex1417-1448. mk.sh slow (completeness per id); build error shows in build-readings output "^error".
NEXT: Kṛṣṇa's childhood after stage "The boons" (story order): stages R birth (10.1-10.4), S cattle-camp (10.8-10.9), T Kāliya & the hill (10.16, 10.24-25), U flute? ; ids from ex1449. Work: Bhāgavata, tales from text `bhagavata`.
