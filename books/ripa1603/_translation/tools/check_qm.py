#!/usr/bin/env python3
"""Пометы [?N]: в каждом абзаце одинаковое число помет на RU/EN/FR, пояснения qm_* есть у каждой, номера 1..N подряд,
и пояснения с одним номером — об одном итальянском слове (по цитате в начале пояснения).

    python3 tools/check_qm.py ~/Projects/ripa-1603      (после build_ripa1603.py site); код выхода 1 — есть расхождения
"""
import difflib, json, os, re, sys
LG = ("ru", "en", "fr")


def quote(s):
    s = (s or "").replace("\xa0", " ")
    m = re.match(r"\s*[«“\"]\s*(.+?)\s*[»”\"]", s)
    return re.sub(r"[^a-zàèéìòùſ]", "", (m[1] if m else s).lower())


def alike(a, b): return a in b or b in a or difflib.SequenceMatcher(None, a, b).ratio() > .45


bad = n = 0
for i in json.load(open(os.path.join(os.path.expanduser(sys.argv[1]), "entries.json"), encoding="utf-8"))["items"]:
    T = {l: i.get("text_" + l) or [] for l in LG}
    for l in LG:
        nums = re.findall(r"\[\?(\d+)\]", "\n".join(T[l])); q = i.get("qm_" + l) or {}
        if nums != [str(k + 1) for k in range(len(nums))] or sorted(q, key=int) != nums: print(i["id"], l, "номера/пояснения", nums, sorted(q)); bad += 1
    if len({len(T[l]) for l in LG}) > 1: print(i["id"], "разное число абзацев"); bad += 1
    for k in range(min(len(T[l]) for l in LG)):
        m = {l: re.findall(r"\[\?(\d+)\]", T[l][k]) for l in LG}; n += len(m["ru"])
        if not m["ru"] == m["en"] == m["fr"]: print(i["id"], "абзац", k + 1, m); bad += 1; continue
        for j in m["ru"]:
            Q = [quote((i.get("qm_" + l) or {}).get(j)) for l in LG]
            if not (alike(Q[0], Q[1]) and alike(Q[0], Q[2])): print(i["id"], "абзац", k + 1, j, "разные слова:", Q); bad += 1
print("помет", n, "| расхождений", bad)
sys.exit(1 if bad else 0)
