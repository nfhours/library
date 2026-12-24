#!/usr/bin/env python3
"""
Рипа 1603, этап 3б: механическая часть решений владельца (23.12.2026) для файлов EN/FR.
Повторный запуск ничего не меняет. Вызывается из finish_enfr.py после normalize_tr.py.

    python3 owner3b.py ~/Projects/ripa-1603 <файл.md ...>      (файлы en/fr: путь содержит /en/ или out_en, /fr/ или out_fr)

1. Строка `#`: «# id <итальянское название> – <название>» — по entries.json (поля fr и en / name_fr), то есть по titles_1603.tsv.
2. `[1] §` и подзаголовки `§…` в абзацах: FR — современная орфография (owner3b_maps.FR_TITLE),
   EN — британская (EN_BRIT); точка в конце `[1] §` убирается; остатки заголовков — по формуле «after / d'après».
3. EN-абзацы [N]: британская орфография вне кавычек “…” (в кавычках — латынь и итальянский);
   отсылки «See “…”» / «Voir « … »» — название по таблице (EN британская, FR современная орфография).
Каждый `[1] §` должен начинаться с названия из таблицы (иначе — сообщение; проверяет и build_tr.py).
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import owner3b_maps as M  # noqa: E402

# остатки заголовков (решение 4) и частные случаи `[1] §`
HEAD_FIX = {
    ("en", "r547"): ("Well-Being of Pausanias", "Well-Being, after Pausanias"),
    ("fr", "r547"): ("Salut de Pausanias", "Salut, d'après Pausanias"),
    ("en", "r575"): ("Silence according to Apuleius", "Silence, after Apuleius"),
    ("fr", "r575"): ("Silence d'Apulée", "Silence, d'après Apulée"),
    ("en", "r606"): ("Supplication. On the medals of Nero", "Supplication on the medals of Nero"),
    ("fr", "r606"): ("Supplication. Sur les médailles de Néron", "Supplication sur les médailles de Néron"),
    ("fr", "r204"): ("Félicité sur la médaille de Julia Mammaea, avec cette inscription",
                     "Félicité sur la médaille de Julia Mammaea avec cette inscription"),
    ("fr", "r574"): ("Sûreté, ou sûreté", "Sûreté"),
    ("en", "r76"): ("Chariot of Dawn", "Chariot of Aurora"),   # решение 3б (Aurora — фигура), таблица исправлена в 3в
}

# заголовок в тексте полнее и построен иначе, чем название (r48: «Beatitudini insegnateci da Christo S. N.»)
HEAD_OWN = {"r48"}


def en_outside_quotes(s):
    parts = re.split(r"(“[^”]*”)", s)
    return "".join(p if p.startswith("“") else M.en_brit(p) for p in parts)


def fix(text, lang, e):
    title = e["en"] if lang == "en" else e["name_fr"]
    conv = M.en_brit if lang == "en" else M.fr_title
    lines = text.split("\n")
    out, warn = [], []
    for k, ln in enumerate(lines):
        if k == 0 and ln.startswith("# "):
            ln = f"# {e['id']} {e['fr']} – {title}"
        elif ln.startswith("[1] §"):
            h = conv(ln[5:]).rstrip()
            h = re.sub(r"(?<!\.)\.$", "", h)
            a, b = HEAD_FIX.get((lang, e["id"]), (None, None))
            if a and h == a: h = b
            if not h.startswith(title) and e["id"] not in HEAD_OWN: warn.append(f"{e['id']} {lang}: [1] §{h} ≠ {title}")
            ln = "[1] §" + h
        else:
            m = re.match(r"(\[\d+\] )(§.*)$", ln)
            if m: ln = m[1] + conv(m[2])
            elif lang == "en" and re.match(r"\[\d+\] ", ln): ln = en_outside_quotes(ln)
            # отсылки «See “…”» / «Voir « … »» — название статьи по таблице (RULES 14)
            if lang == "en" and re.match(r"\[\d+\] ", ln):
                ln = re.sub(r"(\b[Ss]ee “)([^”]+)(”)", lambda m: m[1] + M.en_brit(m[2]) + m[3], ln)
            elif lang == "fr" and re.match(r"\[\d+\] ", ln):
                ln = re.sub(r"(\b[Vv]oir «\u00a0)([^»]+)(\u00a0»)", lambda m: m[1] + M.fr_title(m[2]) + m[3], ln)
        out.append(ln)
    return "\n".join(out), warn


def main():
    repo = os.path.expanduser(sys.argv[1])
    d = {e["id"]: e for e in json.load(open(os.path.join(repo, "entries.json"), encoding="utf-8"))["items"]}
    n, W = 0, []
    for f in sys.argv[2:]:
        lang = "en" if ("/en/" in f or "out_en" in f) else "fr" if ("/fr/" in f or "out_fr" in f) else None
        if not lang: continue
        i = os.path.basename(f)[:-3]
        s = open(f, encoding="utf-8").read()
        t, w = fix(s, lang, d[i])
        W += w
        if t != s: open(f, "w", encoding="utf-8").write(t); n += 1
    print("owner3b: изменено файлов", n, "| расхождений [1] §", len(W))
    for x in W: print("  ", x)


if __name__ == "__main__":
    main()
