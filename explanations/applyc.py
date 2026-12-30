# applyc.py <stage>…: put the checked c<stage>.txt into content/readings
import re,sys,os,glob,json
O=os.path.dirname(os.path.abspath(__file__)); F={os.path.basename(f)[:-5]:f for f in glob.glob('/home/user/anuvrtti/content/readings/*/*.yaml')}; n=0
for s in sys.argv[1:]:
    p=f'{O}/c{int(s):02d}.txt'
    if not os.path.exists(p): continue
    for b in re.split(r'^## ',open(p).read(),flags=re.M)[1:]:
        i,_,t=b.partition('\n'); t=t.strip(); f=F[i.strip()]; assert t and '\n' not in t,i
        assert not re.search('[āīūṛṝḷṃḥṅñṭḍṇśṣ]',t,re.I),i
        x=open(f).read(); m=re.search(r'^  vyakhya_en: ".*"$',x,re.M); open(f,'w').write(x[:m.start()]+'  vyakhya_en: '+json.dumps(t,ensure_ascii=False)+x[m.end():]); n+=1
print(n,'entered')
