#!/usr/bin/env python3
"""Этап 4б: черновики Sonnet (_work/attrs/bNN/pK_draft.json) + правки Opus (pK_review.json) -> attrs/<id>.json и review/attrs-bNN.md.

    python3 tools/apply_attrs.py bNN [--dry]
Правка: {"v": номер варианта (с 1), "k": ключ, "old": подстрока (ровно одна) или "*" = всё поле, "new", "why"}.
Предложенные мотивы ("proposals"), которые есть в словаре (добавлены из motifs_new.tsv), сами попадают в motifs статьи.
Исправления текста книги (textfix) собираются в _work/attrs/bNN/textfix.json: их вносит ведущий вручную."""
import glob, json, os, re, sys
T = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W = os.path.join(T, "..", "_work", "attrs")
KEYS = ["what", "meaning", "what_en", "meaning_en", "what_frtrans", "meaning_frtrans"]
VOC = {m["id"]: m for m in json.load(open(os.path.join(T, "..", "..", "_motifs", "motifs_vocab.json"), encoding="utf-8"))["motifs"]}
ALIAS = {}
af = os.path.join(T, "motifs_alias.tsv")   # предложение агента -> принятый id ("-" = отклонено)
if os.path.exists(af):
    for ln in open(af, encoding="utf-8"):
        if ln.strip() and not ln.startswith("#"): a, b = ln.split("#")[0].split("|")[:2]; ALIAS[a.strip()] = b.strip()
