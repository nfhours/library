#!/usr/bin/env python3
"""Правки сквозной проверки прямо в ru/<id>.md.

python3 tools/apply_fix.py <файл правок> [--dry]
Строка: «<id> было => стало || почему» (\\n внутри – перевод строки; пустое «стало» допустимо).
«было» должно встречаться в файле ровно один раз (после предыдущих правок того же файла).
После правок пометы [?N] перенумеровываются (renumber из apply_review).
Печатает таблицу для журнала: | статья | было | стало | почему | итог |
"""
import os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from apply_review import renumber

RU = os.path.join(os.path.dirname(__file__), "..", "ru")
RX = re.compile(r"^(r\d+[ab]?) (.+?) =>(?: (.*?))?(?: ?\|\| (.*))?$")

def main():
    path, dry = sys.argv[1], "--dry" in sys.argv
    files, rows, bad = {}, [], 0
    for ln in open(path, encoding="utf-8"):
        ln = ln.rstrip("\n")
        if not ln.strip() or ln.startswith("#"): continue
        m = RX.match(ln)
        if not m: print("НЕ РАЗОБРАНО:", ln); bad += 1; continue
        i, old, new, why = m[1], m[2].replace("\\n", "\n"), (m[3] or "").replace("\\n", "\n"), m[4] or ""
        f = os.path.join(RU, i + ".md")
        if i not in files:
            if not os.path.exists(f): print("НЕТ ФАЙЛА:", i); bad += 1; continue
            files[i] = open(f, encoding="utf-8").read()
        n = files[i].count(old)
        if n != 1:
            rows.append(f"| {i} | {m[2]} | {m[3] or ''} | {why} | НЕ ВНЕСЕНО ({n}) |"); bad += 1; continue
        files[i] = files[i].replace(old, new)
        rows.append(f"| {i} | {m[2]} | {m[3] or ''} | {why} | внесено |")
    for i, t in files.items():
        t2 = renumber(t)
        if "НЕТ ПОЯСНЕНИЯ" in t2: print("помета без пояснения:", i)
        if not dry: open(os.path.join(RU, i + ".md"), "w", encoding="utf-8").write(t2)
    print("\n".join(rows))
    print(f"строк {len(rows)}, не внесено/ошибок {bad}, файлов {len(files)}", file=sys.stderr)

if __name__ == "__main__":
    main()
