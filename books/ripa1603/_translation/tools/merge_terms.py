#!/usr/bin/env python3
"""
Рипа 1603, этап 3: перенос «Новых терминов» из en/<id>.md и fr/<id>.md в GLOSSARY.tsv.

    python3 merge_terms.py <id ...> [--dry]

Строка термина: «- italiano = форма = пояснение». Если итальянская форма уже есть в словаре (первая колонка,
формы через запятую, без учёта регистра), пустая колонка english/french заполняется, непустая не меняется
(расхождение печатается). Иначе добавляется строка: italian, russian (из «Новых терминов» ru/<id>.md, если там
есть), english, french, comment, type «термин», source «ripa1603-enfr».
"""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RX = re.compile(r"^- (.+?) = (.+?)(?: = (.*))?$")


def terms(path):
    if not os.path.exists(path): return []
    t = open(path, encoding="utf-8").read().partition("## Новые термины")[2]
    out = []
    for ln in t.split("\n"):
        m = RX.match(ln.strip())
        if m: out.append((m[1].strip().strip("«»\"“”").strip(), m[2].strip(), (m[3] or "").strip()))   # NBSP внутри «…» тоже
    return out


def main():
    ids = [a for a in sys.argv[1:] if not a.startswith("--")]
    p = os.path.join(ROOT, "GLOSSARY.tsv")
    lines = open(p, encoding="utf-8").read().rstrip("\n").split("\n")
    rows = [l.split("\t") for l in lines[1:]]
    index = {}
    for k, r in enumerate(rows):
        index.setdefault(r[0].strip().lower(), k)
        for f in r[0].split(","):
            index.setdefault(f.strip().lower(), k)
    new, filled, diff = {}, 0, []
    for i in ids:
        ru = {it.lower(): f for it, f, _ in terms(os.path.join(ROOT, "ru", i + ".md"))}
        for lang, col in (("en", 2), ("fr", 3)):
            for it, form, com in terms(os.path.join(ROOT, lang, i + ".md")):
                key = it.lower()
                if key in index:
                    r = rows[index[key]]
                    while len(r) < 7: r.append("")
                    if not r[col]: r[col] = form; filled += 1
                    elif r[col] != form: diff.append(f"{i} {lang}: «{it}» словарь «{r[col]}», файл «{form}»")
                    continue
                n = new.setdefault(key, [it, ru.get(key, ""), "", "", "", "термин", "ripa1603-enfr"])
                if not n[col]: n[col] = form
                if com and com not in n[4]: n[4] = (n[4] + "; " if n[4] else "") + f"{lang}: {com}"
    print(f"новых строк {len(new)}, заполнено колонок {filled}, расхождений {len(diff)}")
    for d in diff: print("  ", d)
    if "--dry" not in sys.argv:
        out = [lines[0]] + ["\t".join(r) for r in rows] + ["\t".join(n) for n in new.values()]
        open(p, "w", encoding="utf-8").write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
