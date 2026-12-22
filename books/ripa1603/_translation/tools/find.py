#!/usr/bin/env python3
# find.py PAGE "phrase" -> y-координаты строк OCR (H), где встречаются слова фразы (>=5 букв)
import sys, csv, re, collections
pg, ph = sys.argv[1], sys.argv[2]
rows=[r for r in csv.reader(open('/private/tmp/claude-501/s/622516674038/scratchpad/sf/ocrH/'+pg+'.tsv',encoding='utf-8'),delimiter='\t') if len(r)>=12 and r[0]=='5']
norm=lambda s: re.sub(r'[^a-z]','',s.lower().replace('ſ','s').replace('f','s'))
ws=[norm(w) for w in ph.split() if len(norm(w))>=5]
c=collections.Counter()
for r in rows:
    t=norm(r[11])
    for w in ws:
        if w and (w in t or t in w and len(t)>=5): c[int(r[7])//40*40]+=1
print(pg, c.most_common(3))
