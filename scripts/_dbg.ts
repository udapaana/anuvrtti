import * as fs from 'fs';
import { ReadingModel } from './lib/reading-model';
const m:any=new ReadingModel();
for(const t of ['ramayana','bhagavata','mahabharata-condensed'])for(const f of fs.readdirSync('static/data/texts/'+t)){if(f==='index.json')continue;for(const s of JSON.parse(fs.readFileSync(`static/data/texts/${t}/${f}`,'utf-8')).sections){for(const w of s.words){const l=w.padas.map((p:any)=>p.form);if(/ैव$/.test(w.surface)&&!/एव|दैव|सेव|देव|नैव/.test(l.join(' '))&&w.padas.length)console.log(s.id,w.surface,l.join('+'))}for(const l of s.lines)m.learn(l.map((i:number)=>s.words[i]))}}
m.finish(()=>[]);
for(const [k,v] of m.rules)if(/E/.test(k))for(const r of v)if(/c/.test(r.r)||/c/.test(k))console.log('RULE',k,r.l,'|',r.r,r.lp.toFixed(2));
for(const s of ['प्रवृत्ताश्चैव','रथनेमिस्वनाश्चैव'])for(const c of m.cuts(s))console.log(s,c.lp.toFixed(1),c.pieces.map((p:any)=>p.s).join('+'));
