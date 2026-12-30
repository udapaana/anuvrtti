# bare forms take the line most often used for them in the earlier files
import sys,re,collections,os
S='/tmp/claude-0/s/699064699180/scratchpad/'
D=collections.defaultdict(collections.Counter)
for f in('lit.txt','comp.txt','dhr.txt','nar.txt','v25.txt','v26.txt','v27.txt','v28.txt','v30.txt','v31.txt','v32.txt','v33.txt','v34.txt','v35.txt','v36.txt','v37.txt','v38.txt','v39.txt','v40.txt'):
  for l in (open(S+f) if os.path.exists(S+f) else []):
    if '|' in l and not l.startswith('@'):
      a,b=l.rstrip('\n').split('|',1);b='|'.join(b.split('|')[:3]) if len(b.split('|'))>3 else b
      D[re.sub('[।,]','',a)][b]+=1 if f in('lit.txt','comp.txt') else 3
import glob
for f in glob.glob(S+'path2/*.src'):
  for l in open(f):
    if '|' in l and not l.startswith('@'):
      a,b=l.rstrip('\n').split('|',1);b='|'.join(b.split('|')[:3])
      if ' adj ' not in ' '+b.split('|')[2]+' ' and 'C:' not in b: D[re.sub('[।,]','',a)][b]+=1
for l in open(S+'path2/base.txt'):
  a,b=l.rstrip('\n').split('|',1);D[a]=collections.Counter({b:1})
out=[];used=collections.OrderedDict()
for l in open(S+sys.argv[1]):
  l=l.rstrip('\n')
  if not l or l.startswith('@') or '|' in l or l=='—':out.append(l);continue
  for t in l.split():
    if t=='—':out.append(t);continue
    k=re.sub('[।,]','',t)
    if k not in D:sys.exit('no line for '+t+' in '+out[-1])
    b=D[k].most_common(1)[0][0];used[k]=b;out.append(t+'|'+b)
open(S+sys.argv[2],'w').write('\n'.join(out)+'\n')
for k,b in used.items():print(k,b)
