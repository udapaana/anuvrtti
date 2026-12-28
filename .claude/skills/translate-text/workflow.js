export const meta = {
  name: 'translate-text',
  description: 'Draft, then verify, a translation of a whole text, a batch of parts at a time',
  phases: [
    { title: 'Draft', detail: 'one agent per batch writes out/<part>.yaml from the verses and the commentary slice' },
    { title: 'Verify', detail: 'a second agent checks the batch against the Sanskrit and the commentary, and corrects it in place' },
  ],
}

// args: { id: 'bhagavata', batches: [['10.1','10.2'], ['10.3'], …] }
// The batches come from `bun scripts/translate/batches.ts <id>`; the brief is
// work/translate/<id>/brief.md, written from .claude/skills/translate-text/brief.md.
const { id, batches } = args
const W = `work/translate/${id}`

const REPORT = {
  type: 'object',
  properties: {
    faults: {
      type: 'array',
      description: 'The gravest faults found in the draft and corrected, at most ten',
      items: { type: 'object', properties: { id: { type: 'string' }, what: { type: 'string' } }, required: ['id', 'what'] },
    },
    sanskrit: {
      type: 'array',
      description: 'Places where OUR Sanskrit (the verses file) looks wrong: a misprint, a dropped or doubled word, a verse that differs from the commentary\'s. Not corrected; reported.',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          printed: { type: 'string', description: 'The word exactly as the verses file prints it, from space to space, joined neighbours and all; for a compound printed as two words, both, with the space' },
          to: { type: 'string', description: 'The same word corrected, still one word from space to space. Leave empty when you are not certain, or when ours may be a true variant' },
          what: { type: 'string', description: 'Why: the grammar or metre that needs it, or whose commentary has it' },
        },
        required: ['id', 'printed', 'to', 'what'],
      },
    },
    doubts: {
      type: 'array',
      description: 'Ids still uncertain after checking, and why',
      items: { type: 'object', properties: { id: { type: 'string' }, what: { type: 'string' } }, required: ['id', 'what'] },
    },
  },
  required: ['faults', 'sanskrit', 'doubts'],
}

const files = (parts) =>
  parts.map((p) => `  part ${p}: Sanskrit ${W}/verses/${p}.txt, commentary ${W}/slices/${p}.txt → ${W}/out/${p}.yaml`).join('\n')

const draft = (parts) => `Read ${W}/brief.md and follow it exactly. Translate these parts:
${files(parts)}
Write each out file, run the check the brief gives, and end with the ids you are unsure of, one per line with the reason.`

const verify = (parts, drafterSaid) => `Read ${W}/brief.md. Another translator has drafted these parts:
${files(parts)}
Check every entry against the Sanskrit and the commentary slice, verse by verse:
- the sense: is it what the Sanskrit says, and where the Sanskrit is ambiguous, what the commentary says it means?
- brackets: every word the Sanskrit lacks is in [brackets], and nothing the Sanskrit has is bracketed;
- each note marked with the commentary's siglum: is it actually in the slice? Remove or correct any that is not;
- the grammar in the notes: is it right?
- register and voice, as the brief's Voice section describes; and the format.
Correct the out files in place. Run the brief's check afterwards.
Also note, without correcting it, any place where OUR Sanskrit itself looks wrong.
The drafter reported these doubts:
${drafterSaid || '(none)'}`

const results = await pipeline(
  batches,
  (parts) => agent(draft(parts), { label: `draft ${parts.join(' ')}`, phase: 'Draft', model: 'opus' }),
  (drafterSaid, parts) =>
    agent(verify(parts, drafterSaid), { label: `verify ${parts.join(' ')}`, phase: 'Verify', model: 'opus', schema: REPORT })
      .then((r) => ({ parts, ...r }), (e) => ({ parts, error: String(e && e.message || e) })),
)
return results.map((r, i) => r ?? { parts: batches[i], error: 'skipped or failed' })
