import re,glob
P='/tmp/claude-0/s/699064699180/scratchpad/path2/'
fs={f:open(P+f+'.txt').read() for f in 'M N O P Q R Sx T V W X'.split()}
def H(i,tr=None,ex=None,head=None):
    for f,t in fs.items():
        m=re.search(r'^@'+i+r' \|\| (.*?) \|\| (.*?) \|\| (.*)$',t,re.M)
        if m:
            h,a,b=m[1],m[2],m[3]
            if ex:
                for x,y in (ex if isinstance(ex,list) else [(None,ex)]):
                    if x is None: b=y
                    else: assert x in b,(i,x); b=b.replace(x,y)
            fs[f]=t[:m.start()]+f'@{i} || {head or h} || {tr or a} || {b.strip()}'+t[m.end():]; return
    raise Exception(i)
def B(i,x,y):
    for f,t in fs.items():
        k=t.find('@'+i+' ')
        if k>=0:
            e=t.find('\n@ex',k); e=len(t) if e<0 else e+1
            assert x in t[k:e],(i,x); fs[f]=t[:k]+t[k:e].replace(x,y,1)+t[e:]; return
    raise Exception(i)
def save():
    for f,t in fs.items(): open(P+f+".txt","w").write(t)
