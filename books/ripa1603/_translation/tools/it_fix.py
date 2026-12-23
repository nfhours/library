#!/usr/bin/env python3
"""Опечатка расшифровки итальянского: it_fix.py ~/Projects/ripa-1603 <скан NNNN> <id> <было> <стало> "<почему>"
Правит _text/pages/NNNN.md, TEXT_reading.md, TEXT_diplomatic.md и text_it / text_it_dipl статьи; журнал review/attrs-text-fixes.md."""
import json, os, sys
T = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); X = os.path.join(T, "..", "_text"); repo, sc, i, o, n, why = sys.argv[1:7]; repo = os.path.expanduser(repo)
rd = lambda p: open(p, encoding="utf-8").read()
def wr(p, s): open(p, "w", encoding="utf-8").write(s)
p = f"{X}/pages/{sc}.md"; t = rd(p); L = [l for l in t.split("\n") if o in l]; assert len(L) == 1 and L[0].count(o) == 1, L
new = L[0].replace(o, n); wr(p, t.replace(L[0], new))
for f in ("TEXT_reading.md", "TEXT_diplomatic.md"):
    s = rd(f"{X}/{f}"); c = s.count(L[0]); print(f, c)
    if c == 1: wr(f"{X}/{f}", s.replace(L[0], new))
raw = rd(repo + "/entries.json"); d = json.loads(raw); e = [x for x in d["items"] if x["id"] == i][0]; par = "?"
for k in ("text_it", "text_it_dipl"):
    h = [j for j, a in enumerate(e[k]) if o in a]; assert len(h) == 1 and e[k][h[0]].count(o) == 1, (k, h); e[k][h[0]] = e[k][h[0]].replace(o, n); par = h[0] + 1 if k == "text_it" else par
wr(repo + "/entries.json", json.dumps(d, ensure_ascii=False, indent=1) + raw[len(raw.rstrip("\n")):])
open(T + "/review/attrs-text-fixes.md", "a", encoding="utf-8").write(f"| скан {sc} | {i} | it [{par}] | {o} | {n} | {why} | внесено |\n"); print("ok", i, par)
