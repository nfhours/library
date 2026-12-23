#!/usr/bin/env python3
"""Комплекты для этапа 4б: python3 tools/prep_attrs.py ~/Projects/ripa-1603 bNN …
_work/attrs/bNN/pK.md — статьи порции (итальянский и три перевода по абзацам), pK_1677.md — attrs пары из Рипы 1677,
_work/attrs/vocab.txt — словарь мотивов одной строкой на мотив. Статьи, у которых уже есть attrs/<id>.json, пропускаются."""
import json, os, re, sys
T = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); L = os.path.abspath(os.path.join(T, "..", "..", ".."))
W = os.path.join(T, "..", "_work", "attrs")
E = {e["id"]: e for e in json.load(open(os.path.join(os.path.expanduser(sys.argv[1]), "entries.json"), encoding="utf-8"))["items"]}
R = json.load(open(L + "/books/iconologie/entries.json", encoding="utf-8")); R = {e["id"]: e for e in (R["items"] if isinstance(R, dict) else R)}
B = {}
for m, a in json.load(open(L + "/books/_motifs/motifs_ripa1677.json", encoding="utf-8"))["bindings"].items():
    for x in a: B.setdefault(x, []).append(m)
P = {}
for ln in open(T + "/../_text/titles_1603.tsv", encoding="utf-8"):
    f = ln.rstrip("\n").split("|")
    if not ln.startswith("#") and len(f) > 2 and f[1] == "=": P[f[0]] = f[2]
os.makedirs(W, exist_ok=True)
V = json.load(open(L + "/books/_motifs/motifs_vocab.json", encoding="utf-8")); cat = {}
for m in V["motifs"]:
    s = f"{m['id']} = {m['ru']} | {m['en']}" + (f" < {m['parent']}" if m["parent"] else "")
    y = m.get("syn") or {}; y = "; ".join((y.get("ru") or []) + (y.get("en") or []))
    cat.setdefault(m["category"], []).append(s + (f"  ({y})" if y else ""))
open(W + "/vocab.txt", "w", encoding="utf-8").write("\n".join(f"## {c}\n" + "\n".join(a) for c, a in cat.items()) + "\n")
clean = lambda s: re.sub(r"\s?\[\?\d*\]", "", s)
for b in json.load(open(T + "/batches.json")):
    if b["batch"] not in sys.argv[2:]: continue
    D = os.path.join(W, b["batch"]); os.makedirs(D, exist_ok=True)
    for k, ids in enumerate(b["portions"], 1):
        ids = [i for i in ids if not os.path.exists(f"{T}/attrs/{i}.json")]
        if not ids: continue
        o, c = [], []
        for i in ids:
            e = E[i]; o.append(f"\n===== {i} | {e['title']} | {e['ru']} | {e['en']} | {e['name_fr']}" + (f" | скан {e['scan']}" if e.get("scan") else ""))
            for n in range(len(e["text_it"])):
                o.append(f"[{n+1}] IT {e['text_it'][n]}\n    RU {clean(e['text_ru'][n])}\n    EN {clean(e['text_en'][n])}\n    FR {clean(e['text_fr'][n])}")
            q = [f"[{n+1}] {e['qm_ru'][m]}" for n, t in enumerate(e["text_ru"]) for m in re.findall(r"\[\?(\d+)\]", t)]
            if q: o.append("УЖЕ ОТМЕЧЕНО КАК СОМНИТЕЛЬНОЕ (пояснения у текста, в textfix не повторять):\n" + "\n".join(q))
            p = P.get(i)
            if p in R: c.append(f"===== {i} -> 1677 {p}: мотивы {', '.join(B.get(p, [])) or '—'}\n" + "\n".join(f"- {a['what']} => {a['meaning']}" for a in R[p].get("attrs") or []))
        open(f"{D}/p{k}.md", "w", encoding="utf-8").write("\n".join(o) + "\n"); open(f"{D}/p{k}_1677.md", "w", encoding="utf-8").write("\n".join(c) + "\n")
        print(b["batch"], f"p{k}", len(ids), "статей,", len("\n".join(o)), "знаков, пар 1677:", len(c))