b, dry = sys.argv[1], "--dry" in sys.argv
D = os.path.join(W, b); bad = 0; J = [f"# Партия {b}: проверка attrs и мотивов (Opus)", ""]; fixes = []; pend = {}; n = dict(ст=0, вар=0, прав=0, none=0, чистых=0)
plain = lambda s: s.replace("\u00a0", " ").replace("\u202f", " ")
nbsp = lambda s: re.sub(r" ([;:!?»])", "\u00a0\\1", plain(s)).replace("« ", "«\u00a0")   # французские неразрывные пробелы, как в переводе
cell = lambda s: str(s).replace("|", "\\|").replace("\n", " ")
for df in sorted(glob.glob(D + "/p*_draft.json")):
    p = os.path.basename(df)[:2]; ids = re.findall(r"^===== (r\S+)", open(f"{D}/{p}.md", encoding="utf-8").read(), re.M)
    dr = {a["id"]: a for a in json.load(open(df, encoding="utf-8"))}; rv = {a["id"]: a for a in json.load(open(f"{D}/{p}_review.json", encoding="utf-8"))}
    for i in ids:
        if i not in dr or i not in rv: print("НЕТ", i, "черновика" if i not in dr else "проверки"); bad += 1; continue
        a, r = dr[i], rv[i]; n["ст"] += 1; rows = []
        if "none" in r: a = {"id": i, "none": r["none"]} if r["none"] else {k: v for k, v in a.items() if k != "none"}; rows.append(f"| — | none | | {cell(r['none'])} | решение проверки |")
        A = a.get("attrs") or []
        for v in A:
            for k in KEYS: v[k] = plain(v[k]).strip()
        for e in r.get("edits") or []:
            try:
                x = A[e["v"] - 1]; k = e["k"]; assert k in KEYS
                e["old"], e["new"] = plain(e["old"]), plain(e["new"])
                if e["old"] == "*": x[k] = e["new"]
                else:
                    c = x[k].count(e["old"])
                    if c != 1: print(f"ПРАВКА ({c}) {p} {i} v{e['v']} {k}: {e['old'][:80]}"); bad += 1; continue
                    x[k] = x[k].replace(e["old"], e["new"])
            except (IndexError, KeyError, AssertionError) as ex: print("ОШИБКА", p, i, e, ex); bad += 1; continue
            rows.append(f"| {e['v']} | {k} | {cell(e['old'])} | {cell(e['new'])} | {cell(e.get('why', ''))} |")
        for v in A:
            for k in KEYS: v[k] = re.sub(r"(?<=[^\W\d_]{3})\.$", "", v[k].strip())   # точка в конце не ставится (кроме сокращений)
        for v in sorted((x["v"] for x in r.get("del") or []), reverse=True): del A[v - 1]
        for x in r.get("del") or []: rows.append(f"| {x['v']} | вариант снят | | | {cell(x.get('why', ''))} |")
        nd = len(r.get("del") or [])
        for x in r.get("add") or []:
            v = {k: x[k] for k in ["src_par"] + KEYS}; at = x.get("after", len(A)); at -= sum(1 for y in r.get("del") or [] if y["v"] <= at)
            A.insert(at, v); a["attrs"] = A; rows.append(f"| +{at+1} | вариант добавлен | | {cell(v['what'])} | {cell(x.get('why', ''))} |")
        mo = [m for m in a.get("motifs") or [] if m not in (r.get("motifs_del") or [])] + list(r.get("motifs_add") or [])
        pr = r["proposals"] if "proposals" in r else a.get("proposals") or []
        for q in pr:
            t = ALIAS.get(q["id"], q["id"])
            if t == "-": continue
            if t in VOC: mo.append(t)
            else: pend.setdefault(t, [q, []])[1].append(i); mo.append(t)
        for q in a.get("proposals") or []:   # предложение снято, потому что мотив уже в словаре, а в motifs не внесено
            if isinstance(q, dict) and q["id"] in VOC and q["id"] not in mo and q["id"] not in (r.get("motifs_del") or []): print("ВНИМАНИЕ", i, q["id"], "есть в словаре, но не привязан")
        mo = list(dict.fromkeys(ALIAS.get(m, m) for m in mo)); par = {VOC[m]["parent"] for m in mo if m in VOC}
        for m in mo:
            if m not in VOC and m not in pend: print("НЕТ МОТИВА", i, m); bad += 1
        mo = [m for m in mo if m not in par and m not in pend]   # родителя сайт досчитывает сам
        if a.get("none"): out = {"id": i, "none": a["none"]}; n["none"] += 1
        else:
            out = {"id": i, "attrs": [{k: nbsp(v[k]) if k.endswith("frtrans") else v[k] for k in ["src_par"] + KEYS} for v in A], "motifs": mo, "proposals": [q["id"] for q in pr], "notes": r.get("doubtful") or a.get("notes") or ""}
            n["вар"] += len(A)
        n["прав"] += len(rows); n["чистых"] += not rows
        if not dry: open(f"{T}/attrs/{i}.json", "w", encoding="utf-8").write(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
        J += [f"## {i} — {'принято без правок' if not rows else 'исправлено: ' + str(len(rows))}" + (f" (none: {a['none']})" if a.get("none") else ""), ""]
        if rows: J += ["| вариант | поле | было | стало | почему |", "|---|---|---|---|---|"] + rows + [""]
        if not a.get("none"):
            J.append("- мотивы: " + (", ".join(mo) or "нет") + (f". {r['why_motifs']}" if r.get("why_motifs") else ""))
            if r.get("doubtful"): J.append("- сомнительно: " + r["doubtful"])
            if pr: J.append("- предложено: " + ", ".join(f"{q['id']} ({q.get('ru', '')})" for q in pr))
        if r.get("cmp1677"): J.append("- с Рипой 1677: " + r["cmp1677"])
        for t in r.get("textfix") or []: fixes.append(dict(t, id=i)); J.append(f"- **текст книги**: {t.get('lang')} [{t.get('par')}] «{t.get('old')}» → «{t.get('new')}» — {t.get('why')}")
        J.append("")
J.insert(1, "\n" + ", ".join(f"{k} {v}" for k, v in dict(статей=n["ст"], вариантов=n["вар"], правок=n["прав"], без_правок=n["чистых"], без_attrs=n["none"]).items()))
if not dry:
    open(f"{T}/review/attrs-{b}.md", "w", encoding="utf-8").write("\n".join(J)); json.dump(fixes, open(D + "/textfix.json", "w"), ensure_ascii=False, indent=1)
print(b, n, "| ошибок", bad, "| textfix", len(fixes))
for t, (q, ar) in pend.items(): print("НОВЫЙ?", "|".join([t, q.get("ru", ""), q.get("en", ""), q.get("fr", ""), q.get("category", ""), q.get("parent") or "", ";".join((q.get("syn") or {}).get("ru") or [])]), ar)
json.dump({t: dict(q, id=t, art=ar[0]) for t, (q, ar) in pend.items()}, open(D + "/pend.json", "w"), ensure_ascii=False, indent=1)
if pend and not dry: print("есть непринятые предложения: add_motifs.py --accept", b); bad += 1
for f in fixes: print("ТЕКСТ", json.dumps(f, ensure_ascii=False))
sys.exit(1 if bad else 0)
