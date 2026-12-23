#!/usr/bin/env python3
"""Этап 3: механическая нормализация файлов EN/FR после правок сверки.
    python3 normalize_tr.py <файл.md ...>
Пустой раздел «- нет» -> «нет»; строка «нет» среди настоящих помет снимается; FR: «gris cendré» -> «gris» (berrettino = grey / gris, RULES И3);
пробел перед [?N] в абзацах [N] снимается (RULES 26: помета сразу после слова)."""
import re, sys
n = 0
for f in sys.argv[1:]:
    s = open(f, encoding="utf-8").read()
    t = re.sub(r"(## (?:Сомнительные места|Новые термины)\n\n)- (?:нет|none|aucun)\.?\n", r"\1нет\n", s)
    t = re.sub(r"(## Сомнительные места\n)\s*(?=\n## Новые термины)", r"\1\nнет\n", t)
    t = re.sub(r"(## Новые термины\n)\s*$", r"\1\nнет\n", t)
    # лишняя строка «нет» среди настоящих помет [?N] (этап 3в)
    def _nonet(m):
        body = m[2]
        if "[?" not in body: return m[0]
        return m[1] + re.sub(r"(?m)^(?:- )?нет\.?\n", "", body)
    t = re.sub(r"(## Сомнительные места\n)(.*?)(?=^## |\Z)", _nonet, t, flags=re.M | re.S)
    if "/fr/" in f or "out_fr" in f: t = t.replace("gris cendré", "gris")
    # RULES 26: помета [?N] сразу после слова, без пробела (только абзацы [N])
    t = re.sub(r"(?m)^\[\d+\].*$", lambda m: re.sub(r"(\S)[  ]+(\[\?\d+\])", r"\1\2", m[0]), t)
    if t != s: open(f, "w", encoding="utf-8").write(t); n += 1
print("изменено файлов:", n)
