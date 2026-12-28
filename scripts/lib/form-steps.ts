/**
 * form-steps.ts — the steps by which vidyut makes a word the corpus uses: a
 * noun or pronoun, a finite verb, or a word in a कृत् affix.
 *
 * Given the form, its lemma and its tags, it asks vidyut for the one cell the
 * tags name and returns a derivation whose result IS that form, or null. No
 * cell is guessed: a word whose tags do not name one has no steps.
 */
import * as fs from 'fs';
import * as path from 'path';
import { toDeva, toSlp } from './derive-tin';

const WASM = path.join(process.cwd(), 'static/wasm/vidyut-prakriya/');
const LAK: Record<string, string> = {
  'लट्': 'Lat', 'लङ्': 'Lan', 'लिट्': 'Lit', 'लुट्': 'Lut', 'लृट्': 'Lrt', 'लोट्': 'Lot',
  'विधिलिङ्': 'VidhiLin', 'आशीर्लिङ्': 'AshirLin', 'लुङ्': 'Lun', 'लृङ्': 'Lrn'
};
const GANA: Record<string, string> = {
  'भ्वादि': 'Bhvadi', 'अदादि': 'Adadi', 'जुहोत्यादि': 'Juhotyadi', 'दिवादि': 'Divadi', 'स्वादि': 'Svadi',
  'तुदादि': 'Tudadi', 'रुधादि': 'Rudhadi', 'तनादि': 'Tanadi', 'क्र्यादि': 'Kryadi', 'चुरादि': 'Curadi'
};
const VIB: Record<string, string> = {
  'प्रथमा': 'Prathama', 'द्वितीया': 'Dvitiya', 'तृतीया': 'Trtiya', 'चतुर्थी': 'Caturthi',
  'पञ्चमी': 'Panchami', 'षष्ठी': 'Sasthi', 'सप्तमी': 'Saptami', 'सम्बोधन': 'Sambodhana'
};
const VAC: Record<string, string> = { 'एकवचन': 'Eka', 'द्विवचन': 'Dvi', 'बहुवचन': 'Bahu' };
const LIN: Record<string, string> = { 'पुंलिङ्ग': 'Pum', 'स्त्रीलिङ्ग': 'Stri', 'नपुंसकलिङ्ग': 'Napumsaka' };
const PUR: Record<string, string> = { 'प्रथमपुरुष': 'Prathama', 'मध्यमपुरुष': 'Madhyama', 'उत्तमपुरुष': 'Uttama' };
/** कृत् as tagged → vidyut's name(s) for it. यत् is tried with ण्यत्, which the tags do not always part. */
const KRT: Record<string, string[]> = {
  'क्त': ['kta'], 'क्तवतु': ['ktavatu'], 'क्त्वा': ['ktvA'], 'ल्यप्': ['ktvA'], 'तुमुन्': ['tumun'], 'शतृ': ['Satf'],
  'शानच्': ['SAnac', 'Satf'], 'तव्य': ['tavya', 'tavyat'], 'अनीयर्': ['anIyar'], 'यत्': ['yat', 'Ryat', 'kyap'], 'ण्यत्': ['Ryat'], 'क्यप्': ['kyap'],
  'तृच्': ['tfc'], 'ण्वुल्': ['Rvul'], 'ल्युट्': ['lyuw'], 'घञ्': ['GaY'], 'क्तिन्': ['ktin']
};
/** Every preverb: its name in vidyut, and what a form that has it can begin with or hold. */
const PREVERB: [string, string, RegExp][] = [
  ['आङ्', 'AN', /A|[eo]/], ['प्र', 'pra', /pr/], ['वि', 'vi', /v[iIy]/], ['नि', 'ni', /[nR][iIy]/], ['अनु', 'anu', /an[uUv]/], ['उप', 'upa', /up/],
  ['अधि', 'aDi', /aD/], ['निस्', 'nis', /[nR]i|[nR]I/], ['उद्', 'ud', /u[dtcjnl]/], ['परि', 'pari', /par/], ['प्रति', 'prati', /prat/], ['अप', 'apa', /ap/],
  ['अभि', 'aBi', /aB/], ['अव', 'ava', /av/], ['सम्', 'sam', /sa/], ['अति', 'ati', /at/], ['परा', 'parA', /par/], ['दुस्', 'dus', /du/], ['अपि', 'api', /ap/]
];

