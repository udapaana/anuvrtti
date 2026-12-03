/**
 * samples.ts — the two fixed samples the auto-annotation evaluations ran on
 * (docs/AUTO-ANNOTATION-EVAL.md), cut from Ambuda's TEI (data/sources/*.xml,
 * pinned in data/texts.json). They were first cut from GRETIL's plain text;
 * the passages are the same, read from Ambuda's encoding of them. IAST.
 */
import { readTei, plainOf } from './tei';

/** Pañcatantra 1.1, the monkey and the wedge, with frame verse 1.21. */
export function pancKilotpatin(): string[] {
  const blocks = readTei('sa_viSNuzarman-paJcatantra');
  const verse = blocks.find((b) => b.kind === 'verse' && b.lines[0]?.startsWith('avyāpareṣu vyāpāraṃ'));
  if (!verse) throw new Error('Pañcatantra 1.21 not found in the TEI');
  const t = plainOf('sa_viSNuzarman-paJcatantra');
  const a = t.indexOf('kasmiṃścin nagarābhyāśe');
  const b = t.indexOf('avyāpāreṣu iti |', a);
  if (a < 0 || b < 0) throw new Error('the kīlotpāṭin tale not found in the TEI');
  const tale = t.slice(a, b + 'avyāpāreṣu iti'.length);
  return [verse.lines.join(' '), tale].join(' | ').split(/\|+/).map((s) => s.trim()).filter(Boolean);
}

/** The Vetālapañcaviṃśatikā's first tale: the Kathāsaritsāgara verses the
 *  edition marks as Vet_1, one sentence a verse. */
export function vetala1(): string[] {
  return readTei('sa_somadeva-kathAsaritsAgaravetAlapaJcaviMzatikA')
    .filter((b) => b.corresp === 'Vet_1')
    .map((b) => b.lines.join(' ').trim());
}
