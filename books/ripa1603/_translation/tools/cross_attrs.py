#!/usr/bin/env python3
"""Сквозная проверка attrs (этап 4б).
  cross_attrs.py dump N bNN …      -> _work/attrs/crossN.md: what на трёх языках и мотивы статей партий; список расхождений «предмет назван, мотива нет»
  cross_attrs.py apply N ~/Projects/ripa-1603  -> правки _work/attrs/crossN_review.json в attrs/<id>.json и entries.json, журнал review/attrs-cross.md
Формат правок: [{"id", "edits": [{"v","k","old","new","why"}], "motifs_add": [], "motifs_del": [], "why_motifs": ""}]"""
import json, os, re, subprocess, sys
T = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W = os.path.join(T, "..", "_work", "attrs")
V = json.load(open(os.path.join(T, "..", "..", "_motifs", "motifs_vocab.json"), encoding="utf-8"))["motifs"]; by = {m["id"]: m for m in V}
rd = lambda i: json.load(open(f"{T}/attrs/{i}.json", encoding="utf-8")); pl = lambda s: s.replace(" ", " ")
nb = lambda s: re.sub(r" ([;:!?»])", " \\1", pl(s)).replace("« ", "« ")
n = sys.argv[2]
if sys.argv[1] == "dump":
    ids = [i for b in json.load(open(T + "/batches.json")) if b["batch"] in sys.argv[3:] for i in b["ids"]]; o, miss = [], []
    stem = lambda w: w[:max(4, len(w) - 2)] if len(w) > 4 else w
    idx = [(m["id"], [re.compile(r"\b" + r"\w*\s+(?:\w+\s+)?".join(re.escape(stem(w)) for w in re.findall(r"\w+", nm)) + (r"" if len(nm) > 4 else r"\w{0,2}\b"), re.I) for nm in [m["en"]] + (m.get("syn") or {}).get("en", [])]) for m in V if m["category"] != "поза и жест"]
    for i in ids:
        a = rd(i)
        if a.get("none"): continue
        o.append(f"\n== {i} | мотивы: {', '.join(a['motifs']) or '—'}")
        for k, v in enumerate(a["attrs"], 1): o.append(f"{k}. {v['what']}\n   EN {v['what_en']}\n   FR {pl(v['what_frtrans'])}")
        en = " ".join(v["what_en"] for v in a["attrs"]); have = set(a["motifs"]); up = {by[m]["parent"] for m in have} | {c["id"] for c in V if c["parent"] in have}
        m = [x for x, rx in idx if x not in have and x not in up and any(r.search(en) for r in rx)]
        if m: miss.append(f"{i}: {', '.join(m)}")
    open(f"{W}/cross{n}.md", "w", encoding="utf-8").write("# Названо в what_en, но не привязано (грубый поиск по словам, много ложных)\n" + "\n".join(miss) + "\n\n# Статьи\n" + "\n".join(o) + "\n")
    print("статей", len(ids), "знаков", os.path.getsize(f"{W}/cross{n}.md"), "| строк расхождений", len(miss))
else:
    J, bad, ch = [f"\n# Сквозная проверка {n}\n", "| статья | вариант, поле | было | стало | почему |", "|---|---|---|---|---|"], 0, []
    for r in json.load(open(f"{W}/cross{n}_review.json", encoding="utf-8")):
        a = rd(r["id"]); 
        for e in r.get("edits") or []:
            x = a["attrs"][e["v"] - 1]; t = pl(x[e["k"]]); old, new = pl(e["old"]), pl(e["new"])
            if t.count(old) != 1: print("ПРАВКА", t.count(old), r["id"], e); bad += 1; continue
            t = t.replace(old, new); x[e["k"]] = nb(t) if e["k"].endswith("frtrans") else t
            J.append(f"| {r['id']} | {e['v']} {e['k']} | {old} | {new} | {e.get('why', '')} |")
        mo = [m for m in a["motifs"] if m not in (r.get("motifs_del") or [])]
        for m in r.get("motifs_add") or []:
            if m not in by: print("НЕТ МОТИВА", r["id"], m); bad += 1
            elif m not in mo: mo.append(m)
        par = {by[m]["parent"] for m in mo if m in by}; mo = [m for m in mo if m not in par]
        if mo != a["motifs"]: J.append(f"| {r['id']} | мотивы | {', '.join(x for x in a['motifs'] if x not in mo) or '—'} | {', '.join(x for x in mo if x not in a['motifs']) or '—'} | {r.get('why_motifs', '')} |"); a["motifs"] = mo
        ch.append((r["id"], a))
    if bad: sys.exit("не внесено")
    for i, a in ch: open(f"{T}/attrs/{i}.json", "w", encoding="utf-8").write(json.dumps(a, ensure_ascii=False, indent=1) + "\n")
    open(T + "/review/attrs-cross.md", "a", encoding="utf-8").write("\n".join(J) + "\n")
    print(subprocess.run([sys.executable, T + "/tools/build_attrs.py", sys.argv[3], *[i for i, _ in ch]], capture_output=True, text=True).stdout.strip().split("\n")[-1], "| строк", len(J) - 3)
