import sys; sys.path.insert(0,'/tmp/claude-0/s/699064699180/scratchpad/voc')
import edl; from edl import *
def ln(i,start,new):
    "replace the first line of reading i that starts so"
    for f,t in fs.items():
        k=t.find('@'+i+' ')
        if k>=0:
            e=t.find('\n@ex',k); e=len(t) if e<0 else e+1
            L=t[k:e].split('\n'); j=next((n for n,l in enumerate(L) if l.startswith(start)),None)
            assert j is not None,(i,start); L[j]=new; fs[f]=t[:k]+'\n'.join(L)+t[e:]; return
def tr(i,a,b):
    for f,t in fs.items():
        m=re.search(r'^@'+i+r' \|\| (.*?) \|\| (.*?) \|\| (.*)$',t,re.M)
        if m: assert a in m[2],(i,a); H(i,m[2].replace(a,b)); return
def split():
    for f,x in fs.items():
        o=[]
        for l in x.split('\n'):
            o+= [l] if (l.startswith('@') or '|' in l or not l.strip()) else l.split()
        fs[f]='\n'.join(o)
split()
def blk(i,start,n,new):
    "n lines from the one that starts so become the lines new"
    for f,t in fs.items():
        k=t.find('@'+i+' ')
        if k>=0:
            e=t.find('\n@ex',k); e=len(t) if e<0 else e+1
            L=t[k:e].split('\n'); j=next(m for m,l in enumerate(L) if l.startswith(start)); L[j:j+n]=new
            fs[f]=t[:k]+'\n'.join(L)+t[e:]; return
def nxt(i,a,b,c):
    "the line a… just before the line that starts b becomes c"
    for f,t in fs.items():
        k=t.find('@'+i+' ')
        if k>=0:
            e=t.find('\n@ex',k); e=len(t) if e<0 else e+1
            L=t[k:e].split('\n'); j=next(n for n in range(len(L)-1) if re.split(r'[| ।]',L[n])[0]==a and L[n+1].startswith(b)); L[j]=c
            fs[f]=t[:k]+'\n'.join(L)+t[e:]; return

def sm(i,word,after,**k):
    "change the gloss/codes of the first line for word at or after the line starting `after`"
    for f,t in fs.items():
        a=t.find('@'+i+' ')
        if a>=0:
            e=t.find('\n@ex',a); e=len(t) if e<0 else e+1
            L=t[a:e].split('\n'); s=next(n for n,l in enumerate(L) if n and l.startswith(after)) if after else 1
            j=next(n for n in range(s,len(L)) if re.split(r'[|।, ]',L[n])[0]==word)
            if 'line' in k: L[j]=k['line']
            else:
                p=L[j].split('|'); assert len(p)>3,(i,L[j]); p[2]=k['g']; L[j]='|'.join(p)
            fs[f]=t[:a]+'\n'.join(L)+t[e:]; return
    raise Exception(i)
def before(i,word,nxtw,line):
    for f,t in fs.items():
        a=t.find('@'+i+' ')
        if a>=0:
            e=t.find('\n@ex',a); e=len(t) if e<0 else e+1
            L=t[a:e].split('\n'); w=lambda l: re.split(r'[|।, ]',l)[0]
            j=next(n for n in range(1,len(L)-1) if w(L[n])==word and nxtw in (w(L[n+1]),w(L[min(n+2,len(L)-1)]))); L[j]=line
            fs[f]=t[:a]+'\n'.join(L)+t[e:]; return
T='तम्|तद्|that|pron goal A s m'
IT='सः|तद्|it|pron k N s m'
before('ex1418','तम्','परिघम्','तम्|तद्|that|pron o A s m')
before('ex1444','तम्','बाणम्','तम्|तद्|that|pron o A s m')
before('ex1445','तम्','बाणम्','तम्|तद्|that|pron o A s m')
for _ in range(2):
    for f,t in list(fs.items()):
        a=t.find('@ex1445 ')
        if a>=0:
            e=t.find('\n@ex',a); e=len(t) if e<0 else e+1; fs[f]=t[:a]+re.sub(r'^सः$|^सः\|तद्\|he\|.*$',IT,t[a:e],flags=re.M)+t[e:]
