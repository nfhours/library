#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Размеры картинок всех книг -> books/_lib/img_sizes.json (один общий файл, данные книг не меняются).

  python3 tools/build_img_sizes.py [--ripa1603 ~/Projects/ripa-1603] [--alciato ~/Projects/alciato] [--check]

app.js (whAttr) ставит из него width/height, чтобы место под картинку было занято до загрузки.
Размеры читаются из самих файлов. Запускать после любой замены, добавления или обрезки картинок —
в том числе в отдельных репозиториях ripa-1603 и alciato. --check ничего не пишет: код 1, если файл устарел.
Формат: {книга: {"папка/": {"имя файла без расширения": [ширина, высота]}}}.
"""
import argparse, json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "books", "_lib", "img_sizes.json")
EXT = (".webp", ".jpg", ".jpeg", ".png")


def entries(slug):
    d = json.load(open(os.path.join(ROOT, "books", slug, "entries.json"), encoding="utf-8"))
    return d if isinstance(d, list) else d["items"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ripa1603", default="~/Projects/ripa-1603")
    ap.add_argument("--alciato", default="~/Projects/alciato")
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()
    b = lambda s: os.path.join(ROOT, "books", s)
    r3, alc = os.path.expanduser(a.ripa1603), os.path.expanduser(a.alciato)
    disp = lambda f: "_display" in f
    every = lambda f: True
    ver = {x.get("plate_img") for x in entries("verrien")}
    # (книга, корень, папка, какие файлы показывает сайт)
    src = [
        ("cartari", b("cartari"), "", every), ("cartari", b("cartari"), "engravings/", disp), ("cartari", b("cartari"), "engravings/thumb/", every),
        ("iconologie", b("iconologie"), "", every), ("iconologie", b("iconologie"), "img/", disp),
        ("iconologie", b("iconologie"), "pages/", every),
        ("alciato", b("alciato"), "", every), ("alciato", alc, "plates/", lambda f: f.startswith("fm")),
        ("audran", b("audran"), "", every), ("audran", b("audran"), "img/", lambda f: "_full" not in f),
        ("grosson", b("grosson"), "", every), ("grosson", b("grosson"), "img/", every), ("grosson", b("grosson"), "img/finds/", every), ("grosson", b("grosson"), "pages/", every),
        ("verrien", b("verrien"), "", every), ("verrien", b("verrien"), "img/", lambda f: f in ver), ("verrien", b("verrien"), "pages/", every),
        ("ripa1603", r3, "", every), ("ripa1603", r3, "img/", disp),
        ("_lib", b("_lib"), "", every),
    ]
    out, n = {}, 0
    for slug, base, sub, want in src:
        d = os.path.join(base, sub)
        if not os.path.isdir(d):
            sys.exit("нет папки %s" % d)
        rec = {}
        for f in sorted(os.listdir(d)):
            if f.lower().endswith(EXT) and want(f):
                with Image.open(os.path.join(d, f)) as im:
                    rec[os.path.splitext(f)[0]] = list(im.size)
        if rec:
            out.setdefault(slug, {})[sub] = rec
            n += len(rec)
    txt = json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n"
    if a.check:
        same = os.path.exists(OUT) and open(OUT, encoding="utf-8").read() == txt
        print("размеры актуальны" if same else "УСТАРЕЛ: python3 tools/build_img_sizes.py", n)
        sys.exit(0 if same else 1)
    open(OUT, "w", encoding="utf-8").write(txt)
    print("%d картинок, %d КБ" % (n, len(txt) // 1024))


main()
