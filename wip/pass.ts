import * as fs from 'fs'; import { parse } from '/home/user/anuvrtti/node_modules/yaml'; import { meets, spell } from '/home/user/anuvrtti/scripts/lib/path-words';
const T='/tmp/claude-0/s/699064699180/scratchpad/fresh/static/data/';
const corpus=new Map(JSON.parse(fs.readFileSync(T+'readings.json','utf-8')).sequence.map((r:any)=>[r.id,r]));
const st=parse(fs.readFileSync('/home/user/anuvrtti/content/path.yaml','utf-8')).stages as any[];
const [after,dir,rex,...src]=process.argv.slice(2);
const SO='/tmp/claude-0/s/699064699180/scratchpad/'; const cp=new Map(JSON.parse(fs.readFileSync(SO+'so/static/data/readings.json','utf-8')).sequence.map((r:any)=>[r.id,r]));
{ const re=new RegExp(rex); const i=st.findIndex((s)=>s.title===after); const ids=[...st.slice(0,i+1).flatMap((s:any)=>s.readings.map((r:any)=>r.id)), ...src.flatMap((f)=>[...fs.readFileSync(SO+'path2/'+f,'utf-8').matchAll(/^@(ex\d+)/gm)].map((m)=>m[1]))];
  const words:any[]=[]; const forms=new Set<string>(); const have=new Set<string>(); const lem=new Set<string>();
  const last=new Set([...fs.readFileSync(SO+'path2/'+src.at(-1),'utf-8').matchAll(/^@(ex\d+)/gm)].map((m)=>m[1]));
  for (const id of ids) { const r=cp.get(id) as any; if(!r) throw id; const nw=new Set<string>(); for (const w of r.words) { if(last.has(id)&&w.lemma&&!lem.has(w.lemma)&&!words.some((x)=>meets(x,w.lemma))) nw.add(w.lemma); }
    for (const w of r.words) { forms.add(spell(w.form)); if(w.lemma) lem.add(w.lemma); const k=w.lemma+JSON.stringify(w.notes?.map((n:any)=>n.term)); if (w.lemma&&!have.has(k)) {have.add(k); words.push(w);} }
    if(last.has(id)) console.log(id,r.words.length,nw.size*5>r.words.length?'TOO MANY':'',nw.size,[...nw].join(' ')); }
  const memo=new Map<string,boolean>(); const kn=(p:any)=>{ if(forms.has(spell(p.form))) return true; if(!memo.has(p.lemma)) memo.set(p.lemma, words.some((w)=>meets(w,p.lemma))); return memo.get(p.lemma)!; };
  if(process.env.SHOW){ const [f,a,b]=process.env.SHOW.split(' '); let on=false; const miss:string[]=[]; let n=0,k=0; for(const s of JSON.parse(fs.readFileSync(T+'texts/'+dir+'/'+f+'.json','utf-8')).sections){ if(s.id===a) on=true; if(on){ const m:string[]=[]; for(const w of s.words) for(const p of w.padas) if(p.lemma){n++; if(kn(p))k++; else m.push(p.lemma);} console.log(s.id,s.text.join(' / '),'—',s.translation,'['+m.join(' ')+']'); } if(s.id===b) break; } console.log((100*k/n).toFixed(1)+'%',n); process.exit(); }
  const out:any[]=[];
  for (const f of fs.readdirSync(T+'texts/'+dir)) { const c=f.replace('.json',''); if(!re.test(c)) continue; const ss=JSON.parse(fs.readFileSync(T+'texts/'+dir+'/'+f,'utf-8')).sections;
    const sc=ss.map((s:any)=>{let n=0,k=0; for(const w of s.words) for(const p of w.padas) if(p.lemma){n++; if(kn(p))k++;} return [n,k];});
    let best:any=null; for(let a=0;a+10<=ss.length;a++) for(let L=10;L<=22&&a+L<=ss.length;L++){ let n=0,k=0; for(let q=a;q<a+L;q++){n+=sc[q][0];k+=sc[q][1];} const v=100*k/n+L*0.15; if(!best||v>best[0]) best=[v,100*k/n,ss[a].id,ss[a+L-1].id,L,ss[a].translation?.slice(0,110)]; }
    if(best) out.push(best); }
  console.log('\n'+after); for (const b of out.sort((a,b)=>b[0]-a[0]).slice(0,9)) console.log(b[1].toFixed(0)+'%',b[2],b[3],b[4],b[5]);
}
