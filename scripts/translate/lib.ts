/**
 * Shared by the scripts in scripts/translate/: where a translation's working
 * files live, and a text's parts with their Sanskrit flattened to one line.
 *
 * The working directory is work/translate/<id>/ (git-ignored). It holds what
 * the drafters read and write — verses/, slices/, out/ — and wip.sh snapshots
 * it to a side branch; it is never committed to the working branch.
 */
import * as path from 'path';
import { readText as readSource, partsOf } from '../lib/texts';

export const ROOT = process.cwd();
export const workDir = (id: string) => path.join(ROOT, 'work/translate', id);

export type Section = { id: string; kind: string; sanskrit: string };
export type Part = { id: string; title: string; sections: Section[] };

/** The text's parts as the build divides it, each section's Sanskrit on one line. */
export function readParts(id: string): Part[] {
  const flat = (s: any): string =>
    s.lines ? s.lines.map((l: any) => String(l).trim()).join(' / ') : String(s.text ?? '').replace(/\s+/g, ' ').trim();
  return partsOf(readSource(id)).map((p: any) => ({
    id: String(p.id),
    title: String(p.title ?? p.id),
    sections: p.sections.map((s: any) => ({ id: String(s.id), kind: String(s.kind ?? 'verse'), sanskrit: flat(s) })),
  }));
}

export function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
}
