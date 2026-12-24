#!/usr/bin/env python3
"""Baut www/eans/groessen.txt: Produktname + Marke -> Packungsgröße (m = ml, *n = Häufigkeit), aus der mitgelieferten Barcode-Liste (Open Food Facts, ODbL).
Die App gleicht damit Bon-Namen ab. Aufruf im Projektordner: python3 tools/groessen.py"""
import json,glob,re,collections
def norm(s):
    s=s.lower().replace('ä','ae').replace('ö','oe').replace('ü','ue').replace('ß','ss')
    s=re.sub('[éèêë]','e',re.sub('[àáâ]','a',s));s=re.sub(r"[’'´`]",'',s)
    s=re.sub(r'\b\d+([.,]\d+)?\s*(kg|g|gr|ml|cl|l|liter|stueck|stk|er|x)\b',' ',s)
    return re.sub(r'\s+',' ',re.sub(r'[^a-z0-9% ]+',' ',s)).strip()
Z=collections.Counter()
for f in glob.glob('www/eans/[0-9][0-9].json'):
    for ean,v in json.load(open(f,encoding='utf-8')).items():
        a,u,ing=v[2],v[3],(v[4] if len(v)>4 else '') or ''
        if not a:continue
        if u in('kg','l'):a*=1000;u={'kg':'g','l':'ml'}[u]
        if u not in('g','ml') or not 5<=a<=6000 or ing=='nonfood':continue
        n=norm(v[0]);b=norm(v[1] or '')
        if len(n)<3 or len(n)>60:continue
        if b and n.startswith(b+' '):n=n[len(b)+1:]
        Z[(b[:28],n,round(a),u,ing)]+=2 if ean[:2] in('40','41','42','43','44') or len(ean)==8 else 1
# je Marke und Name nur die häufigsten zwei Größen; Exoten ohne deutschen Strichcode und ohne Zutat weglassen
G=collections.defaultdict(list)
for (b,n,a,u,i),c in Z.items():
    if c>1 or i:G[(b,n)].append((c,a,u,i))
M=collections.defaultdict(list)
for (b,n),L in G.items():
    L.sort(reverse=True);i=next((x[3] for x in L if x[3]),'')
    M[b].append(n+'|'+i+'|'+','.join(f'{a}{"" if u=="g" else "m"}'+(f'*{c}' if c>2 else '') for c,a,u,_ in L[:2]))
with open('www/eans/groessen.txt','w',encoding='utf-8') as f:
    for b in sorted(M):f.write('#'+b+'\n'+'\n'.join(sorted(M[b]))+'\n')
print(sum(map(len,M.values())),'Produkte,',len(M),'Marken')
