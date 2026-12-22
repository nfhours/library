#!/usr/bin/env python3
# crop.py out.jpg PAGE:word[:n] ...  -> склеивает строки снимка H, где OCR нашёл слово (подстрока, без регистра); n — номер совпадения
import sys, glob, csv
from PIL import Image
SF='/private/tmp/claude-501/s/622516674038/scratchpad/sf/ocrH/'
H='/Users/andreystepin/Projects/photos/ripa1603/H/'
out=sys.argv[1]; parts=[]
for spec in sys.argv[2:]:
    pg,w,*n=spec.split(':'); n=int(n[0]) if n else 0
    rows=[r for r in csv.reader(open(SF+pg+'.tsv',encoding='utf-8'),delimiter='\t') if len(r)>=12 and r[0]=='5']
    hits=[r for r in rows if w.lower() in r[11].lower()]
    if not hits: print('нет', spec); continue
    r=hits[min(n,len(hits)-1)]; y=int(r[7]); h=int(r[9])
    im=Image.open(glob.glob(H+pg+'_*')[0]); parts.append(im.crop((40,max(0,y-h-25),im.width-40,y+2*h+25)))
    print(spec, 'совпадений', len(hits))
W=max(p.width for p in parts); o=Image.new('RGB',(W,sum(p.height for p in parts)),'white'); y=0
for p in parts: o.paste(p,(0,y)); y+=p.height
o.save(out)
