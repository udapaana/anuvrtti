import {parse} from 'yaml';import * as fs from 'fs';
const w='work/translate/mahabharata-01-adi';let bad=0,n=0,notes=0;
for(const f of fs.readdirSync(w+'/out')){const p=f.slice(0,-5),m=parse(fs.readFileSync(`${w}/out/${f}`,'utf8'));
const want=fs.readFileSync(`${w}/verses/${p}.txt`,'utf8').trim().split('\n').map(l=>l.split('  ')[0]);
if(JSON.stringify(Object.keys(m))!==JSON.stringify(want)){bad++;console.log(p,'ids differ')}
for(const [k,v] of Object.entries<any>(m)){n++;if(v.note)notes++;const s=v.text+' '+(v.note??'');
if(/\bmet (with|at)?\b|Our text has .*slip|[ऀ-ॿ]|\b(verily|thee|thou|lo)\b|how on earth|spoken to so/i.test(s))console.log(k,s.match(/.{0,40}(\bmet\b|slip|[ऀ-ॿ]|verily|thee|thou\b|how on earth|spoken to so).{0,30}/i)?.[0])}}
console.log(`${fs.readdirSync(w+'/out').length} chapters, ${n} verses, ${notes} notes, ${bad} bad`);
