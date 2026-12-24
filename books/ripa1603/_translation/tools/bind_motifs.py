#!/usr/bin/env python3
"""Привязки мотивов Рипы 1603 для страницы «Мотивы»: поле motifs статей (entries.json в ripa-1603) -> books/_motifs/motifs_ripa1603.json.

    python3 books/ripa1603/_translation/tools/bind_motifs.py ~/Projects/ripa-1603

bindings — статьи с гравюрой: страница «Мотивы» ищет гравюры, её числа и сетка — по ним.
textOnly — статьи без гравюры: только для блока «Мотивы» в самой статье (app.js, motLoad)."""
import json, os, sys
L = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", ".."))
items = json.load(open(os.path.join(os.path.expanduser(sys.argv[1]), "entries.json"), encoding="utf-8"))["items"]
V = [m["id"] for m in json.load(open(L + "/books/_motifs/motifs_vocab.json", encoding="utf-8"))["motifs"]]
B, T = {}, {}
for e in items:
    for m in e.get("motifs") or []:
        assert m in V, (e["id"], m); (B if e.get("img") else T).setdefault(m, []).append(e["id"])
o = lambda d: {m: d[m] for m in V if m in d}
json.dump({"book": "ripa1603", "source": "ripa-1603/entries.json, поле motifs статей", "bindings": o(B), "textOnly": o(T)},
          open(L + "/books/_motifs/motifs_ripa1603.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
n = lambda d: (len(d), sum(map(len, d.values())), len({a for v in d.values() for a in v}))
print("с гравюрой: мотивов %d, привязок %d, статей %d" % n(B), "| без гравюры: мотивов %d, привязок %d, статей %d" % n(T))
