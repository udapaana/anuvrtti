import re,sys,os
S=os.path.dirname(os.path.abspath(__file__));q=lambda s:'"'+s.replace('\\','\\\\').replace('"','\\"')+'"'
C={'N':('प्रथमा','nominative'),'N1':('प्रथमा','nominative'),'A':('द्वितीया','accusative'),'D':('चतुर्थी','dative'),'I':('तृतीया','instrumental'),'Ab':('पञ्चमी','ablative'),'G':('षष्ठी','genitive'),'L':('सप्तमी','locative')}
N={'s':('एकवचन','singular'),'d':('द्विवचन','dual'),'p':('बहुवचन','plural')};G={'m':('पुंलिङ्ग','masculine'),'f':('स्त्रीलिङ्ग','feminine'),'n':('नपुंसकलिङ्ग','neuter')}
R={'within':('करण','the time within which it is done'),'agG':('सम्बन्ध','the ones who do not blame it'),'utter':('कर्मन्','the word he utters; before इति it stands in the प्रथमा'),'unseen':('सम्बन्ध','the one who is not seen'),'other':('अपादान','the one he is other than'),'likeG':('सम्बन्ध','the one he is like'),'dearG':('सम्बन्ध','the one to whom he is dear'),'lost':('सम्बन्ध','the one who is lost'),'across':('कर्मन्','what they set out over'),'bornof':('हेतु','the one he is born of'),'ableL':('अधिकरण','what they are able to do'),'endow':('करण','what he is endowed with'),'deli':('अधिकरण','what he delights in'),'joined':('सहार्थ','what it is joined with'),'urdh':('अपादान','that after which it comes, with ऊर्ध्वम्'),'aftr':('अपादान','that after which it comes'),'seems':('सम्बन्ध','the one to whom it seems so'),'tul':('सहार्थ','with तुल्य: what it is like'),'onday':('कालाध्वन्','the day on which it happens'),'gso':('सम्बन्ध','the ones of whom it was so'),'wantd':('करण','what one wants, with अर्थिन्'),'twg':('सम्बन्ध','the one he is pleased with'),'angr':('सम्प्रदान','the one with whom one is angry'),'resp':('करण','in what respect'),'aft':('अपादान','that after which it comes, with परम्'),'rte':('अपादान','with ऋते: "apart from" it'),'gpur':('सम्बन्ध','with पुरतः: "before" him'),'src':('अपादान','that from which it comes'),'from1':('अपादान','the place they look from'),'of2':('सम्बन्ध','with एकः: "one of these two"'),'cmp':('अपादान','the standard of comparison'),'gfit':('सम्बन्ध','the one it befits'),'use':('करण','with किम्: what use is it'),'guse':('सम्बन्ध','the one it is of use to'),'among':('निर्धारण','the group the one is picked from'),'twd':('अधिकरण','the one the feeling or the act is towards'),'indef':('सम्बन्ध','the one it belongs to'),'dat':('सम्प्रदान','it says what the thing is for'),'oadhi':('कर्मन्','the place, which with अधि before the verb is its object'),'चुरादि':('चुरादि','the class of चुर्'),'तनादि':('तनादि','the class of तन्'),'स्वादि':('स्वादि','the class of सु'),'अदादि':('अदादि','the class of अद्'),'जुहोत्यादि':('जुहोत्यादि','the class of हु'),'भावे':('भावे','it speaks of the act alone'),'भ्वादि':('भ्वादि','the class of भू'),'क्र्यादि':('क्र्यादि','the class of क्री'),'1':('उत्तमपुरुष','first person'),'dur':('कालाध्वन्','how long it lasts'),'adjO':('कर्मन्','it says what the object is'),'दिवादि':('दिवादि','the class of दिव्'),'named':('कर्मन्','the name he is called by'),'रुधादि':('रुधादि','the class of रुध्'),'called':('कर्मन्','what माम् is called; before इति the word stands in the प्रथमा'),'2':('मध्यमपुरुष','second person'),'Ā':('आत्मनेपद','middle endings'),'तुदादि':('तुदादि','the class of तुद्'),'caus':('णिच्','with णिच् the root means to bring the act about'),'सन्':('सन्','the wish to do the act'),'कर्मणि':('कर्मणि','it speaks of the thing acted on'),'gabs2':('सम्बन्ध','with the word after it: "while he listens"'),'3':('प्रथमपुरुष','third person'),'k':('कर्तृ','the doer'),'o':('कर्मन्','the object'),'goal':('कर्मन्','the goal: where the going ends'),'r':('सम्प्रदान','the one to whom'),'i':('करण','the means'),'ab':('अपादान','the point it leaves'),'g':('सम्बन्ध','belongs to the noun after it'),'l':('अधिकरण','the place'),'lt':('अधिकरण','the time'),'for':('अधिकरण','with a षष्ठी: "for the sake of"'),'abs':('अधिकरण','with the other word in the सप्तमी, it says when'),'gabs':('सम्बन्ध','with पश्यतः: "while he looks on"'),'cause':('हेतु','the cause'),'fear':('अपादान','what is feared'),'gob':('सम्बन्ध','the one the act is done to'),'णिच्':('णिच्','he has it done by others'),'with0':('अपादान','apart from which'),'adj0':('कर्तृ','it says who or what the doer is'),'eq':('सहार्थ','with सम: "equal to"'),'with':('सहार्थ','the companion'),'P':('परस्मैपद','active endings'),'adj':('विशेषण','it describes a noun'),'pron':('सर्वनाम','pronoun')}
CMP=1;K={'शतृ':'one who is doing the act','शानच्':'one who is doing the act','क्तवतु':'one who has done the act','क्त':'past','तव्य':'what must be done','अनीयर्':'what is to be done','यत्':'what must be done','ण्यत्':'what must be done','क्त्वा':'the earlier of two acts by one doer','ल्यप्':'the earlier of two acts by one doer','तुमुन्':'the purpose'}
L={'लट्':'present','लिट्':'past, of what was long ago','लङ्':'past','लुङ्':'past','लुट्':'a second future','लोट्':'command','लृट्':'future','लृङ्':'what would have been, but was not','विधिलिङ्':'what should be done'};PRE={'अन्तर्':'the word अन्तर्, "within", used as a preverb','समुद्':'the preverbs सम् and उद्','व्यव':'the preverbs वि and अव','सन्नि':'the preverbs सम् and नि','अभ्याङ्':'the preverbs अभि and आङ्','विनि':'the preverbs वि and नि','प्रत्युद्':'the preverbs प्रति and उद्','व्याङ्':'the preverbs वि and आङ्','प्रनि':'the preverbs प्र and नि','प्रतिसम्':'the preverbs प्रति and सम्','पुरस्':'पुरस्, "in front"','समाङ्':'the preverbs सम् and आङ्','परा':'the preverb परा, "away"','अप':'the preverb अप','अधि':'the preverb अधि','अति':'the preverb अति','तिरस्':'तिरः, "out of sight"','उपाङ्':'the preverbs उप and आ','समुप':'the preverbs सम् and उप','उप':'the preverb उप, "near"','अव':'the preverb अव, "down"','परि':'the preverb परि, "round, fully"','सम्नि':'the preverbs सम् and नि','अभि':'the preverb अभि','सम्':'the preverb सम्, "together"','उद्':'the preverb उद्, "up"','आङ्':'the preverb आ, "hither"','प्रति':'the preverb प्रति','अनु':'the preverb अनु, "after"','वि':'the preverb वि','नि':'the preverb नि, "down"','प्र':'the preverb प्र, "forth"','निस्':'the preverb निस्, "out"'}
for b in open(S+'/'+(sys.argv[1] if len(sys.argv)>1 else 'part.txt')+'',encoding='utf8').read().split('@ex')[1:]:
  ls=b.strip().split('\n');i,t,tr,ex=[x.strip() for x in ls[0].split(' || ')];i='ex'+i
  sent=[];W=[]
  for l in ls[1:]:
    f=l.split('|');sent.append(f[0])
    if f[0]!='—':W.append([re.sub('[।,?]','',f[0])]+f[1:])
  o=[f'- id: {i}','  kind: graded','  segment: 300','  sentence: '+q(' '.join(sent)),'  translation: '+q(tr),'  teaches: '+q(t),'  words:']
  for n,w in enumerate(W):
    T=[];sp=w[3];cm=None;NT={}
    for z in re.findall(r' N:([^: ]+):(\S+)',sp):NT[z[0]]=z[1].replace('_',' ')
    sp=re.sub(r' N:[^: ]+:\S+','',sp)
    if ' C:' in sp:
      sp,c=sp.split(' C:',1);cm=tuple(c.split(':',1))
    if sp.startswith('adv:'):T=[('अव्यय',sp[4:]),('क्रियाविशेषण','it says what the act is for')]
    elif sp=='nip':T=[('अव्यय','"without", with the द्वितीया here'),('निपात','a particle')]
    elif sp.startswith('ind:'):T=[('अव्यय',sp[4:].replace(' क्रिवि','').replace(' निपात',''))]+([('निपात','a particle')] if 'निपात' in sp else [])+([('क्रियाविशेषण','it says how the thing was done')] if 'क्रिवि' in sp else [])
    else:
      if cm:T.append(cm)
      if 'pre2' in sp:T.append(('सम्','the preverbs सम् and नि'));sp=sp.replace('pre2 ','')
      for a,b,d in(('preसम्प्र ',('सम्','the preverbs सम् and प्र'),0),('preप्रनि ',('प्र','the preverbs प्र and नि'),0),('preअभ्याङ् ',('अभि','the preverbs अभि and आङ्'),0),('preव्याङ् ',('वि','the preverbs वि and आङ्'),0),('preसमाङ् ',('सम्','the preverbs सम् and आङ्'),0),('preसमुद् ',('सम्','the preverbs सम् and उद्'),0),('preप्रत्या ',('प्रति','the preverbs प्रति and आङ्'),0),('preपला ',('परा','the preverb परा, whose र् is ल् here'),0),('preअन्तर् ',('अन्तर्','joined to धा: "vanish"'),0),('preअलम् ',('अलम्','joined to कृ: "adorn"'),0),('preसन्निस् ',('सम्','the preverbs सम् and निस्'),0),('preविनि ',('वि','the preverbs वि and नि'),0),('preअनुप्र ',('अनु','the preverbs अनु and प्र'),0),('preअधि ',('अधि','the preverb अधि'),0),('preअति ',('अति','the preverb अति'),0),('preतिरस् ',('तिरस्','out of sight'),0),('preउपाङ् ',('उप','the preverbs उप and आ'),0),('preसमुप ',('सम्','the preverbs सम् and उप'),0)):
        if a in sp:T.append(b);sp=sp.replace(a,'')
      pass
      P=sp.split();kr=[p for p in P if p in K or p=='शानचp']
      if kr:
        T.append(('कृदन्त','made from a root'));T+=[(p[4:],PRE[p[4:]]) for p in P if p.startswith('pre:')]
        k=kr[0];pas=k=='शानचp' or 'pas' in P;bh='भावे' in P;k='शानच्' if k=='शानचp' else k
        T.append((k,'one to whom the act is being done' if kr[0]=='शानचp' else K[k]))
        if k in('क्त्वा','ल्यप्','तुमुन्'):T.append(('अव्यय','it never changes its form'))
        elif not bh:T.append(('कर्मणि','it describes the one the act is done to') if pas else ('कर्तरि','it describes the doer'))
      else:T+=[(p[4:],PRE[p[4:]]) for p in P if p.startswith('pre:')]
      for p in P:
        if p=='adv':T+=[('अव्यय','it never changes its form'),('क्रियाविशेषण','it says what the act is for')]
        elif p=='adj1':T.append(('कर्तृ','it says what the doer is'))
        elif p=='voc':T.append(('सम्बोधन','one who is called'))
        elif p in L:T.append((p,L[p]))
        elif p in R:T.append(R[p])
        elif p in C:T.append(C[p])
        elif p in N:T.append(N[p])
        elif p in G:T.append(G[p])
        elif p in K or p in('act','pas','शानचp') or p.startswith('pre:'):pass
        else:sys.exit((i,w,p))
    if any(x[0]=='लिट्' for x in T) and not w[0].endswith(('ः','रे')):
      T+=[('प्रथमपुरुष','third person'),('एकवचन','singular')]+([('परस्मैपद','active endings')] if w[0].endswith('यामास') else [])
    T=[x for q0,x in enumerate(T) if x[0] not in [y[0] for y in T[:q0]]]
    for a in NT:
      if a not in [x[0] for x in T]:sys.exit((i,w[0],a,'no such term'))
    T=[(a,NT.get(a,e)) for a,e in T]
    o+=[f'  - form: {w[0]}',f'    lemma: {w[1]}','    gloss: '+q(w[2]),'    notes:']
    for a,e in T:o+=[f'    - term: {a}','      en: '+q(e)]
    if len(w)>4 and not w[4].endswith('?'):
      back=w[4].endswith('<');x=w[4].rstrip('<')
      rng=range(n-1,-1,-1) if back else range(n+1,len(W))
      to=next(j for j in rng if W[j][0]==x);o+=['    rel:','    - kind: विशेषण',f'      to: {to}']
  o.append('  vyakhya_en: '+q(ex));open(f'content/readings/09_katha/{i}.yaml','w').write('\n'.join(o)+'\n');print(i,len(W))

import subprocess;subprocess.run(['python3',S+'/en/notes.py','content/readings'])
