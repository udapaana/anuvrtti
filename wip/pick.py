# verses of the epics, near the episodes of the path, that carry the commonest missing words and little else new
import json,yaml,re,glob,os,sys,collections
S='/tmp/claude-0/s/699064699180/scratchpad/'; T=S+'fresh/static/data/texts/'
N=int(sys.argv[1]) if len(sys.argv)>1 else 300; PAD=int(sys.argv[2]) if len(sys.argv)>2 else 3
rows=[l.rstrip('\n').split('\t') for l in open(S+'voc/all.txt') if l.count('\t')>=5]
rank={r[0]:i for i,r in enumerate(rows)}; wt={r[0]:sum(map(int,r[1:4])) for r in rows}
SKIP=set('स असत् ज उ श्रीशुक यदु मैत्रेय नन्द विश्वामित्र गोपी उद्धव'.split())
it=json.load(open(S+'voc/intales.json'))
gl={r[0]:r[5] for r in rows}
bad=lambda r: r[4]=='guess' or re.match(r"^[A-ZĀĪŪṚŚṢṬḌṆṂ]|N\. of|O [A-ZŚ]|the (Yadus|Sātv)|of the (Ikṣv)|among the Sā",r[5])
tgt={r[0] for r in rows[:N] if not bad(r) and len(it.get(r[0],[]))<2}-SKIP
for x in it: wt[x]=wt.get(x,0)*.35
PV='adi sabha vana virata udyoga bhisma drona karna shalya sauptika strI shanti'.split()
st=yaml.safe_load(open('content/path.yaml'))['stages']; files=[]
PAR={os.path.basename(d).split('-')[1]:os.path.basename(d) for d in glob.glob(T+'mahabharata-[01]*')}
span=[]
for i,s in enumerate(st,1):
    t=s.get('tale')
    if not t: continue
    w=t['text']
    def ch(x):
        m=re.match(r'[A-Za-z]+-(\d+)-(\d+)-',x)
        if m:return int(m[1]),int(m[2])
        a=x.split('.'); return int(a[0]),int(a[1])
    if s.get('work') : span.append((i,s['title'],s['work'],ch(t['from']),ch(t['to'])))
span+= [(23,'The leap','Rāmāyaṇa',(4,29),(5,1)),(24,'The aśoka grove','Rāmāyaṇa',(5,2),(5,30)),(32,'Two families','Mahābhārata',(1,100),(1,130))]
cand=[]
for d in sorted(os.listdir(T)):
    work='Rāmāyaṇa' if d=='ramayana' else 'Mahābhārata' if re.match(r'mahabharata-\d',d) else 'Bhāgavata' if d=='bhagavata' else None
    if not work: continue
    for f in os.listdir(T+d):
        m=re.match(r'(\d+)\.(\d+)',f)
        if not m: continue
        p,c=int(m[1]),int(m[2])
        if d.startswith('maha'): p=int(d.split('-')[1])
        if work=='Rāmāyaṇa' and p==7: continue
        stg=[]
        for i,t,w,(a,b),(a2,b2) in span:
            if w!=work: continue
            if a==a2==p and b-PAD<=c<=b2+PAD or a!=a2 and ((p==a and c>=b-PAD) or (p==a2 and c<=b2+PAD)): stg.append((min(abs(c-b),abs(c-b2),0 if b<=c<=b2 else 99),i))
        if not stg: continue
        g=min(stg)[1]
        for s in json.load(open(T+d+'/'+f))['sections']:
            if s['id'].endswith('x') or not s.get('translation'): continue
            P=[q for w in s['words'] for q in w['padas'] if q.get('lemma')]
            if not 8<=len(P)<=26 or len(s['words'])<5: continue
            tr=s['translation'].strip()
            if not re.match(r'^[“"‘\'\[]*[A-ZĀĪŪṚŚṢṬḌṆ]',tr) or not re.search(r'[.?!][”"’\'\]]*$',tr): continue
            new={q['lemma'] for q in P if q['lemma'] in rank}
            t=new&tgt; o=new-tgt
            if t and len(new)*5<=len(P)+1 and len(o)<=1: cand.append((g,d,s,t,o))
print(len(cand),'candidates',file=sys.stderr)
cov=set();sel=[]
def sc(c): return sum(wt[x]**.7 for x in c[3]-cov)*(1 if not c[4] else .6)
while len(sel)<int(sys.argv[3] if len(sys.argv)>3 else 80):
    b=max(cand,key=sc)
    if sc(b)<25: break
    cov|=b[3]; sel.append(b); cand.remove(b)
json.dump([[g,d,s['id'],sorted(t),sorted(o)] for g,d,s,t,o in sel],open(S+'voc/sel.json','w'),ensure_ascii=False)
cnt=collections.Counter(c[0] for c in sel); print('stages',sorted(cnt.items())); print('covered',len(cov),'of',len(tgt),'verses',len(sel))
for g,d,s,t,o in sorted(sel,key=lambda x:(x[0])): print(f"{g} {s['id']} [{' '.join(t)}{' +'+' '.join(o) if o else ''}] {' / '.join(s['text'])} — {s['translation'][:230]}")

print('uncovered:',' '.join(sorted(tgt-cov,key=lambda x:rank[x])))
