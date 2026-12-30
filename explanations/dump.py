# dump.py: a file per stage: each reading's Sanskrit, translation, the words the path has not had before, and the explanation as it stands
import json,yaml,sys,os
R='/home/user/anuvrtti/'; O=os.path.dirname(os.path.abspath(__file__)); C={}
def f(o):
    if isinstance(o,dict):
        if o.get('sentence') and o.get('id'): C.setdefault(o['id'],o)
        else: [f(v) for v in o.values()]
    elif isinstance(o,list): [f(v) for v in o]
f(json.load(open(R+'static/data/readings.json')))
p=yaml.safe_load(open(R+'content/path.yaml')); p=p['stages'] if 'stages' in p else p; seen=set()
for i,s in enumerate(p,1):
    out=[f"# stage {i}: {s.get('title')}"]
    for e in s['readings']:
        e=e['id'] if isinstance(e,dict) else e; r=C[e]; new=[]
        for w in r['words']:
            L=w.get('lemma')
            if L and L not in seen: seen.add(L); new.append(f"{w['form']}|{L}|{w.get('gloss','')}")
        out+=[f"\n## {e}",r['sentence'],'EN '+str(r.get('translation')).strip(),'NEW '+'; '.join(new),'OLD '+' '.join(str(r.get('vyakhya_en')).split())]
    open(f'{O}/s{i:02d}.txt','w').write('\n'.join(out)+'\n')
