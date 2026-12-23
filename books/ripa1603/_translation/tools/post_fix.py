#!/usr/bin/env python3
"""Правки по итоговому тексту EN/FR (этап 3в): после normalize_tr и owner3b.

    python3 post_fix.py <_work/enfr/bNN>

Для каждой порции pK читает pK/post_<lang>.txt (строки «<id> было => стало || почему», как extra_<lang>.txt)
и вносит их в pK/out_<lang>/<id>.md. «было» должно встречаться ровно один раз (после предыдущих правок файла).
Вызывается из finish_enfr.py; out_* каждый раз собираются заново, поэтому повторный запуск безопасен.
Печатает «post_fix: внесено N, не внесено K» и строки, которые не внесены.
"""
import glob, os, re, sys

RX = re.compile(r"^(r\d+[ab]?) (.+?) =>(?: (.*?))?(?: ?\|\| (.*))?$")


def main():
    W = sys.argv[1]
    ok = bad = 0
    for pd in sorted(glob.glob(os.path.join(W, "p*"))):
        for lg in ("en", "fr"):
            pf = os.path.join(pd, "post_" + lg + ".txt")
            if not os.path.exists(pf): continue
            texts = {}
            for ln in open(pf, encoding="utf-8"):
                m = RX.match(ln.rstrip("\n"))
                if not m: continue
                f = os.path.join(pd, "out_" + lg, m[1] + ".md")
                if f not in texts: texts[f] = open(f, encoding="utf-8").read()
                o, n = m[2].replace("\\n", "\n"), (m[3] or "").replace("\\n", "\n")
                c = texts[f].count(o)
                if c == 1:
                    texts[f] = texts[f].replace(o, n); ok += 1
                else:
                    print(f"НЕ ВНЕСЕНО ({c}) {os.path.basename(pd)} {lg} {ln.rstrip()}"); bad += 1
            for f, t in texts.items(): open(f, "w", encoding="utf-8").write(t)
    print(f"post_fix: внесено {ok}, не внесено {bad}")


if __name__ == "__main__":
    main()
