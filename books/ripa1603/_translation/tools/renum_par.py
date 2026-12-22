import re,sys
for f in sys.argv[1:]:
    t=open(f,encoding='utf-8').read(); n=[0]
    def r(m): n[0]+=1; return '['+str(n[0])+'] '
    head,sep,rest=t.partition('\n## Сомнительные места')
    head=re.sub(r'(?m)^\[\d+\] ',r,head); open(f,'w',encoding='utf-8').write(head+sep+rest); print(f,n[0])
