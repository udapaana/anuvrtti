// try.ts <list> : each correction against the words of the text; prints yaml for those that fit, and what does not
import {readSourceText,wordKeys} from '/home/user/anuvrtti/scripts/lib/texts';import * as fs from 'fs';
const src=readSourceText('ramayana'),by=new Map(src.sections.map((s:any)=>[s.id,s]));
const out:any={};let ok=0;
for(const l of fs.readFileSync(process.argv[2],'utf8').trim().split('\n')){
 const [id,a,b0]=l.split(' ');const [b,whole]=(b0??'').split('=');const s:any=by.get(id);if(!s){console.error('no section',l);continue}
 const ks:string[]=wordKeys(s),join=ks.findIndex((k,i)=>k===a&&(ks[i+1]??'').replace(/#\d+$/,'')===b);
 out[id]??={};
 if(join>=0){out[id][a]={to:whole??a+b,note:'a compound printed as two words'};out[id][ks[join+1]]={to:'',note:`the end of ${whole??a+b}`};ok++;continue}
 const hit=ks.filter(k=>k.replace(/#\d+$/,'')===a);
 if(hit.length!==1){console.error(l,'|',hit.length,'|',ks.join(' '));continue}
 if(a===b)continue;out[id][hit[0]]={to:b,note:'a misprint of the edition'};ok++}
let y='';for(const [k,v] of Object.entries<any>(out)){if(!Object.keys(v).length)continue;y+=`${k}:\n`;for(const [w,c] of Object.entries<any>(v))y+=`  ${/[#']/.test(w)?JSON.stringify(w):w}:\n    to: ${c.to===''?'""':c.to}\n    note: ${c.note}\n`}
fs.writeFileSync(process.argv[2].replace('.txt','.yaml'),y);console.error(ok,'fit');
