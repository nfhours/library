#!/usr/bin/env python3
"""Этап 3: механическая нормализация файлов EN/FR после правок сверки.
    python3 normalize_tr.py <файл.md ...>
Пустой раздел «- нет» -> «нет»; FR: «gris cendré» -> «gris» (berrettino = grey / gris, RULES И3)."""
import re, sys
n = 0
for f in sys.argv[1:]:
    s = open(f, encoding="utf-8").read()
    t = re.sub(r"(## (?:Сомнительные места|Новые термины)\n\n)- (?:нет|none|aucun)\.?\n", r"\1нет\n", s)
    t = re.sub(r"(## Сомнительные места\n)\s*(?=\n## Новые термины)", r"\1\nнет\n", t)
    t = re.sub(r"(## Новые термины\n)\s*$", r"\1\nнет\n", t)
    if "/fr/" in f or "out_fr" in f: t = t.replace("gris cendré", "gris")
    if t != s: open(f, "w", encoding="utf-8").write(t); n += 1
print("изменено файлов:", n)
