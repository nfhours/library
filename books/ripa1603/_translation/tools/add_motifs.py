#!/usr/bin/env python3
"""Новые мотивы motifs_new.tsv -> общий словарь books/_motifs/motifs_vocab.json: только добавление в конец списка.
Прежние записи не меняются (проверяется); у нового мотива указан parent, а список children прежнего родителя
не трогается: сайт (app.js, motBuild) строит вложенность по parent.   python3 tools/add_motifs.py [--check]
--accept bNN [-id …] — сначала дописать в motifs_new.tsv предложения партии (_work/attrs/bNN/pend.json), кроме -id: те в motifs_alias.tsv как отклонённые."""
import json, os, sys
T = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(T, "..", "..", "_motifs", "motifs_vocab.json")
if "--accept" in sys.argv:
    k = sys.argv.index("--accept"); b, no = sys.argv[k + 1], {x[1:] for x in sys.argv[k + 2:] if x.startswith("-")}
    P = json.load(open(os.path.join(T, "..", "_work", "attrs", b, "pend.json"), encoding="utf-8")); no &= set(P)
    with open(os.path.join(T, "motifs_new.tsv"), "a", encoding="utf-8") as o:
        for i, q in P.items():
            if i not in no:
                y = q.get("syn") or {}; o.write("|".join([i, q["ru"], q["en"], q["fr"], q["category"], q.get("parent") or ""] + [";".join(y.get(l) or []) for l in ("ru", "en", "fr")] + [q["art"]]) + "\n")
    with open(os.path.join(T, "motifs_alias.tsv"), "a", encoding="utf-8") as o:
        for i in sorted(no): o.write(f"{i}|-  # {P[i]['art']}\n")
raw = open(V, encoding="utf-8").read()
if "--rebuild" in sys.argv:   # словарь заново: версия origin/main + весь motifs_new.tsv (после правки или удаления строк tsv)
    import subprocess
    raw = subprocess.run(["git", "-C", T, "show", "origin/main:books/_motifs/motifs_vocab.json"], capture_output=True, text=True, check=True).stdout
d = json.loads(raw); old = json.dumps(d["motifs"], ensure_ascii=False)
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
        if (l, x.lower()) in names: print(f"внимание, {i}: «{x}» уже есть у {names[(l, x.lower())]}")
        names[(l, x.lower())] = i
    m = {"id": i, "ru": ru, "en": en, "fr": fr, "category": cat, "parent": par or None, "children": []}
    syn = {l: [x for x in s.split(";") if x and (l, x.lower()) not in names] for l, s in (("ru", sr), ("en", se), ("fr", sf)) if s}
    syn = {l: a for l, a in syn.items() if a}
    if syn: m["syn"] = syn
    by[i] = m; add.append(m)
    if par in {a["id"] for a in add}: by[par]["children"].append(i)
d["motifs"] += add
assert json.dumps(d["motifs"][:n0], ensure_ascii=False) == old
if add and "--check" not in sys.argv: open(V, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, indent=1) + raw[len(raw.rstrip("\n")):])
print("в словаре", len(d["motifs"]), "| добавлено", len(add), " ".join(m["id"] for m in add))
