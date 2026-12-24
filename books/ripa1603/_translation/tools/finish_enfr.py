#!/usr/bin/env python3
"""
Рипа 1603, этап 3: завершение партии EN/FR после сверки (повторный запуск безопасен).

    python3 finish_enfr.py ~/Projects/ripa-1603 bNN

1. apply_review.py --lang en / fr: правки журналов pK/review_<lang>.md (+ decide_/extra_<lang>.txt) -> pK/out_<lang>/,
   журналы партии review/bNN-en.md, review/bNN-fr.md (с разделом italian_<lang>.md, если он есть);
2. normalize_tr.py, owner3b.py (решения владельца, этап 3б), post_fix.py (pK/post_<lang>.txt — правки по итоговому
   тексту, этап 3в) и снова normalize_tr.py, owner3b.py; проверка build_tr.py --dir по каждой порции (при ошибках - стоп);
3. копирование в _translation/en/, fr/;
4. ru-fixes.tsv всех порций -> review/bNN-ru-fixes.tsv, правки apply_fix.py в ru/<id>.md (только новые строки),
   build_ru.py по исправленным статьям;
5. merge_terms.py; build_tr.py --lang en / fr по статьям партии (запись text_en / text_fr).
Печатает итог для PROGRESS_ENFR.md.
"""
import glob, json, os, re, subprocess, sys
T = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOLS = os.path.join(T, "tools")


def run(*a, quiet=False):
    r = subprocess.run([sys.executable, *a], capture_output=True, text=True)
    if r.returncode or not quiet:
        print(r.stdout[-3000:], r.stderr[-2000:])
    if r.returncode: sys.exit("ошибка: " + " ".join(a[:3]))
    return r.stdout


def main():
    repo, b = os.path.expanduser(sys.argv[1]), sys.argv[2]
    W = os.path.join(os.path.dirname(T), "_work", "enfr", b)
    ids = [x for x in json.load(open(os.path.join(T, "batches.json"))) if x["batch"] == b][0]["ids"]
    stat = {}
    for lg in ("en", "fr"):
        out = run(os.path.join(TOOLS, "apply_review.py"), W, "--lang", lg, quiet=True)
        stat[lg] = out.strip().split("\n")[-1]
        if "'НЕ ВНЕСЕНО': 0" not in stat[lg]: sys.exit(f"{lg}: есть НЕ ВНЕСЕНО - решить в decide_{lg}.txt: {stat[lg]}")
    files = glob.glob(os.path.join(W, "p*", "out_*", "*.md"))
    run(os.path.join(TOOLS, "normalize_tr.py"), *files, quiet=True)
    o = run(os.path.join(TOOLS, "owner3b.py"), repo, *files, quiet=True)   # решения владельца, этап 3б
    o = run(os.path.join(TOOLS, "post_fix.py"), W, quiet=True)   # правки по итоговому тексту, этап 3в
    if "не внесено 0" not in o: print(o); sys.exit("post_fix: есть не внесённые правки")
    run(os.path.join(TOOLS, "normalize_tr.py"), *files, quiet=True)
    o = run(os.path.join(TOOLS, "owner3b.py"), repo, *files, quiet=True)   # названия сверяются после post_: новые названия вносит он
    if "расхождений [1] § 0" not in o: print(o); sys.exit("owner3b: [1] § не совпадает с таблицей")
    for p in sorted(glob.glob(os.path.join(W, "p*"))):
        pid = open(os.path.join(p, "ids.txt")).read().split()
        for lg in ("en", "fr"):
            o = run(os.path.join(TOOLS, "build_tr.py"), repo, "--lang", lg, "--dir", os.path.join(p, "out_" + lg), *pid, quiet=True)
            if "с ошибками: 0" not in o: print(o); sys.exit(f"ошибки сборки {p} {lg}")
            for f in glob.glob(os.path.join(p, "out_" + lg, "*.md")):
                open(os.path.join(T, lg, os.path.basename(f)), "w", encoding="utf-8").write(open(f, encoding="utf-8").read())
    # правки русского
    rows, head = [], "id\tабзац\tитальянский\tбыло\tстало\tпочему"
    for f in sorted(glob.glob(os.path.join(W, "p*", "ru-fixes.tsv"))):
        for ln in open(f, encoding="utf-8").read().split("\n")[1:]:
            if ln.strip() and len(ln.split("\t")) >= 6: rows.append(ln)
    rf = os.path.join(T, "review", b + "-ru-fixes.tsv")
    done = set(open(rf, encoding="utf-8").read().split("\n")[1:]) if os.path.exists(rf) else set()
    new = [r for r in rows if r not in done]
    open(rf, "w", encoding="utf-8").write(head + "\n" + "".join(r + "\n" for r in rows))
    if new:
        fx = os.path.join(W, "ru_fix_new.txt")
        open(fx, "w", encoding="utf-8").write("".join(f"{c[0]} {c[3]} => {c[4]} || {c[5]}\n" for c in (r.split("\t") for r in new)))
        print(run(os.path.join(TOOLS, "apply_fix.py"), fx, quiet=True))
        fixed = sorted({r.split("\t")[0] for r in new})
        run(os.path.join(TOOLS, "build_ru.py"), repo, *fixed, quiet=True)
    print(run(os.path.join(TOOLS, "merge_terms.py"), *ids, quiet=True).strip())
    for lg in ("en", "fr"):
        o = run(os.path.join(TOOLS, "build_tr.py"), repo, "--lang", lg, *ids, quiet=True)
        print(lg, o.strip().split("\n")[-1])
    print("EN:", stat["en"]); print("FR:", stat["fr"]); print("правок RU:", len(rows), "(новых", len(new), ")")


if __name__ == "__main__":
    main()
