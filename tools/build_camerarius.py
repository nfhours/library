#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Камерарий «Символы и эмблемы» (1605): данные книги для сайта.

  python3 tools/build_camerarius.py            — всё
  python3 tools/build_camerarius.py text       — только тексты (book.json, entries.json, text/)
  python3 tools/build_camerarius.py img [1-001 …] — гравюры img/ и thumb/ (все или названные)
  python3 tools/build_camerarius.py kniga      — титулы, разворот и гравюры страницы «Книга»

Читает папку книги ~/Projects/knigi-novye/camerarius (entries.json, img/, podacha/) и сканы ~/Projects/photos/camerarius, ничего в них не меняет.
Пишет в репозиторий данных ~/Projects/camerarius (GitHub Pages, nfhours/camerarius):
  book.json            — сведения о книге, надписи и страница «Книга» на трёх языках (podacha/kniga.json), группы эмблем (podacha/gruppy.json)
  entries.json         — лёгкий список: подпись, слово-смысл, объяснение, история, девиз
  text/<язык>-<часть>.json — двустишие и полный текст, посимвольно из entries.json книги
  img/<id>.webp        — гравюра в полном размере: бумага прозрачна, краска одного цвета
  thumb/<id>.webp      — она же 400 px для списков
  kniga/               — титулы частей, разворот, медальон Рипы 1677
