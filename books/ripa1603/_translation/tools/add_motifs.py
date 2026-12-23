#!/usr/bin/env python3
"""Новые мотивы motifs_new.tsv -> общий словарь books/_motifs/motifs_vocab.json: только добавление в конец списка.
Прежние записи не меняются (проверяется); у нового мотива указан parent, а список children прежнего родителя
не трогается: сайт (app.js, motBuild) строит вложенность по parent.   python3 tools/add_motifs.py [--check]"""
import json, os, sys
T = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(T, "..", "..", "_motifs", "motifs_vocab.json")
raw = open(V, encoding="utf-8").read(); d = json.loads(raw); old = json.dumps(d["motifs"], ensure_ascii=False)
n0 = len(d["motifs"]); by = {m["id"]: m for m in d["motifs"]}; names = {}
for m in d["motifs"]:
    for l in ("ru", "en", "fr"): names.setdefault((l, m[l].lower()), m["id"])
    for l, a in (m.get("syn") or {}).items():
        for x in a: names.setdefault((l, x.lower()), m["id"])
add = []
for ln in open(os.path.join(T, "motifs_new.tsv"), encoding="utf-8"):
    if ln.startswith("#") or not ln.strip(): continue
    f = ln.rstrip("\n").split("|"); assert len(f) == 10, ln
    i, ru, en, fr, cat, par, sr, se, sf, art = f
    if i in by: continue
    assert cat in d["categories"], ln
    assert not par or par in by, "нет родителя: " + ln
    for l, x in (("ru", ru), ("en", en), ("fr", fr)):
        if (l, x.lower()) in names: sys.exit(f"{i}: «{x}» уже есть у {names[(l, x.lower())]}")
        names[(l, x.lower())] = i
    m = {"id": i, "ru": ru, "en": en, "fr": fr, "category": cat, "parent": par or None, "children": []}
    syn = {l: [x for x in s.split(";") if x] for l, s in (("ru", sr), ("en", se), ("fr", sf)) if s}
    if syn: m["syn"] = syn
    by[i] = m; add.append(m)
    if par in {a["id"] for a in add}: by[par]["children"].append(i)
d["motifs"] += add
assert json.dumps(d["motifs"][:n0], ensure_ascii=False) == old
if add and "--check" not in sys.argv: open(V, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, indent=1) + raw[len(raw.rstrip("\n")):])
print("в словаре", len(d["motifs"]), "| добавлено", len(add), " ".join(m["id"] for m in add))
