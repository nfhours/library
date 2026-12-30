#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Камерарий «Символы и эмблемы» (1605): данные книги для сайта.

  python3 tools/build_camerarius.py            — всё
  python3 tools/build_camerarius.py text       — только тексты (book.json, entries.json, text/)
  python3 tools/build_camerarius.py img [1-001 …] — гравюры img/ и thumb/ (все или названные)
  python3 tools/build_camerarius.py thumb      — только лёгкие thumb/ для списков, img/ не трогает (после смены настроек поднять THUMB_V)
  python3 tools/build_camerarius.py oborot     — только 22 гравюры, где убран текст с оборота (OBOROT)
  python3 tools/build_camerarius.py kniga      — титулы, разворот и гравюры страницы «Книга»

Читает папку книги ~/Projects/knigi-novye/camerarius (entries.json, img/, podacha/) и сканы ~/Projects/photos/camerarius, ничего в них не меняет.
Пишет в репозиторий данных ~/Projects/camerarius (GitHub Pages, nfhours/camerarius):
  book.json            — сведения о книге, надписи и страница «Книга» на трёх языках (podacha/kniga.json), группы эмблем (podacha/gruppy.json)
  entries.json         — лёгкий список: подпись, слово-смысл, объяснение, история, девиз
  text/<язык>-<часть>.json — двустишие и полный текст, посимвольно из entries.json книги (во французском пробел внутри « » неразрывный)
  img/<id>.webp        — гравюра в полном размере: бумага прозрачна, краска одного цвета
  thumb/<id>.webp      — она же 400 px для списков
  kniga/               — титулы частей, разворот, медальон Рипы 1677, картины конца частей (podacha/konec)
