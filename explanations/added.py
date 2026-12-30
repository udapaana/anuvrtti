import re,sys,os
S=os.path.dirname(os.path.abspath(__file__))+'/'
def rd(f):
    d={}
    for b in re.split(r'^## ',open(f).read(),flags=re.M)[1:]:
        i,_,t=b.partition('\n'); d[i.strip()]=t.strip()
    return d
a,b=map(int,sys.argv[1:])
for s in range(a,b+1):
    if not os.path.exists(f'{S}c{s}.txt'): continue
    c=rd(f'{S}c{s}.txt'); k=rd(f'{S}k{s}.txt')
    for i,t in c.items(): now=k[i].split('NOW ')[-1]; print(i,'+',' '.join(x for x in re.split(r'(?<=[.?!])\s+',t) if x not in now))