before('ex1459','सा','अपि','सा|तद्|it|pron k N s f')
sm('ex1439','तत्','',line='तत्|तद्|it|pron k N s n')
before('ex1443','सः','अगस्त्येन','सः|तद्|it|pron o N s m N:कर्मन्:what_was_given')
before('ex1451','पुत्रम्','च','पुत्रम्|पुत्र|the son|o A s m')
sm('ex1451','अष्टमात्','',line='अष्टमात्|अष्टम|from the eighth|src Ab s m')
sm('ex1419','बालः','',line='बालः|बाल|a boy|adj1 N s m')
sm('ex1419','अग्निः','वर्धमानः',line='अग्निः|अग्नि|a fire|o N s m N:कर्मन्:what_is_not_to_be_disregarded')
sm('ex1419','इच्छामि','',line='इच्छामि।|इष्|I want|लट् 1 s P तुदादि')
tr('ex1419','"This is a boy, and he fights like a hero.','"This boy fights like a hero.')
tr('ex1421','his ministers sat around him','his ministers stood around him')
sm('ex1421','भवेत्','',line='भवेत्|भू|would be|विधिलिङ् 3 s P भ्वादि')
sm('ex1421','तिष्ठेत्','',g='should stand')
H('ex1421',ex=[('हनूमान् says all this of his enemy in the poem too.','हनूमान् thinks all this of his enemy in the poem too.')])
sm('ex1427','अग्निः','',line='अग्नीन्|अग्नि|fires|o A p m')
tr('ex1427','arrows that burned like fire.','arrows that burned like fires.')
H('ex1427',ex=[('लक्ष्मणः stops his brother\'s hand in the poem too, and says मा मा, "do not, do not".','In the text that the old commentators read, लक्ष्मणः takes hold of the bow and says मा मा, "do not, do not".')])
sm('ex1428','अधारयत्','',line='अधारयत्,|धृ|wore|लङ् caus 3 s P भ्वादि')
sm('ex1429','धारयिष्यामि','',line='धारयिष्यामि|धृ|I shall hold up|लृट् caus 1 s P भ्वादि')
H('ex1434',ex=[('is to ask that the curse should have an end.','is to ask that a time be fixed for his sleeping and his waking.')])
sm('ex1440','तव','अयम्',line='तुभ्यम्|युष्मद्|to you|pron r D s')
H('ex1440',head='the Thousand-eyed One has given you this chariot: सहस्राक्षेण अयम् रथः तुभ्यम् दत्तः')
tr('ex1444','the fame of the enemy taken away','the fame of their enemies taken away')
H('ex1446',ex=[('विभीषणः, who had gone over to रामः, weeps for the brother he left.','In the text that the old commentators read, विभीषणः, who had gone over to रामः, weeps for the brother he left.')])
sm('ex1448','रामेण','',g='from Rāma')
sm('ex1450','अस्याः','',line='अस्याः|इदम्|from her|pron fear Ab s f')
sm('ex1453','द्वाराणि','',line='द्वाराणि|द्वार|the doors|o N p n N:कर्मन्:what_was_opened')
H('ex1463',ex=[('दुस् before an affix is "hard to": दुस्त्यजः, as दुर्लभः is "hard to get".','दुस् before a root, with the affix अ after it, is "hard to": दुस्त्यजः, as दुर्लभः is "hard to get".')])
sm('ex1465','बालः','',line='बालः|बाल|a boy|k N s m')
for i in ('ex1418','ex1419','ex1440'): sm(i,'अहन्','',line='अहन्।|हन्|killed|लङ् 3 s P अदादि')

save()
