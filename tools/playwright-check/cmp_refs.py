#!/usr/bin/env python3
"""Сравнение снимков эталонов (shots_refs.js) до и после: попиксельно (.png) и по разметке (.html).

  python3 cmp_refs.py <папка до> <папка после> [<папка для кадров отличий>]

Печатает по каждому кадру: число отличающихся пикселей и совпадает ли разметка; итог — сколько кадров отличается.
Кадры с отличиями (до | после | маска) пишет в третью папку, если она задана.
"""
import os, re, sys
from PIL import Image, ImageChops

a, b = sys.argv[1], sys.argv[2]
out = sys.argv[3] if len(sys.argv) > 3 else None
if out: os.makedirs(out, exist_ok=True)
names = sorted(f[:-4] for f in os.listdir(a) if f.endswith(".png"))
bad_px, bad_html, missing = [], [], []
for n in names:
    pa, pb = os.path.join(a, n + ".png"), os.path.join(b, n + ".png")
    if not os.path.exists(pb): missing.append(n); continue
    A, B = Image.open(pa).convert("RGB"), Image.open(pb).convert("RGB")
    if A.size != B.size: npx = -1
    else:
        d = ImageChops.difference(A, B).convert("L").point(lambda v: 255 if v else 0)
        npx = sum(d.histogram()[255:])
    ha, hb = os.path.join(a, n + ".html"), os.path.join(b, n + ".html")
    rd = lambda f: re.sub(r"localhost:\d+", "localhost", open(f, encoding="utf-8").read())   # серверы «до» и «после» на разных портах
    same_html = os.path.exists(hb) and rd(ha) == rd(hb)
    if npx: bad_px.append((n, npx))
    if not same_html: bad_html.append(n)
    if out and (npx or not same_html) and npx != -1:
        w, h = A.size; c = Image.new("RGB", (w * 3, h), "white"); c.paste(A, (0, 0)); c.paste(B, (w, 0)); c.paste(d.convert("RGB"), (w * 2, 0)); c.save(os.path.join(out, n + ".png"))
print("кадров", len(names), "| нет «после»", len(missing), "| пиксели отличаются", len(bad_px), "| разметка отличается", len(bad_html))
for n, x in bad_px: print("  px", n, x)
for n in bad_html: print("  html", n)
for n in missing: print("  нет", n)