/** a root as the corpus writes it → as the धातुपाठ does, where the two differ */
const ROOT: Record<string, string> = {
  'प्रछ्': 'प्रच्छ्', 'मज्ज्': 'मस्ज्', 'लज्ज्': 'लस्ज्', 'सज्ज्': 'सस्ज्', 'मन्त्र्': 'मत्र्', 'काङ्क्ष्': 'काक्ष्', 'हिंस्': 'हिस्'
};

export type Step = { code: string; state: string };
export type Steps = { form: string; steps: Step[] };

const bare = (s: string) => s.replace(/[॒॑᳚꣡]/g, '').replace(/[ङञणनम]्(?=[क-ह])/g, 'ं').replace(/म्$/, 'ं').replace(/ऽ/g, '');
/** one reading of a state: its non-empty parts, without the accents and markers of the उपदेश */
const show = (result: any[]) => result.map((t) => toDeva(String(t.text).replace(/[\\^~x`]/g, ''))).filter(Boolean).join(' + ');

export async function loadStepper() {
  const quiet = console.error;
  console.error = () => {};
  const raw = await import(WASM + 'vidyut_prakriya.js');
  await raw.default({ module_or_path: fs.readFileSync(WASM + 'vidyut_prakriya_bg.wasm') });
  const v = raw.Vidyut.init();
  console.error = quiet;
  const map: Record<string, string[][]> = JSON.parse(fs.readFileSync('static/data/dhatu-map.json', 'utf8'));

  const ask = (f: () => any[]): any[] => { try { return f(); } catch { return []; } };
  const pick = (res: any[], form: string): Steps | null => {
    const hit = res.find((p) => bare(toDeva(p.text)) === bare(form));
    return hit ? { form, steps: hit.history.map((s: any) => ({ code: (s.rule.source === 'ashtadhyayi' ? '' : s.rule.source + ' ') + s.rule.code, state: show(s.result) })) } : null;
  };

  /** the roots a lemma can be, with the preverbs the tags name and one or two more the form can hold */
  function* dhatus(lemma: string, form: string, terms: string[]) {
    const all = map[ROOT[lemma] ?? lemma] ?? map[lemma.replace(/्$/, '')] ?? [];
    const gana = terms.map((t) => GANA[t]).filter(Boolean);
    const entries = [...all].sort((a, b) => Number(gana.includes(b[1])) - Number(gana.includes(a[1])));
    const slp = toSlp(form);
    const named = PREVERB.filter(([d]) => terms.includes(d)).map((p) => p[1]);
    const can = PREVERB.filter((p) => p[2].test(slp)).map((p) => p[1]);
    const sets: string[][] = [named];
    for (const c of can) if (!named.includes(c)) sets.push([c, ...named], [...named, c]);
    // in the चुर् class णिच् adds no sense: चिन्तयति is no causative
    const sanadi = gana.includes('Curadi') ? [[], ['Ric']] : terms.includes('णिच्') ? [['Ric'], []] : terms.includes('सन्') ? [['san']] : [[], ['Ric']];
    for (const s of sanadi) for (const prefixes of sets) for (const [aupadeshika, g, antargana] of entries)
      yield { aupadeshika, gana: g, ...(antargana ? { antargana } : {}), sanadi: s, prefixes };
  }

  return (lemma: string, form: string, terms: string[]): Steps | null => {
    const of = (t: Record<string, any>) => terms.map((x) => t[x]).find((x) => x !== undefined);
    const lak = of(LAK), krt: string[] | undefined = of(KRT), vib = of(VIB), vac = of(VAC), lin = of(LIN), pur = of(PUR);

    if (lak) {
      if (!pur || !vac) return null;
      const voices = terms.includes('कर्मणि') ? ['Karmani'] : terms.includes('भावे') ? ['Bhave'] : ['Kartari'];
      const padas = terms.includes('आत्मनेपद') ? ['Atmanepada'] : terms.includes('परस्मैपद') ? ['Parasmaipada'] : ['Parasmaipada', 'Atmanepada'];
      // after मा the लुङ् and the लङ् have no अ in front
      for (const bareAt of lak === 'Lun' || lak === 'Lan' ? [false, true] : [false])
        for (const dhatu of dhatus(lemma, form, terms)) for (const prayoga of voices) for (const pada of padas) {
          const r = pick(ask(() => v.deriveTinantas({ dhatu, lakara: lak, prayoga, purusha: pur, vacana: vac, pada, skip_at_agama: bareAt })), form);
          if (r) return r;
        }
      return null;
    }
    if (krt && (terms.includes('अव्यय') || !vib)) {
      for (const dhatu of dhatus(lemma, form, terms)) for (const k of krt) {
        const r = pick(ask(() => v.deriveKrdantas({ dhatu, krt: k })), form);
        if (r) return r;
      }
      return null;
    }
    if (!vib || !vac) return null;
    const genders = lin ? [lin] : ['Pum', 'Stri', 'Napumsaka'];
    const decline = (pratipadika: any, linga: string) => pick(ask(() => v.deriveSubantas({ pratipadika, linga, vibhakti: vib, vacana: vac })), form);
    if (krt && (map[ROOT[lemma] ?? lemma] || map[lemma.replace(/्$/, '')])) {
      for (const dhatu of dhatus(lemma, form, terms)) for (const k of krt) for (const g of genders) {
        const passive = k === 'SAnac' || (k === 'Satf' && terms.includes('शानच्'));
        const base: any = { dhatu, krt: k };
        const tries = passive ? [{ ...base, krt: 'SAnac', lakara: 'Lat', prayoga: terms.includes('कर्मणि') ? 'Karmani' : 'Kartari' }, { ...base, krt: 'SAnac', lakara: 'Lrt', prayoga: 'Kartari' }]
          : k === 'Satf' ? [{ ...base, lakara: 'Lat', prayoga: 'Kartari' }, { ...base, lakara: 'Lrt', prayoga: 'Kartari' }] : [base];
        for (const t of tries) { const r = decline({ krdanta: t }, g); if (r) return r; }
      }
      return null;
    }
    /*
      A stem in वत् or मत् is made with a तद्धित vidyut's binding does not take, but
      it declines as गतवत् does: its steps are those of गतवत् from the case ending
      on, with the stem's own beginning.
    */
    if (/[वम]त्$/.test(lemma) && lemma !== 'महत्' && genders.includes('Pum')) {
      const base = lemma.slice(0, -2);
      const like = 'गतव' + form.slice(base.length);
      const dhatu = { aupadeshika: 'ga\\mx~', gana: 'Bhvadi', sanadi: [], prefixes: [] };
      const r = form.startsWith(base) ? pick(ask(() => v.deriveSubantas({ pratipadika: { krdanta: { dhatu, krt: 'ktavatu' } }, linga: 'Pum', vibhakti: vib, vacana: vac })), like) : null;
      if (r) return { form, steps: r.steps.slice(r.steps.findIndex((x) => x.code === '4.1.2')).map((x) => ({ code: x.code, state: x.state.replace(/^ग \+ तव/, base) })) };
    }
    const s = toSlp(lemma);
    for (const g of genders) {
      const stems: any[] = g === 'Stri' && /[AI]$/.test(s) && s.length > 2 ? [{ nyap: s }, { basic: s }] : [{ basic: s }];
      if (g === 'Stri') {
        // a feminine adjective is cited by its masculine stem: सुन्दर, सुन्दरी
        if (/a$/.test(s)) stems.push({ nyap: s.slice(0, -1) + 'A' }, { nyap: s.slice(0, -1) + 'I' });
        if (/u$/.test(s)) stems.push({ nyap: s.slice(0, -1) + 'vI' });
        if (/[tdnfs]$/.test(s)) stems.push({ nyap: s.replace(/an$/, 'n').replace(/f$/, 'r') + 'I' });
      }
      for (const p of stems) { const r = decline(p, g); if (r) return r; }
    }
    return null;
  };
}
