/**
 * derive-tin.ts — how vidyut derives a finite verb the corpus uses.
 *
 * Given the root as the corpus writes it, the form and its लकार, it tries the
 * dhātupāṭha's entries for that spelling, with the preverbs the form can begin
 * with, plain, causative and passive, and returns every derivation whose result
 * is that form.
 */
import * as fs from 'fs';
import * as path from 'path';

const WASM = path.join(process.cwd(), 'static/wasm/vidyut-prakriya/');
const LAK: Record<string, string> = {
  'लट्': 'Lat', 'लङ्': 'Lan', 'लिट्': 'Lit', 'लुट्': 'Lut', 'लृट्': 'Lrt', 'लोट्': 'Lot',
  'विधिलिङ्': 'VidhiLin', 'आशीर्लिङ्': 'AshirLin', 'लुङ्': 'Lun', 'लृङ्': 'Lrn'
};
const PURUSHA = { Prathama: 'प्रथमपुरुष', Madhyama: 'मध्यमपुरुष', Uttama: 'उत्तमपुरुष' };
const VACANA = { Eka: 'एकवचन', Dvi: 'द्विवचन', Bahu: 'बहुवचन' };
const PREVERB: Record<string, RegExp> = {
  A: /^A/, pra: /^pr/, vi: /^v[iy]/, ni: /^n[iy]/, anu: /^an[uv]/, upa: /^up/, aDi: /^aD/,
  nis: /^ni[rsSz]/, ud: /^u[dt]/, pari: /^par/, prati: /^prat/, apa: /^apA?/, aBi: /^aB/, ava: /^ava/, sam: /^sa/
};

const V: Record<string, string> = { a: 'अ', A: 'आ', i: 'इ', I: 'ई', u: 'उ', U: 'ऊ', f: 'ऋ', F: 'ॠ', e: 'ए', E: 'ऐ', o: 'ओ', O: 'औ' };
const M: Record<string, string> = { a: '', A: 'ा', i: 'ि', I: 'ी', u: 'ु', U: 'ू', f: 'ृ', F: 'ॄ', e: 'े', E: 'ै', o: 'ो', O: 'ौ' };
const C: Record<string, string> = {
  k: 'क', K: 'ख', g: 'ग', G: 'घ', N: 'ङ', c: 'च', C: 'छ', j: 'ज', J: 'झ', Y: 'ञ', w: 'ट', W: 'ठ', q: 'ड', Q: 'ढ', R: 'ण',
  t: 'त', T: 'थ', d: 'द', D: 'ध', n: 'न', p: 'प', P: 'फ', b: 'ब', B: 'भ', m: 'म', y: 'य', r: 'र', l: 'ल', v: 'व', S: 'श', z: 'ष', s: 'स', h: 'ह'
};
const FROM_M = Object.fromEntries(Object.entries(M).filter(([, d]) => d).map(([s, d]) => [d, s]));
const FROM_V = Object.fromEntries(Object.entries(V).map(([s, d]) => [d, s]));
const FROM_C = Object.fromEntries(Object.entries(C).map(([s, d]) => [d, s]));

export function toSlp(d: string): string {
  let o = '';
  const ch = [...d];
  ch.forEach((c, i) => {
    if (FROM_C[c]) o += FROM_C[c] + (ch[i + 1] === '्' || FROM_M[ch[i + 1]] ? '' : 'a');
    else o += FROM_M[c] ?? FROM_V[c] ?? (c === 'ं' ? 'M' : c === 'ः' ? 'H' : '');
  });
  return o;
}
export function toDeva(s: string): string {
  let o = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (C[c]) { if (M[s[i + 1]] !== undefined) o += C[c] + M[s[++i]]; else o += C[c] + '्'; }
    else o += V[c] ?? (c === 'M' ? 'ं' : c === 'H' ? 'ः' : c);
  }
  return o;
}

export type Derivation = {
  aupadeshika: string; gana: string; preverb: string; mode: string; purusha: string; vacana: string; pada: string;
  steps: { source: string; code: string; result: string }[];
};

export async function loadDeriver() {
  const quiet = console.error;
  console.error = () => {};
  const raw = await import(WASM + 'vidyut_prakriya.js');
  await raw.default({ module_or_path: fs.readFileSync(WASM + 'vidyut_prakriya_bg.wasm') });
  const v = raw.Vidyut.init();
  console.error = quiet;
  const map: Record<string, string[][]> = JSON.parse(fs.readFileSync('static/data/dhatu-map.json', 'utf8'));

  return (root: string, form: string, lakara: string): Derivation[] => {
    const want = toSlp(form);
    const out: Derivation[] = [];
    // कथ् is in the dhātupāṭha as कथ, with its अ
    const preverbs = ['', ...Object.keys(PREVERB).filter((p) => PREVERB[p].test(want))];
    for (const [aupadeshika, gana, antargana] of map[root] ?? map[root.replace(/्$/, '')] ?? [])
      for (const preverb of preverbs)
        for (const mode of ['', 'Ric', 'Karmani'])
          for (const pu of Object.keys(PURUSHA) as (keyof typeof PURUSHA)[])
            for (const vc of Object.keys(VACANA) as (keyof typeof VACANA)[])
              for (const pada of ['Parasmaipada', 'Atmanepada']) {
                let res: any[];
                try {
                  res = v.deriveTinantas({
                    dhatu: { aupadeshika, gana, ...(antargana ? { antargana } : {}), sanadi: mode === 'Ric' ? ['Ric'] : [], prefixes: preverb ? [preverb] : [] },
                    lakara: LAK[lakara], prayoga: mode === 'Karmani' ? 'Karmani' : 'Kartari', purusha: pu, vacana: vc, pada, skip_at_agama: false
                  });
                } catch { continue; }
                for (const p of res) if (p.text === want)
                  out.push({ aupadeshika, gana, preverb, mode, purusha: PURUSHA[pu], vacana: VACANA[vc], pada: pada === 'Atmanepada' ? 'आत्मनेपद' : 'परस्मैपद',
                    steps: p.history.map((s: any) => ({ source: s.rule.source, code: s.rule.code, result: s.result.map((t: any) => t.text).filter(Boolean).join(' + ') })) });
              }
    return out;
  };
}
