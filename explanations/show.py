import re,sys
for i in range(int(sys.argv[1]),int(sys.argv[2])):
    k=open(f'k{i}.txt').read(); v=open(f'v{i}.txt').read().splitlines(); c=open(f'c{i}.txt').read()
    print('=====',i)
    ids=re.findall(r'## (\S+)\n(.*)',c)
    for id,t in ids:
        s=re.search(r'## '+id+r'\n(.*?)(?=\n## |\Z)',k,re.S).group(1).strip()
        now=s.split('\nNOW ')[1].strip()
        print('##',id); print(s.split('\nOLD')[0].replace('\n','\n '))
        print('PREFIX-OK' if t.startswith(now) else 'NOW '+now)
        print('ADD ' +(t[len(now):] if t.startswith(now) else 'FULL '+t))
        for x in v:
            if x.startswith(id+' '): print(' V',x)
    for x in v:
        if x.split(' ')[0] not in [a for a,_ in ids]: print('V-other',x)
