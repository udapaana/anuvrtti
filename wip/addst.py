import re,sys
S='/tmp/claude-0/s/699064699180/scratchpad/'
def ids(f):
    s=open(S+f'path2/{f}.txt').read(); R=[(m[1],m[2].strip()) for m in re.finditer(r'^@(ex\d+) \|\| ([^|]*?) *: ?[ऀ-ॿ][^|]*\|\|',s,re.M)]
    assert len(R)==len(re.findall(r'^@ex',s,re.M)); return R
q=lambda s:"'"+s.replace("'","''")+"'"
def stage(work,title,note,f,text,part,a,b,tt,tn):
    return f"  - title: \"{title}\"\n    note: \"{note}\"\n    work: {work}\n    teaches: []\n    readings:\n"+''.join(f"      - {{ id: {i}, for: {q(w)} }}\n" for i,w in ids(f))+f"    tale:\n      text: {text}\n      part: \"{part}\"\n      from: \"{a}\"\n      to: \"{b}\"\n      title: \"{tt}\"\n      note: \"{tn}\"\n      met: 80\n"
def sync():
    """the path's 'for' lines follow the readings' headers"""
    p=S+'so/content/path.yaml';t=open(p).read()
    for f in 'M N O P Q R Sx T V W X'.split():
        for i,w in ids(f): t=re.sub(r"\{ id: "+i+r", for: '(?:[^']|'')*' \}",lambda m:f"{{ id: {i}, for: {q(w)} }}",t)
    open(p,'w').write(t)
def put(new,after=None):
    p=S+'so/content/path.yaml';t=open(p).read()
    if after is None: t=t.rstrip('\n')+'\n\n'+new
    else:
        m=re.search(r'^  - title: "?'+re.escape(after)+r'"?\n',t,re.M); n=re.search(r'^  - title: ',t[m.end():],re.M); j=m.end()+n.start(); t=t[:j]+new+'\n'+t[j:]
    open(p,'w').write(t)
