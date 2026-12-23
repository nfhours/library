#!/usr/bin/env python3
"""Ошибки текста книги, найденные при проверке attrs (_work/attrs/bNN/textfix.json) -> перевод и журнал.
    python3 tools/textfix.py ~/Projects/ripa-1603 bNN [-N …] [--more файл.json]     -N — не вносить правку с номером N (с 1)
RU — apply_fix.py и build_ru.py; EN/FR — post_<lang>.txt (distribute_extra.py --post) и finish_enfr.py. Итальянский (lang=it) не вносится: печатается.
Журнал — review/attrs-text-fixes.md."""
import json, os, re, subprocess, sys, tempfile
T = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); repo, b = os.path.expanduser(sys.argv[1]), sys.argv[2]
no = {int(a[1:]) for a in sys.argv[3:] if re.fullmatch(r"-\d+", a)}
F = json.load(open(f"{T}/../_work/attrs/{b}/textfix.json", encoding="utf-8"))
if "--more" in sys.argv: F += json.load(open(sys.argv[sys.argv.index("--more") + 1], encoding="utf-8"))
E = {e["id"]: e for e in json.load(open(repo + "/entries.json", encoding="utf-8"))["items"]}
pl = lambda s: s.replace(" ", " ")
nb = lambda s: re.sub(r" ([;:!?»])", " \\1", pl(s)).replace("« ", "« ")
ru, tr, J, bad = [], [], [], 0
MK = re.compile(r"\s?\[\?\d+\]")
def span(P, o):
    """Место o (без помет) в абзаце с пометами: (начало, конец, пометы внутри) или None, если не ровно одно."""
    q = r"(?:\s?\[\?\d+\])?".join(re.escape(c) for c in o); m = list(re.finditer(q, pl(P)))
    return (m[0].start(), m[0].end()) if len(m) == 1 else None
def keep(old, new):
    """Пометы, попавшие внутрь правки, ставятся после тех же слов в новом тексте."""
    for m in MK.finditer(old):
        w = MK.sub("", old[:m.start()])[-10:].split(" ")[-1] or MK.sub("", old[:m.start()])[-10:]
        if pl(new).count(w) != 1: sys.exit(f"помета внутри правки, слово «{w}»: {old} -> {new}")
        k = pl(new).index(w) + len(w); new = new[:k] + m[0] + new[k:]
    return new
for n, f in enumerate(F, 1):
    l, i = f["lang"], f["id"]; st = "внесено"
    if n in no: st = "отклонено: " + f.get("reject", "не ошибка")
    elif l == "it": st = "итальянский — отдельно"; print("IT", json.dumps(f, ensure_ascii=False))
    else:
        t = open(f"{T}/{l}/{i}.md", encoding="utf-8").read(); head = t.partition("\n## Сомнительные места")[0]
        m = re.search(r"^\[%s\] .*$" % f["par"], head, re.M); P = m[0] if m else ""; o = re.sub(r"\[\?\d+\]", "", pl(f["old"]))
        sp = span(P, o)
        if not sp and re.sub(r"\[\?\d+\]", "", pl(f["new"])) in re.sub(r"\[\?\d+\]", "", pl(P)):   # уже внесено прошлым запуском
            J.append(f"| {b} | {i} | {l} [{f['par']}] | {f['old']} | {f['new']} | {f['why']} | внесено |".replace("\n", " ")); continue
        if not sp:
            c = pl(head).count(o); print(f"НЕ НАЙДЕНО {n} {l} {i} [{f['par']}] в абзаце {pl(P).count(o)}, в статье {c}: {o[:90]}"); bad += 1; continue
        k, z = sp; old = P[k:z]; new = keep(old, nb(f["new"]) if l == "fr" else f["new"])
        P2 = P[:k] + new + P[z:]
        # в правке — весь абзац: строка однозначна
        (ru if l == "ru" else tr).append(("" if l == "ru" else l + " ") + f"{i} {P} => {P2} || {b}: {f['why']}".replace("\n", " "))
        for g in F[n:]:
            if g["id"] == i and g["lang"] == l and str(g["par"]) == str(f["par"]) and n not in no: print(f"внимание: две правки одного абзаца {i} {l} [{f['par']}] — внести вторую отдельным запуском")
    J.append(f"| {b} | {i} | {l} [{f['par']}] | {f['old']} | {f['new']} | {f['why']} | {st} |".replace("\n", " "))
if bad: sys.exit("правки не внесены")
def run(*a):
    r = subprocess.run([sys.executable, *a], capture_output=True, text=True); out = r.stdout + r.stderr
    if r.returncode or re.search(r"НЕ ВНЕСЕНО( \(|': [1-9])", out): print(out[-2500:]); sys.exit("ошибка " + a[0])
    return out
tmp = tempfile.mkdtemp()
if ru:
    open(tmp + "/ru", "w", encoding="utf-8").write("\n".join(ru) + "\n"); run(T + "/tools/apply_fix.py", tmp + "/ru"); run(T + "/tools/build_ru.py", repo, *sorted({x.split()[0] for x in ru}))
if tr:
    open(tmp + "/tr", "w", encoding="utf-8").write("\n".join(tr) + "\n"); run(T + "/tools/distribute_extra.py", tmp + "/tr", "--post")
    BB = json.load(open(T + "/batches.json")); ids = {x.split()[1] for x in tr}
    for x in BB:
        if ids & set(x["ids"]): print(run(T + "/tools/finish_enfr.py", repo, x["batch"]).strip().split("\n")[-1])
jf = T + "/review/attrs-text-fixes.md"
if not os.path.exists(jf): open(jf, "w", encoding="utf-8").write("# Ошибки перевода и расшифровки, найденные при проверке attrs (этап 4б)\n\n| партия | статья | язык, абзац | было | стало | почему | итог |\n|---|---|---|---|---|---|---|\n")
have = open(jf, encoding="utf-8").read(); open(jf, "a", encoding="utf-8").write("".join(x + "\n" for x in J if x not in have)); print("правок", len(J), "| ru", len(ru), "| en/fr", len(tr))
