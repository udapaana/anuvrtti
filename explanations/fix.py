import re
fx={
'ex607':('यमः first grants सावित्री a hundred sons by सत्यवान्, and she answers that','यमः grants सावित्री a hundred sons by सत्यवान्, and she then answers that','"first" could be read as the first of the boons; it is the fourth'),
'ex653':('until one that is a sage under a curse says to him अहिंसा','until one of them proves to be a sage under a curse, who says to him अहिंसा','the sage says it after he has his own form back, not as a snake'),
'ex1300':("The first words are nearly the poem's own, रामः विग्रहवान् धर्मः, and","The words रामः विग्रहवान् धर्मः are the poem's own, and",'the words are the poem\'s own, not nearly so'),
'ex1305':('the minds even of men are clouded','even the minds of men are clouded','अपि goes with धियः, not with पुंसाम्'),
'ex1331':('In many copies','In some copies','"many" is not shown'),
'ex1334':('stands in many copies','stands in some copies','"many" is not shown'),
'ex1345':('has this word in its name','has the word अभिज्ञानम् in its name','"this word" had nothing near it to refer to'),
'ex893':('wrote a whole book, the अभयप्रदानसारः, on this promise to विभीषणः','wrote a book, the अभयप्रदानसारः, on the refuge that रामः gave to विभीषणः','the book is on the whole episode, not on this verse alone'),
}
done=set()
for i in range(11,32):
    p=f'c{i}.txt'; t=open(p).read(); w=[]
    for id in re.findall(r'## (\S+)',t):
        if id in fx:
            a,b,why=fx[id]; assert t.count(a)==1,id
            t=t.replace(a,b); done.add(id); w.append(f'{id} | corrected | {why}')
        else: w.append(f'{id} | kept')
    open(p,'w').write(t); open(f'w{i}.txt','w').write(''.join(x+'\n' for x in w))
    for id,x in re.findall(r'## (\S+)\n(.*)',t):
        n=len(re.findall(r'[.?!]["”]?(?=\s|$)',x))
        if n>4: print('LONG',id,n,x)
assert done==set(fx)
