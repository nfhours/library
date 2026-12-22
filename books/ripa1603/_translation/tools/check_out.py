#!/usr/bin/env python3
"""
Рипа 1603, шаг 4в: проверка переводов порции до сборки (те же правила, что build_ru.py).

    python3 check_out.py <папка порции>      # src/<id>.md против out/<id>.md
"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_ru import parse, check
def src(path):
    t = open(path, encoding="utf-8").read()
    head = t.split("\n", 1)[0]
    ru = head.split(" – ", 1)[1].strip() if " – " in head else ""
    pars = [p for _, p in re.findall(r"^\[(\d+)\] (.+?)\s*$", t, re.M)]
    return {"text_it": pars, "ru": ru}
def main():
    d = sys.argv[1]; bad = 0
    for f in sorted(os.listdir(os.path.join(d, "src")), key=lambda s: int(re.sub(r"\D", "", s) or 0)):
        i = f[:-3]; o = os.path.join(d, "out", f)
        if not os.path.exists(o):
            print(i, "НЕТ ПЕРЕВОДА"); bad += 1; continue
        err = check(src(os.path.join(d, "src", f)), *parse(o))
        hard = [x for x in err if "предупреждение" not in x]
        bad += bool(hard)
        print(i, "OK" if not hard else "ОШИБКИ", *["\n   " + x for x in err])
    print("с ошибками:", bad)
if __name__ == "__main__":
    main()
