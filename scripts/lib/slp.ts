/**
 * slp.ts — Devanagari in the SLP1 that vidyut and the snapshots use.
 *
 * shlesha writes : between letters that would read as another (निर्ऋति is
 * nir:fti); vidyut's SLP1 has no such sign, and a headword looked up with one
 * is not found. This belongs in analyze-text.ts, but every snapshot is stamped
 * with that file's hash: when they are next remade, `slp` there can have the
 * same replace and this file can go.
 */
import { tr } from '../analyze-text';

export const slp = (deva: string) => tr(deva, 'devanagari', 'slp1').replace(/:/g, '');
