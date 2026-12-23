#!/usr/bin/env python3
# distribute_extra.py FILE [--dry] [--post] — строки «<lang> <id> было => стало || почему» раскладываются
# в _work/enfr/bNN/pK/extra_<lang>.txt той порции, где статья (по ids.txt); повторы не дописываются.
# --post: в pK/post_<lang>.txt (правки по итоговому тексту, после owner3b; см. post_fix.py).
import sys, os, glob, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = os.path.join(os.path.dirname(ROOT), "_work", "enfr")
where = {}
for f in glob.glob(os.path.join(W, "b*", "p*", "ids.txt")):
    for i in open(f).read().split(): where[i] = os.path.dirname(f)
dry = "--dry" in sys.argv
n = {}
for ln in open(sys.argv[1], encoding="utf-8"):
    ln = ln.rstrip("\n")
    m = re.match(r"^(en|fr) (r\d+[ab]?) (.+)$", ln)
    if not m: continue
    lg, aid, rest = m.groups()
    pd = where.get(aid)
    if not pd: print("нет порции", aid); continue
    ef = os.path.join(pd, ("post_" if "--post" in sys.argv else "extra_") + lg + ".txt")
    line = aid + " " + rest
    have = open(ef, encoding="utf-8").read().split("\n") if os.path.exists(ef) else []
    if line in have: continue
    if not dry:
        with open(ef, "a", encoding="utf-8") as o: o.write(line + "\n")
    b = os.path.basename(os.path.dirname(pd)); n[b] = n.get(b, 0) + 1
print(n)