"""
import json, os, re, shutil, sys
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
THUMB = dict(quality=20, alpha_quality=40, method=6)     # списки: весь рисунок в альфа-канале, вес задаёт alpha_quality
THUMB_V = 2                 # номер лёгких гравюр в адресе (?v=): настройки сменились — поднять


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


# ---------- текст с оборота ----------
# Гравюры, где просвечивал текст с оборота листа: у каждой свои настройки. Остальные 378 через oborot() не проходят.
#   rama  — кольцо бусин (доли половины ширины): его не трогаем
#   nebo  — контуры пустого неба, координаты 0..1000: здесь крошка на месте букв убирается сильнее
#   krome — прямоугольники внутри неба, где есть бледные линии самой гравюры
#   t0,t1 — с какой силы линия считается линией; rest — что остаётся от крошки
ODNA, DVE = (.895, 1.2), (.845, .935)     # один ряд бусин по краю; бусины и ещё одно кольцо снаружи
OBOROT = {
    "3-002": dict(nebo=[[(90, 330), (140, 240), (250, 130), (400, 80), (560, 75), (700, 110), (830, 200), (900, 300), (930, 420), (930, 480), (880, 480), (810, 470), (700, 500), (650, 480), (600, 440), (540, 400), (380, 430), (330, 480), (280, 490), (200, 440), (130, 440), (60, 470)]], krome=[(340, 235, 370, 252), (215, 410, 245, 428)]),
    "3-012": dict(nebo=[[(70, 420), (110, 300), (220, 160), (330, 100), (640, 90), (780, 140), (880, 250), (930, 400), (940, 560), (880, 600), (830, 440), (760, 420), (680, 440), (620, 400), (560, 310), (470, 290), (400, 330), (380, 420), (330, 480), (310, 440), (250, 440), (200, 500), (120, 530), (60, 540)]]),
    "3-031": dict(),      # всё небо в тонких линиях: только ослаблен
    "3-032": dict(nebo=[[(70, 420), (110, 280), (220, 150), (330, 90), (500, 75), (700, 110), (850, 210), (930, 380), (945, 500), (930, 560), (880, 560), (800, 555), (690, 560), (560, 570), (510, 555), (440, 580), (360, 610), (260, 560), (170, 570), (100, 620), (60, 560)]]),
    "3-033": dict(rama=DVE, nebo=[[(90, 340), (150, 230), (260, 150), (400, 95), (560, 90), (700, 125), (830, 220), (900, 320), (920, 400), (800, 385), (700, 355), (640, 370), (590, 380), (560, 360), (500, 325), (430, 335), (370, 350), (300, 380), (240, 375), (170, 350), (100, 365)]], krome=[(440, 85, 500, 112)]),
    "3-041": dict(nebo=[[(70, 470), (80, 350), (150, 220), (270, 130), (400, 85), (560, 75), (700, 110), (840, 210), (920, 350), (940, 480), (940, 560), (850, 540), (760, 580), (650, 610), (600, 580), (550, 560), (480, 600), (380, 660), (330, 660), (250, 610), (150, 585), (70, 600)]], krome=[(320, 230, 400, 290), (760, 240, 880, 280)]),
    "3-057": dict(nebo=[[(60, 440), (110, 300), (220, 160), (400, 80), (600, 80), (760, 140), (880, 260), (940, 420), (920, 430), (860, 410), (780, 440), (700, 500), (680, 440), (520, 340), (430, 350), (290, 420), (250, 520), (160, 520), (80, 560), (50, 520)]]),
    "3-058": dict(rama=DVE, nebo=[[(470, 420), (520, 350), (620, 380), (700, 430), (760, 460), (900, 330), (930, 450), (930, 570), (850, 545), (760, 545), (640, 590), (560, 580), (490, 560), (480, 480)], [(80, 420), (110, 330), (190, 350), (320, 430), (400, 420), (405, 560), (360, 555), (260, 490), (160, 455), (80, 475)], [(640, 110), (760, 160), (860, 270), (830, 270), (640, 230), (620, 200)]]),
    "3-059": dict(rama=DVE, nebo=[[(90, 430), (110, 330), (200, 190), (320, 110), (480, 90), (640, 105), (780, 180), (880, 300), (915, 420), (910, 600), (840, 640), (790, 610), (750, 590), (720, 630), (640, 660), (560, 680), (500, 650), (430, 620), (380, 650), (310, 670), (200, 620), (110, 660), (85, 560)]], krome=[(190, 275, 290, 325), (240, 215, 310, 265)]),
    "3-060": dict(),      # дым, облака и холмы из тончайших линий: только ослаблен
    "3-061": dict(rama=DVE, nebo=[[(350, 150), (480, 90), (640, 110), (780, 200), (880, 330), (910, 440), (890, 500), (820, 525), (740, 515), (680, 545), (650, 520), (620, 440), (560, 360), (480, 320), (420, 230)]]),
    "3-063": dict(nebo=[[(110, 340), (130, 270), (240, 270), (460, 275), (480, 330), (560, 365), (660, 370), (850, 372), (910, 400), (900, 440), (800, 425), (740, 415), (670, 440), (600, 405), (520, 385), (430, 400), (380, 400), (300, 385), (230, 400), (200, 420), (190, 385), (130, 400), (80, 430)]]),
    "3-071": dict(nebo=[[(80, 380), (110, 290), (160, 245), (380, 265), (480, 270), (640, 255), (800, 260), (870, 290), (920, 380), (930, 430), (840, 435), (730, 405), (640, 430), (580, 390), (520, 370), (440, 405), (380, 430), (330, 405), (250, 385), (170, 420), (140, 450), (70, 450)]]),
    "3-085": dict(nebo=[[(420, 110), (560, 80), (700, 110), (830, 200), (910, 330), (940, 480), (930, 600), (860, 580), (780, 575), (700, 600), (610, 585), (600, 350), (690, 370), (600, 290), (650, 190), (560, 150), (470, 190), (380, 150), (320, 110)]], krome=[(815, 440, 870, 500), (765, 235, 840, 295), (620, 80, 670, 125)]),
    "4-005": dict(nebo=[[(80, 350), (120, 240), (220, 140), (350, 85), (520, 70), (680, 110), (820, 200), (900, 310), (930, 400), (700, 395), (520, 390), (350, 370), (200, 355)]], krome=[(360, 70, 440, 125), (465, 120, 500, 145)]),
    "4-007": dict(nebo=[[(330, 270), (340, 210), (550, 215), (560, 180), (420, 170), (430, 90), (520, 70), (650, 90), (800, 180), (890, 300), (930, 440), (930, 465), (700, 470), (490, 470), (430, 420), (350, 380), (300, 380), (280, 360), (340, 330)]], krome=[(355, 340, 440, 385)]),
    "4-008": dict(rama=DVE, nebo=[[(110, 350), (140, 260), (240, 160), (360, 110), (500, 90), (640, 110), (780, 180), (870, 290), (900, 400), (900, 440), (820, 480), (760, 460), (750, 410), (630, 380), (560, 380), (500, 370), (520, 300), (460, 250), (390, 300), (390, 400), (370, 450), (300, 450), (240, 475), (150, 410), (90, 390)]]),
    "4-009": dict(nebo=[[(90, 280), (150, 190), (270, 110), (420, 75), (580, 75), (720, 110), (850, 210), (920, 330), (940, 440), (910, 430), (900, 380), (860, 360), (820, 420), (640, 430), (560, 425), (540, 390), (480, 330), (340, 330), (380, 400), (310, 345), (250, 330), (180, 310), (150, 280), (110, 280)]], krome=[(265, 180, 318, 230)]),
    "4-010": dict(nebo=[[(310, 150), (330, 120), (450, 75), (620, 80), (760, 140), (830, 200), (790, 220), (750, 205), (690, 245), (620, 290), (480, 295), (330, 300), (290, 270), (330, 220), (340, 170)], [(180, 160), (250, 110), (230, 150), (210, 200), (210, 250), (120, 250)]]),
    "4-011": dict(nebo=[[(130, 245), (200, 150), (320, 95), (480, 75), (640, 90), (780, 150), (860, 225), (760, 232), (750, 150), (690, 160), (670, 225), (400, 245)]], krome=[(300, 110, 332, 158)]),
    "4-018": dict(rama=(.835, .935), nebo=[[(85, 425), (100, 330), (170, 220), (290, 130), (430, 95), (600, 95), (740, 150), (850, 260), (900, 360), (850, 360), (800, 400), (740, 405), (700, 420), (640, 430), (590, 398), (530, 400), (420, 435), (250, 440)]]),
    "4-082": dict(nebo=[[(70, 400), (110, 260), (230, 130), (400, 75), (560, 70), (720, 110), (860, 230), (930, 380), (940, 440), (890, 430), (820, 405), (760, 430), (720, 450), (640, 440), (600, 400), (540, 380), (480, 395), (430, 440), (420, 490), (370, 510), (340, 540), (260, 590), (210, 560), (240, 480), (250, 370), (180, 370), (120, 390)]], krome=[(285, 265, 425, 350), (500, 385, 575, 412), (140, 200, 245, 260)]),
}
IMG_V = 2       # номер этих 22 картинок в адресе (?v=): поднять при каждой их пересборке с новыми настройками, иначе у людей останется старая из кеша


def lines(b, n=16, size=23):
    """Сила линии в точке: лучшее среднее вдоль короткого отрезка. У линии гравюры высокая, у крошки низкая."""
    best, c = np.zeros_like(b), size // 2
    for t in range(n):
        k = np.zeros((size, size), np.float32)
        dx, dy = np.cos(np.pi * t / n) * c, np.sin(np.pi * t / n) * c
        cv2.line(k, (int(round(c - dx)), int(round(c - dy))), (int(round(c + dx)), int(round(c + dy))), 1, 1)
        best = np.maximum(best, cv2.filter2D(b, -1, k / k.sum()))
    return best


def oborot(A, rama=ODNA, nebo=(), krome=(), t0=.055, t1=.12, rest=.12):
    """Убирает текст с оборота. Буквы с оборота широкие и размытые, линии гравюры тонкие и резкие:
    вычитается широкая бледная основа (линия поверх неё остаётся целой), потом ослабляется то, что не похоже ни на линию, ни на точку краски."""
    a = A.astype(np.float32)
    h, w = a.shape
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (6, 6))
    o = cv2.GaussianBlur(cv2.morphologyEx(cv2.GaussianBlur(a, (0, 0), .8), cv2.MORPH_OPEN, k), (0, 0), 1)
    o *= np.clip((.42 - o) / .16, 0, 1)                 # тёмное пятно — краска самой гравюры
    b = np.clip((a - o) / (1 - o), 0, 1)
    R = lines(b)
    pk = cv2.dilate(cv2.GaussianBlur(b, (0, 0), .7), np.ones((5, 5)))
    step = lambda x, lo, hi: np.clip((x - lo) / (hi - lo), 0, 1)
    soft = lambda x: cv2.GaussianBlur(cv2.dilate(x, np.ones((3, 3))), (0, 0), .8)
    m = rest + (1 - rest) * soft(np.maximum(step(R, t0, t1), step(pk, .22, .4)))
    if nebo:
        z = np.zeros((h, w), np.uint8)
        for q in nebo:
            cv2.fillPoly(z, [np.int32(np.float32(q) * w / 1000)], 1)
        for x0, y0, x1, y1 in krome:
            z[y0 * h // 1000:y1 * h // 1000, x0 * w // 1000:x1 * w // 1000] = 0
        n, l, st, _ = cv2.connectedComponentsWithStats((b > .5).astype(np.uint8), connectivity=8)
        big = (st[:, 4] >= 60)[l] & (l > 0)              # фигуры и всё рядом с ними — не пустое небо
        z = z * step(cv2.distanceTransform((~big).astype(np.uint8), cv2.DIST_L2, 5), 8, 16)
        z = cv2.GaussianBlur(z.astype(np.float32), (0, 0), 2)
        m = m * (1 - z) + z * soft(np.maximum(step(R, .16, .26), step(pk, .35, .55)))
    Y, X = np.mgrid[:h, :w]
    r = np.hypot(X - w / 2 + .5, Y - h / 2 + .5) / (w / 2)
    f = step(r, rama[0] - .008, rama[0]) * step(-r, -rama[1] - .008, -rama[1])       # рамка из бусин как была
    return np.clip(a * f + b * m * (1 - f), 0, 1)


def engraving(id_):
    im = Image.open(SRC + "img/cam-" + id_ + ".webp").convert("RGBA")
    a = np.asarray(im)
    g = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2GRAY)
    m = a[..., 3] > 128
    ys, xs = np.nonzero(m)
    cx, cy, r = xs.mean(), ys.mean(), np.sqrt(m.sum() / np.pi)
    A = ink(g, m)
    if id_ in OBOROT:
        A = oborot(A, **OBOROT[id_])
    Y, X = np.mgrid[:g.shape[0], :g.shape[1]]
    A *= np.clip((r - 2 - np.hypot(X - cx, Y - cy)) / 8, 0, 1)     # чистый круглый край вместо ступенчатого
    o = np.zeros(a.shape, np.uint8)
    o[..., :3] = INK
    o[..., 3] = (A * 255).round()
    return Image.fromarray(o)


def one_thumb(id_, im=None):
    im = im or engraving(id_)
    im.resize((400, 400), Image.LANCZOS).save(OUT + "thumb/" + id_ + ".webp", **THUMB)
    return id_, im.size


def one_img(id_):
    im = engraving(id_)
    im.save(OUT + "img/" + id_ + ".webp", quality=60, alpha_quality=90, method=6)
    return one_thumb(id_, im)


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


def fr_kv(s):
    """Полный текст: кавычка не отрывается от слова; остальное — посимвольно как в книге."""
    return s.replace("« ", "«\u00a0").replace(" »", "\u00a0»") if isinstance(s, str) else [fr_kv(x) for x in s]


KONEC = ("k1", "k2", "k3", "k4", "polosa")     # конец части: картины с титулов (podacha/konec, вырезаны владельцем) и узор под «Книгой»


def konec():
    for n in KONEC:
        shutil.copyfile(POD + "konec/" + n + ".webp", OUT + "kniga/" + n + ".webp")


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
            q = fr_kv if l == "fr" else lambda x: x
            it["mo"][l] = q(e[l]["motto"])
            full[l, part][k] = {"d": q(e[l]["distich"]), "t": [q(b["s"]) for b in e[l]["text"]]}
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
    B["size"] = {n: list(Image.open(OUT + "kniga/" + n + ".webp").size) for n in list(TITLES) + ["razvorot", "ripa-lest", *KONEC]}
    B["imgV"] = {i: IMG_V for i in OBOROT}
    B["thumbV"] = THUMB_V
    s = json.dumps(B, ensure_ascii=False, indent=1)
    s = re.sub(r'\[\s+("\d-\d{3}"(?:,\s+"\d-\d{3}")*)\s+\]', lambda m: "[" + re.sub(r"\s+", " ", m.group(1)) + "]", s)
    open(OUT + "book.json", "w", encoding="utf-8").write(s + "\n")
    print("тексты: 400")


if __name__ == "__main__":
    a = sys.argv[1:]
    for d in ("img", "thumb", "kniga", "text"):
        os.makedirs(OUT + d, exist_ok=True)
    if not a or a[0] in ("img", "oborot"):
        ids = list(OBOROT) if a and a[0] == "oborot" else a[1:] or ["%d-%03d" % (c, n) for c in range(1, 5) for n in range(1, 101)]
        with ProcessPoolExecutor() as ex:
            print("гравюры:", len(list(ex.map(one_img, ids))))
    if a and a[0] == "thumb":
        with ProcessPoolExecutor() as ex:
            print("лёгкие гравюры:", len(list(ex.map(one_thumb, a[1:] or ["%d-%03d" % (c, n) for c in range(1, 5) for n in range(1, 101)]))))
    if not a or a[0] == "kniga":
        print(kniga())
    if not a or a[0] in ("kniga", "text"):
        konec()
    if not a or a[0] == "text":
        text()
