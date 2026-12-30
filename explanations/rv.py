import re,sys
R={}
def load(f):
    d={};cur=None;o=[]
    for l in open(f):
        m=re.match(r"\s+- id: '?([^'\n]+)'?",l)
        if m: cur=m.group(1); d[cur]=[];o.append(cur);continue
        m=re.match(r"\s+- (.*)",l)
        if m and cur: d[cur].append(m.group(1).strip().strip('"'))
    return d,o
B='content/texts/'
for a in sys.argv[1:]:
    f,rng=a.split('=')
    if f not in R: R[f]=load(B+f+'/text.yaml')
    d,o=R[f]
    s,e=(rng.split('~')+[rng])[:2] if '~' in rng else (rng,rng)
    o2=[x for x in o if d[x]]
    i,j=o2.index(s),o2.index(e)
    print('---',a)
    for x in o2[i:j+1]: print(x,' / '.join(d[x]))
