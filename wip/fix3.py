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
nxt('ex1469','पुत्रम्','न','पुत्रम्|पुत्र|son|o A s m')
tr('ex1468','went to their death','died')
tr('ex1471','water of the river was small','water of the river was low'); tr('ex1471','Accept this hero, and take him home','Take this hero home')
H('ex1474',ex=[('भी, "fear"','भी, "to fear"')])
ln('ex1475','अकरोत्','अकरोत्।|कृ|gave|लङ् 3 s P तनादि')
ln('ex1474','अपि','अपि|अपि|even|ind:"even" निपात')
tr('ex1477','Enemies had taken','An enemy had taken'); tr('ex1477','I shall not choose','I do not choose')
ln('ex1477','शत्रुभिः','शत्रुणा|शत्रु|by an enemy|k I s m N:कर्तृ:the_doer,_in_the_तृतीया')
H('ex1478',head='today is that day: अद्य सः दिवसः'); nxt('ex1478','सः','दिवसः','सः|तद्|that|pron k N s m')
tr('ex1479','He laid his head in Sāvitrī\'s lap and slept','Sāvitrī laid his head in her lap, and he slept')
H('ex1480',ex=[('The उपनिषदः too speak of a person the size of a thumb who lives in the heart.','In the उपनिषदः too there is a person the size of a thumb, who lives in the heart.')])
H('ex1483',tr='In the forest the Pāṇḍavas, tormented by thirst, sat down under a tree. Nakula climbed the tree and said, "There is water there." Yudhiṣṭhira sent him to that water. When he wished to drink the water, a voice was heard from the sky: "Do nothing rash. Answer my questions, and then drink."',ex='साहसम् is a rash deed, from सहस्, "force". The voice in the poem says मा साहसम् to one brother after another.')
tr('ex1485','On the bank of the lake he saw','In the lake he saw'); tr('ex1485','I prevented your brothers, but they wished','Though I held them back, your brothers wished')
nxt('ex1485','अपि','तव','अपि|अपि|though|ind:"though", after a participle निपात')
H('ex1486',ex=[('The question and the answers are a verse of the poem in plainer order.','The questions are one verse of the poem and the answers another, here in plainer order. The poem has a fourth question: what is more plentiful than grass? The answer is चिन्ता, worry.')])
H('ex1488',ex=[('This is the most often quoted of the questions. ','This question and its answer are often quoted. ')])
H('ex1490',ex=[('The fourth book of the poem is this year.','Each of them has another name and another dress, and so युधिष्ठिरः, a क्षत्रियः, passes for a ब्राह्मणः. The fourth book of the poem is this year.')])
blk('ex1479','सः',6,['सावित्री|सावित्री|Sāvitrī|k N s f','अङ्के|अङ्क|in her lap|l L s m','तस्य','शिरः|शिरस्|head|o A s n','न्यदधात्,|धा|laid|pre:नि लङ् 3 s P जुहोत्यादि','सः','च','अस्वपत्।|स्वप्|slept|लङ् 3 s P अदादि'])
blk('ex1483','दूरे',3,['तत्र','तोयम्|तोय|water|k N s n','अस्ति|अस्|is|लट् 3 s P अदादि','इति','अवदत्।'])
blk('ex1485','सरसः',2,['सरसि|सरस्|in the lake|l L s n'])
for n in range(1): 
    f=next(f for f,t in fs.items() if '@ex1487 ' in t); t=fs[f]; k=t.find('@ex1487 '); e=t.find('\n@ex',k); s=t[k:e]
    s=re.sub(r'^भवति(।?)$',r'भवति\1|भू|becomes|लट् 3 s P भ्वादि',s,flags=re.M)
    s=s.replace('\nकिम्|','\nयक्षः|यक्ष|the yakṣa|k N s m\nअपृच्छत्|प्रच्छ्|asked|लङ् 3 s P तुदादि\n—\nकिम्|',1).replace('\nमानम्|','\nयुधिष्ठिरः\nअवदत्\n—\nमानम्|',1)
    fs[f]=t[:k]+s+t[e:]
H('ex1487',tr='The yakṣa asked, "When he has given up what does a man become dear?" Yudhiṣṭhira said, "When he has given up pride he becomes dear. When he has given up anger he does not grieve. When he has given up desire he becomes rich. When he has given up greed he becomes happy."')
save()
