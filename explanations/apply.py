# apply.py <stage>…: put o<stage>.txt into content/readings
import re,sys,os,glob,json
O=os.path.dirname(os.path.abspath(__file__)); R='/home/user/anuvrtti/content/readings/'
F={os.path.basename(f)[:-5]:f for f in glob.glob(R+'*/*.yaml')}
for s in sys.argv[1:]:
    n=0
    for b in re.split(r'^## ',open(f'{O}/o{int(s):02d}.txt').read(),flags=re.M)[1:]:
        i,_,t=b.partition('\n'); i=i.strip(); t=t.strip(); x=open(F[i]).read()
        m=re.search(r'^  vyakhya_en:.*\n(?:(?:    .*|\s*)\n)*',x,flags=re.M)
        new=f'  vyakhya_en: {json.dumps(t,ensure_ascii=False)}\n' if t else ''
        if m: y=x[:m.start()]+new+x[m.end():]
        else: y=x.rstrip('\n')+'\n'+new
        n+=y!=x; open(F[i],'w').write(y)
    print('stage',s,n,'changed')
