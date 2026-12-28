import fs from 'node:fs';import {parse} from 'yaml';import {loadStepper} from './lib/form-steps';
const R=JSON.parse(fs.readFileSync('static/data/readings.json','utf8')).sequence as any[];
const f=await loadStepper();const t0=Date.now();
const seen=new Map<string,any>();let n=0;const C:any={};const miss=new Map<string,number>();
const rules=new Map<string,{n:number,ex:Map<string,string>}>();
for(const r of R)for(const w of r.words){if(w.formation?.length)continue;const t=[...(w.notes??[]).map((n:any)=>n.term).filter(Boolean),...Object.values(w.derived??{})] as string[];
 const kind=t.includes('कृदन्त')?'krt':t.includes('अव्यय')?'ind':t.some(x=>/^ल[टङिुृो]|लिङ्$/.test(x))?'tin':t.includes('सर्वनाम')?'pron':'noun';if(kind==='ind')continue;
 const k=w.lemma+'|'+w.form+'|'+t.join(',');let d=seen.get(k);if(d===undefined){try{d=w.lemma?f(w.lemma,w.form,t):null}catch(e){d=null;console.log('ERR',k,String(e).slice(0,100))}seen.set(k,d);
  if(d){let prev='';for(const s of d.steps){if(s.state!==prev){const x=rules.get(s.code)??rules.set(s.code,{n:0,ex:new Map()}).get(s.code)!;x.n++;if(x.ex.size<4)x.ex.set(w.form,prev+' → '+s.state)}prev=s.state}}}
 (C[kind]??={ok:0,no:0})[d?'ok':'no']++;if(!d)miss.set(kind+' '+w.form+'('+w.lemma+')',(miss.get(kind+' '+w.form+'('+w.lemma+')')??0)+1)}
console.log(C,seen.size,(Date.now()-t0)/1000+'s');
for(const k of ['noun','pron','krt','tin'])console.log(k,[...miss].filter(x=>x[0].startsWith(k)).sort((a,b)=>b[1]-a[1]).slice(0,70).map(x=>x[0].slice(k.length+1)+x[1]).join(' '));
const S=new Map<string,string>();for(const s of JSON.parse(fs.readFileSync('static/data/sutras.json','utf8')).sutras)S.set(s.id,s.text);
fs.writeFileSync('/tmp/rules.txt',[...rules].sort((a,b)=>b[1].n-a[1].n).map(([c,x])=>[c,S.get(c)??'',x.n,[...x.ex].map(e=>e[0]+': '+e[1]).join(' ; ')].join(' | ')).join('\n'));