"""
import json, os, re, sys
from concurrent.futures import ProcessPoolExecutor
import cv2
import numpy as np
from PIL import Image

LIB = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"
SRC = os.path.expanduser("~/Projects/knigi-novye/camerarius/")
POD = SRC + "podacha/"
PH = os.path.expanduser("~/Projects/photos/camerarius/")
OUT = os.path.expanduser("~/Projects/camerarius/")
INK = (22, 18, 12)          # краска; бумаги в файле нет
PAPER = (240, 234, 219)     # бумага титулов и разворота
PARTS = ("plants", "animals", "birds", "fish")
LANGS = ("ru", "en", "fr")


# ---------- гравюры ----------
def ink(g, mask=None, lo=.06, hi=.85, gamma=1, rad=9):
    """Доля краски 0..1: темнота относительно местного уровня бумаги, поэтому жёлтые и кремовые сканы дают один тон."""
    h, w = g.shape
    k = 8
    s = cv2.resize(g.astype(np.float32), (w // k, h // k), interpolation=cv2.INTER_AREA)
    if mask is not None:
        m = cv2.resize(mask.astype(np.uint8), (w // k, h // k), interpolation=cv2.INTER_NEAREST) > 0
        s[~m] = 0
    p = cv2.dilate(cv2.GaussianBlur(s, (0, 0), .8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (rad, rad)))
    p = np.maximum(p, np.percentile(p[p > 0], 40) * .9)     # сплошная штриховка — не бумага
    p = cv2.resize(cv2.GaussianBlur(p, (0, 0), 7), (w, h), interpolation=cv2.INTER_CUBIC)
    d = 1 - g / np.maximum(p, 1)
    return np.clip((d - lo) / (hi - lo), 0, 1) ** gamma


def engraving(id_):
    im = Image.open(SRC + "img/cam-" + id_ + ".webp").convert("RGBA")
    a = np.asarray(im)
    g = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2GRAY)
    m = a[..., 3] > 128
    ys, xs = np.nonzero(m)
    cx, cy, r = xs.mean(), ys.mean(), np.sqrt(m.sum() / np.pi)
    A = ink(g, m)
    Y, X = np.mgrid[:g.shape[0], :g.shape[1]]
    A *= np.clip((r - 2 - np.hypot(X - cx, Y - cy)) / 8, 0, 1)     # чистый круглый край вместо ступенчатого
    o = np.zeros(a.shape, np.uint8)
    o[..., :3] = INK
    o[..., 3] = (A * 255).round()
    return Image.fromarray(o)


def one_img(id_):
    im = engraving(id_)
    im.save(OUT + "img/" + id_ + ".webp", quality=60, alpha_quality=90, method=6)
    im.resize((400, 400), Image.LANCZOS).save(OUT + "thumb/" + id_ + ".webp", quality=60, alpha_quality=88, method=6)
    return id_, im.size


# ---------- страница «Книга» ----------
# углы досок на сканах (слева-сверху, справа-сверху, справа-снизу, слева-снизу): выпрямление и обрезка, чёрных краёв скана нет
TITLES = {
    "titul1": ("cornell/0006", [(259, 261), (1749, 276), (1723, 2612), (238, 2610)]),
    "titul2": ("cornell/0223", [(433, 210), (1944, 195), (1995, 2403), (477, 2436)]),
    "titul3": ("pages/0417", [(248, 173), (1768, 207), (1716, 2497), (200, 2463)]),   # справа внизу страница загнута: край взят до сгиба
    "titul4": ("pages/0627", [(166, 227), (1740, 237), (1740, 2510), (140, 2488)]),
}
SPREAD = [("pages/0422", [(90, 30), (1800, 20), (1824, 2570), (130, 2600)]), ("pages/0423", [(40, 16), (1730, 84), (1680, 2636), (16, 2570)])]


def flat(scan, quad, w, h, lo, hi):
    g = cv2.imread(PH + scan + ".jpg", cv2.IMREAD_GRAYSCALE)
    M = cv2.getPerspectiveTransform(np.float32(quad), np.float32([(0, 0), (w * 2, 0), (w * 2, h * 2), (0, h * 2)]))
    g = cv2.warpPerspective(g, M, (w * 2, h * 2), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    A = cv2.resize(ink(g, lo=lo, hi=hi, rad=15).astype(np.float32), (w, h), interpolation=cv2.INTER_AREA)[..., None]
    return (np.float32(PAPER) * (1 - A) + np.float32(INK) * A).round().astype(np.uint8)


def kniga():
    os.makedirs(OUT + "kniga", exist_ok=True)
    size = {}
    for n, (scan, q) in TITLES.items():
        w = 900
        ln = lambda a, b: np.hypot(q[a][0] - q[b][0], q[a][1] - q[b][1])
        h = round(w * (ln(0, 3) + ln(1, 2)) / (ln(0, 1) + ln(3, 2)))
        Image.fromarray(flat(scan, q, w, h, .08, .85)).save(OUT + "kniga/" + n + ".webp", quality=80, method=6)
        size[n] = [w, h]
    sp = np.hstack([flat(s, q, 860, 1275, .13, .75) for s, q in SPREAD])
    # мягкая тень сгиба: видно, что это разворот
    x = np.abs(np.arange(sp.shape[1]) - 860.0)
    sp = (sp * (1 - .16 * np.exp(-x / 26))[None, :, None]).astype(np.uint8)
    Image.fromarray(sp).save(OUT + "kniga/razvorot.webp", quality=80, method=6)
    size["razvorot"] = [sp.shape[1], sp.shape[0]]
    im = Image.open(LIB + "books/iconologie/img/p1-63.webp").convert("RGB")     # Рипа 1677, «Flatterie»: копия, сама книга не меняется
    a = np.asarray(im)
    A = ink(cv2.cvtColor(a, cv2.COLOR_RGB2GRAY))
    o = np.zeros(a.shape[:2] + (4,), np.uint8)
    o[..., :3] = INK
    o[..., 3] = (A * 255).round()
    im = Image.fromarray(o)
    im.save(OUT + "kniga/ripa-lest.webp", quality=70, alpha_quality=90, method=6)
    size["ripa-lest"] = list(im.size)
    return size


# ---------- тексты ----------
def rows(f):
    r = {}
    for l in open(POD + f, encoding="utf-8").read().splitlines():
        if l.strip():
            k, *v = l.split("|")
            assert k not in r, k
            r[k] = v
    return r


def fr_sp(s):
    """Неразрывные пробелы французской пунктуации (только наши тексты)."""
    return re.sub(r" ([:;?»])", "\u00a0\\1", s).replace("« ", "«\u00a0")


def text():
    E = json.load(open(SRC + "entries.json", encoding="utf-8"))
    pro, smy = rows("prosto.txt"), rows("smysl.txt")
    ours = {"ru": {k: (v[1], v[0], (pro.get(k) or [""])[0]) for k, v in smy.items()}}
    for l in ("en", "fr"):
        ours[l] = {}
        for f in (l + "12.txt", l + "3.txt", l + "4.txt"):
            ours[l].update({k: tuple(v) for k, v in rows(f).items()})
    st = {l: {x["id"][4:]: x for x in json.load(open(POD + "istorii14" + ("" if l == "ru" else "_" + l) + ".json", encoding="utf-8"))} for l in LANGS}
    items, full = [], {(l, p): {} for l in LANGS for p in PARTS}
    for e in E:
        k = e["id"][4:]
        part = PARTS[e["century"] - 1]
        w = Image.open(SRC + "img/" + e["id"] + ".webp").size[0]
        it = {"id": k, "part": part, "n": e["num"], "page": "", "w": w, "la": e["motto"], "who": {}, "g": {}, "m": {}, "mo": {}}
        for l in LANGS:
            f = (lambda x: fr_sp(x.replace("'", "’"))) if l == "fr" else (lambda x: x.replace("'", "’"))
            s = st[l].get(k)
            if s:
                who, g, m = s["nazvanie"], s["smysl"], s["znachenie"]
                it.setdefault("st", {})[l] = {"w": f(s["na_gravyure"]), "p": [f(x) for x in s["istoriya"]]}
            else:
                who, g, m = ours[l][k]
            assert who and g and m, (k, l)
            it["who"][l], it["g"][l], it["m"][l] = f(who), f(g), f(m)
            it["mo"][l] = e[l]["motto"]
            full[l, part][k] = {"d": e[l]["distich"], "t": [b["s"] for b in e[l]["text"]]}
        it["fr"], it["ru"], it["en"] = (it["who"][l] for l in ("fr", "ru", "en"))     # общие поля библиотеки
        items.append(it)
    assert len(items) == 400
    os.makedirs(OUT + "text", exist_ok=True)
    dump = lambda f, d: open(OUT + f, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")) + "\n")
    for (l, p), d in full.items():
        assert len(d) == 100
        dump("text/%s-%s.json" % (l, p), d)
    dump("entries.json", {"items": items})
    B = json.load(open(POD + "kniga.json", encoding="utf-8"))
    fx = lambda v: fr_sp(v) if isinstance(v, str) else [fx(x) for x in v] if isinstance(v, list) else {a: fx(b) for a, b in v.items()}
    B["ui"]["fr"] = fx(B["ui"]["fr"])
    G = json.load(open(POD + "gruppy.json", encoding="utf-8"))
    for c, p in enumerate(PARTS, 1):      # в каждой части ровно её сто эмблем, без повторов и пропусков
        assert sorted(i for g in G[p] for i in g["ids"]) == ["%d-%03d" % (c, n) for n in range(1, 101)], p
        assert all(g[l] for g in G[p] for l in LANGS), p
    B["groups"] = {p: [{"n": {l: g[l] for l in LANGS}, "ids": g["ids"]} for g in G[p]] for p in PARTS}
    B["size"] = {n: list(Image.open(OUT + "kniga/" + n + ".webp").size) for n in list(TITLES) + ["razvorot", "ripa-lest"]}
    s = json.dumps(B, ensure_ascii=False, indent=1)
    s = re.sub(r'\[\s+("\d-\d{3}"(?:,\s+"\d-\d{3}")*)\s+\]', lambda m: "[" + re.sub(r"\s+", " ", m.group(1)) + "]", s)
    open(OUT + "book.json", "w", encoding="utf-8").write(s + "\n")
    print("тексты: 400")


if __name__ == "__main__":
    a = sys.argv[1:]
    for d in ("img", "thumb", "kniga", "text"):
        os.makedirs(OUT + d, exist_ok=True)
    if not a or a[0] == "img":
        ids = a[1:] or ["%d-%03d" % (c, n) for c in range(1, 5) for n in range(1, 101)]
        with ProcessPoolExecutor() as ex:
            print("гравюры:", len(list(ex.map(one_img, ids))))
    if not a or a[0] == "kniga":
        print(kniga())
    if not a or a[0] == "text":
        text()
