#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Веррьен: 433 рисунка, вырезанных заново, и последние правки текста вносятся в источники сборки.

  python3 tools/verrien_risunki.py [text|img|mono]   — без слова всё

Читает podacha/entries-do-risunkov.json, английский перевод и прежние листы монограмм из метки backup-before-verrien-risunki,
новые рисунки из _review/verrien-vyrezka (spisok.json). Пишет podacha/entries.json, img/, thumb/, mono/, tools/verrien_nomera.json
(номера картинок и листов для адресов) и журнал popravki/vneseno-risunki.json. Запускать можно сколько угодно раз: считает от прежних данных.
Лист монограмм: меняются только клетки новых знаков в слое прозрачности; слой цвета остаётся прежним байт в байт.
"""
import io, json, os, shutil, subprocess, sys
from multiprocessing import Pool
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KOM = os.path.expanduser("~/Projects/knigi-novye/verrien/komplekt/")
POD, DAT = KOM + "podacha/", os.path.expanduser("~/Projects/verrien/")
VYR = os.path.join(ROOT, "_review/verrien-vyrezka/")
TAG = "backup-before-verrien-risunki"
SP = json.load(open(VYR + "spisok.json", encoding="utf-8"))
ZN = [z for z in SP if z["vid"] == "znak"]
KA = [z["kod"] for z in SP if z["vid"] != "znak"]
GE = [z["kod"] for z in SP if z["vid"] == "gerb"]
SHEETS = sorted({int(z["kod"].split("-")[0]) for z in ZN})

RU = [("v1-15-10", "Она не обманывается в своих птенцах", "Он не обманывается в своих птенцах"), ("v1-11-3", "Он силён и прекрасен", "Она сильна и прекрасна"),
      ("v1-37-11", "Он скрывает яд под своим блеском", "Она скрывает яд под своим блеском"), ("v1-43-2", "Пусть никто не откроет то, что она заперла", "Пусть никто не откроет то, что он запер"),
      ("v1-16-13", "Хоть он и мал, но даёт крупные плоды", "Хоть оно и мало, но даёт крупные плоды"), ("v1-28-10", "Один среди многих", "Одна среди многих"),
      ("v1-60-11", "Всегда тот же", "Всегда то же"), ("v1-14-2", "Благоразумие позволяет им видеть во все стороны", "Благоразумие позволяет ей видеть во все стороны")]
TEXT = [(i, "motto_ru", a, b) for i, a, b in RU] + [
    ("v1-2-6", "motto", "Nil mihi vobiscam est", "Nil mihi vobiscum est"), ("v1-61-7", "motto", "Sot s’y sie", "Sot s’y fie"), ("v1-15-2", "fr", "Vn Aigle posé", "Vn Aigle posé avec ce mot")]
for i, e0, e1, f0, f1 in [
    ("3-i", "Indians in feathers", "Indians in feathers, a satyr in the shield", "Indiens à plumes", "Indiens à plumes, satyre dans l’écu"),
    ("7-i", "Satyr and griffin, a beetle in the shield", "Satyr and griffin, a beetle and a small beast in the shield", "Satyre et griffon, scarabée dans l’écu", "Satyre et griffon, scarabée et petit animal dans l’écu"),
    ("8-ii", "Stag and wolf, a lamb in the shield", "Stag and fox, a sheep in the shield", "Cerf et loup, agneau dans l’écu", "Cerf et renard, brebis dans l’écu"),
    ("9-i", "Two maidens, a grasshopper in the shield", "Woman with a palm branch and Fortune, a grasshopper in the shield", "Deux jeunes filles, sauterelle dans l’écu", "Femme à la palme et Fortune, sauterelle dans l’écu"),
    ("10-i", "Eagle and griffin, an owl in the shield", "Eagle and griffin, an eagle owl in the shield", "Aigle et griffon, hibou dans l’écu", "Aigle et griffon, grand-duc dans l’écu"),
    ("11-i", "Wolves, a rabbit in the shield", "Foxes, a hare in the shield", "Loups, lapin dans l’écu", "Renards, lièvre dans l’écu"),
    ("13-i", "Squirrel and cat, a cat in the shield", "Squirrel and cat, a bird on a cat’s back in the shield", "Écureuil et chat, chat dans l’écu", "Écureuil et chat, oiseau sur le dos d’un chat dans l’écu"),
    ("13-ii", "Bird of prey and parrot, a bird in the shield", "Pouter pigeon and parrot, a crested bird in the shield", "Rapace et perroquet, oiseau dans l’écu", "Pigeon boulant et perroquet, oiseau huppé dans l’écu"),
    ("15-i", "Sea horses, a leopard in the shield", "Sea dog and sea horse, a leopard in the shield", "Chevaux marins, léopard dans l’écu", "Chien marin et cheval marin, léopard dans l’écu")]:
    TEXT += [("v3-" + i, "en", e0, e1), ("v3-" + i, "fr", f0, f1)]


def text():
    from PIL import Image
    D = json.load(open(POD + "entries-do-risunkov.json", encoding="utf-8"))
    I = {x["id"]: x for x in D["items"]}
    log = []
    for i, f, a, b in TEXT:
        assert I[i][f] == a, (i, f, I[i][f])
        I[i][f] = b
        log.append([i, f, a, b])
    for i in GE:
        w, h = Image.open(VYR + "kartinki/img/%s.webp" % i).size
        r = round(w / h, 3)
        if r != I[i]["ratio"]:
            log.append([i, "ratio", I[i]["ratio"], r])
            I[i]["ratio"] = r
    json.dump(D, open(POD + "entries.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    json.dump(log, open(KOM + "popravki/vneseno-risunki.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    img = {"v1-53-6": 2, "v1-53-7": 2}
    img.update({i: 2 for i in KA})
    json.dump({"img": img, "thumb": {i: v for i, v in img.items() if i not in GE}, "mono": {str(s): 2 for s in SHEETS}},
              open(os.path.join(ROOT, "tools/verrien_nomera.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("полей", len(log), "из них размеров", sum(x[1] == "ratio" for x in log))


def img():
    for i in KA:
        shutil.copyfile(VYR + "kartinki/img/%s.webp" % i, POD + "img/%s.webp" % i)
        if i not in GE:
            shutil.copyfile(VYR + "kartinki/thumb/%s.webp" % i, POD + "thumb/%s.webp" % i)
    print("картинок", len(KA))


def chunks(b):
    p, r = 12, []
    while p < len(b):
        n = int.from_bytes(b[p + 4:p + 8], "little")
        r.append((b[p:p + 4], b[p + 8:p + 8 + n]))
        p += 8 + n + n % 2
    return r


def znak(kod, px, levels):
    """рисунок знака в клетке px: тот же тон, что на досках, одобренных владельцем; ступени прозрачности те же, что у всего листа"""
    import cv2, numpy as np
    g = 255 - cv2.imread(VYR + "znaki/%s.png" % kod, 0).astype(np.float32)
    g = np.clip((g - 18) * 255 / 205, 0, 255)
    g = cv2.resize(g, (px, px), interpolation=cv2.INTER_AREA)
    return levels[np.abs(g[..., None] - levels[None, None].astype(np.float32)).argmin(-1)].astype(np.uint8)


def sheet(s):
    import numpy as np
    from PIL import Image
    for k in "ph":
        old = subprocess.check_output(["git", "-C", DAT, "show", "%s:mono/%s%d.webp" % (TAG, k, s)])
        a = np.array(Image.open(io.BytesIO(old)).convert("RGBA"))
        px, n = a.shape[0] // 3, a[..., 3].copy()
        L = np.unique(n)
        mask = np.zeros(n.shape, bool)
        for z in ZN:
            g, q = map(int, z["kod"].split("-"))
            if g == s:
                c = (slice(q // 5 * px, q // 5 * px + px), slice(q % 5 * px, q % 5 * px + px))
                n[c] = znak(z["kod"], px, L)
                mask[c] = True
        b = a.copy()
        b[..., 3] = n
        f = io.BytesIO()
        Image.fromarray(b).save(f, "webp", quality=20, alpha_quality=100, method=6)
        alph = dict(chunks(f.getvalue()))[b"ALPH"]
        body = b"".join(t + len(d).to_bytes(4, "little") + d + b"\0" * (len(d) % 2) for t, d in ((t, alph if t == b"ALPH" else d) for t, d in chunks(old)))
        out = b"RIFF" + (4 + len(body)).to_bytes(4, "little") + b"WEBP" + body
        c = np.array(Image.open(io.BytesIO(out)).convert("RGBA"))
        assert (c[..., 3] == n).all() and (c[~mask] == a[~mask]).all(), (k, s)     # знаки вне списка те же точка в точку
        open(POD + "mono/%s%d.webp" % (k, s), "wb").write(out)
    return s


def mono():
    D = json.load(open(POD + "entries.json", encoding="utf-8"))
    M = {(m["sheet"], m["pos"]): m["l"] for m in D["mono"]}
    for z in ZN:
        assert M[tuple(map(int, z["kod"].split("-")))] == z["id"].split()[0], z["kod"]
    with Pool(4) as p:
        print("листов", len(p.map(sheet, SHEETS, chunksize=2)), "знаков", len(ZN))


if __name__ == "__main__":
    for f in sys.argv[1:] or ("text", "img", "mono"):
        {"text": text, "img": img, "mono": mono}[f]()
