import re,sys,os
O=os.path.dirname(os.path.abspath(__file__)); bad=0
def rd(f):
    d={}
    for b in re.split(r'^## ',open(f).read(),flags=re.M)[1:]:
        i,_,t=b.partition('\n'); d[i.strip()]=t
    return d
for s in sys.argv[1:]:
    a=rd(f'{O}/s{int(s):02d}.txt'); b=rd(f'{O}/o{int(s):02d}.txt'); e=0; gl=0; n=0
    if list(a)!=list(b): print(s,'ids differ:',set(a)^set(b)); bad=1
    for i,t in b.items():
        t=t.strip()
        if '\n' in t: print(i,'more than one line'); bad=1
        if not t: e+=1; continue
        if re.search('[āīūṛṝḷṃṁḥṅñṭḍṇśṣ]',t,re.I): print(i,'romanized Sanskrit'); bad=1
        if re.search(r'\d\.\d+\.\d+',t): print(i,'sūtra number'); bad=1
        if re.search(r'\bmet\b|\btells?\b',t): print(i,'look at met/tell:',t[:90])
        ss=re.split(r'(?<=[.?!])"?\s+',t); n+=len(ss); g=sum(bool(re.search(r'^\S*[\u0900-\u097f]+\S* (is|are|means)( also)? "[^"]*"(, from [^.]*)?\.?$',x.strip())) for x in ss); gl+=g
        if len(ss)>4: print(i,len(ss),'sentences')
    print(f'stage {s}: {len(b)} readings, {e} empty, {n} sentences, {gl} bare glosses')
sys.exit(bad)
