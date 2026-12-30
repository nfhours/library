#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Данные книги «Символы и емблемата» (Амстердам, 1705) для сайта.

  python3 tools/build_symbola1705.py          — всё
  python3 tools/build_symbola1705.py text     — только тексты (book.json, entries.json)

Читает ~/Projects/knigi-novye/symbola1705: тексты (kniga.json) и английские и французские строки — komplekt2/podacha, гравюры и русские строки — komplekt/podacha.
Тексты уже готовы: здесь они не правятся и не сокращаются; в комплектах ничего не меняется.
entries.json из папки книги не читается: голландское title на сайте не показывается.
Пишет в репозиторий данных ~/Projects/symbola1705 (GitHub Pages, nfhours/symbola1705):
  book.json    — сведения о книге, надписи и страница «Книга» (ui), вкладки и группы (tabs), стена тем (wall)
  entries.json — 840 гравюр: смысл, что нарисовано, девиз на восьми языках, пояснение, рассказ; s — ширина строки из книги и её куски по словам;
                 o — то же для английской и французской строки (у № 168 английской в книге нет). Старый код сайта поле o не читает
  img/ thumb/ str/  — гравюра, 400 px для списков, строка девиза из книги (как в комплекте); str/en/ str/fr/ — строки на этих языках, высота 66
  stena/       — гравюры стены тем и страницы «Книга», 560 px, бумага прозрачна (в комплекте те же с залитым фоном)
  kniga/       — титул и страница с подписями;  lib-thumb.webp — карточка для главной (копия: books/_lib/symbola1705.webp)
"""
import json, os, re, shutil, sys
from PIL import Image

POD = os.path.expanduser("~/Projects/knigi-novye/symbola1705/komplekt/podacha/")
POD2 = os.path.expanduser("~/Projects/knigi-novye/symbola1705/komplekt2/podacha/")
OUT = os.path.expanduser("~/Projects/symbola1705/")
LIB = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "books/_lib/symbola1705.webp")
LANGS = ("ru", "en", "fr")
THEMES = ("love", "plant", "bird", "beast", "thing", "arms", "hero", "snake", "sky", "sea")
MOTTO = ("ru", "la", "fr", "it", "es", "nl", "en", "de")
KN = {"k43.webp": 43, "k8.webp": 8, "k627.webp": 627}     # круги страницы «Книга»
CARD = 43                                                  # карточка: орёл над пушкой
META = {
    "title": {"original": "Symbola et emblemata", "ru": "Символы и емблемата (1705)", "en": "Symbols and Emblems (1705)", "fr": "Symboles et emblèmes (1705)"},
    "author": "", "year": 1705, "libThumb": "lib-thumb.webp",
    "libTitle": {"ru": "Символы и емблемата (1705)", "en": "Symbols and Emblems (1705)", "fr": "Symboles et emblèmes (1705)"},
    "libDesc": {"ru": "840 маленьких гравюр с девизами на восьми языках. Напечатана для России по указу Петра Великого",
                "en": "840 small engravings with mottoes in eight languages, printed for Russia by order of Peter the Great",
                "fr": "840 petites gravures avec des devises en huit langues, imprimées pour la Russie sur ordre de Pierre le Grand"}}
# подписи только для чтения вслух, на экране их нет (как у Камерария)
ARIA = {"ru": {"views": "Вид списка", "pager": "Листание гравюр"}, "en": {"views": "View", "pager": "Browse the engravings"}, "fr": {"views": "Affichage", "pager": "Parcourir les gravures"}}


def nn(i):
    return "%04d" % int(i)


def book_page(parts, lang):
    """Разметка «Книги» из комплекта: заголовок раздела — отдельно, классы — свои, картинкам — адрес, размер и подпись. Слова не меняются."""
    out = []
    for h in parts:
        m = re.match(r"<h2[^>]*>(.*?)</h2>", h)
        t = m.group(1) if m else ""
        h = h[m.end():] if m else h.replace("<h1 data-h>", '<h1 data-anchor="h">')
        h = re.sub(r' style="[^"]*"', "", h)
        h = re.sub(r'class="(\w+)"', lambda x: 'class="ic-sym-%s"' % x.group(1), h)

        def img(x):
            s = x.group(0)
            f = re.search(r'src="([^"]+)"', s).group(1)
            p = "stena/%s.webp" % nn(KN[f]) if f in KN else "kniga/" + f
            w, hh = Image.open(OUT + p).size
            s = re.sub(r' (width|height)="\d+"', "", s)
            return s.replace('src="%s"' % f, 'src="{base}%s" width="%d" height="%d" decoding="async"%s' % (p, w, hh, "" if f == "titul.webp" else ' loading="lazy"'))
        out.append({"t": t, "h": re.sub(r"<img[^>]*>", img, h)})
    return out


def text():
    K = json.load(open(POD2 + "kniga.json", encoding="utf-8"))
    S = json.load(open(POD + "str.json", encoding="utf-8"))
    E, T = K["emblems"], K["tabs"]
    O = json.load(open(POD2 + "str-en-fr.json", encoding="utf-8"))
    assert set(O) == {"en", "fr"} and set(O["fr"]) == {nn(i) for i in range(1, 841)} and set(O["fr"]) - set(O["en"]) == {"0168"} and not set(O["en"]) - set(O["fr"])
    assert sorted(map(int, E)) == list(range(1, 841))
    assert sorted(i for t in THEMES for g in T[t]["groups"] for i in g["ids"]) == list(range(1, 841))     # в темах каждая ровно один раз
    odd = [i for g in T["odd"]["groups"] for i in g["ids"]]
    assert len(set(odd)) == len(odd)
    items = []
    for i in range(1, 841):
        e, (w, parts) = E[str(i)], S[str(i)]
        assert all(e[f][l].strip() for f in ("mean", "who") for l in LANGS) and e["motto"]["ru"], i
        sw, sh = Image.open(POD + "str/%s.webp" % nn(i)).size
        assert abs(sw / sh / (w / 122) - 1) < .02, i     # размеры в str.json — в точках скана (высота 122), файл может быть мельче
        it = {"id": nn(i), "who": e["who"], "mean": e["mean"], "mo": [e["motto"].get(k, "") for k in MOTTO], "w": Image.open(POD + "big/%s.webp" % nn(i)).size[0], "s": [w, parts]}
        it["o"] = {}
        for l in ("en", "fr"):
            if nn(i) not in O[l]:
                assert not e["motto"][l], i
                continue
            ow, op = O[l][nn(i)]
            assert e["motto"][l] and Image.open(POD2 + "str/%s/%s.webp" % (l, nn(i))).size == (ow, 66), (i, l)     # здесь полосы в натуральную величину
            assert op and all(x >= 0 and w > 0 and g >= 0 and x + w <= ow for x, w, g in op), (i, l)
            it["o"][l] = [ow, op]
        for f in ("note", "story"):
            if e[f]["ru"]:
                assert all(e[f][l] for l in LANGS), (i, f)
                it[f] = e[f]
        if e.get("guess"):
            it["guess"] = 1
        items.append(it)
    assert sum(1 for x in items if "guess" in x) == 18
    json.dump({"items": items}, open(OUT + "entries.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    ui = {}
    for l in LANGS:
        u = dict(K["ui"][l])
        u["BOOK"] = book_page(u["BOOK"], l)
        ui[l] = {**u, **ARIA[l]}
    tab = lambda t: {"title": T[t]["title"], "groups": [{"n": g["n"], "ids": [nn(i) for i in g["ids"]]} for g in T[t]["groups"]]}
    B = {"slug": "symbola1705", **META, "ui": ui, "themes": list(THEMES), "tabs": {t: tab(t) for t in ("odd",) + THEMES},
         "wall": {t: nn(K["wall"][t]) for t in THEMES}, "all": K["all"], "sheets": K["sheets"]}
    s = json.dumps(B, ensure_ascii=False, indent=1)
    s = re.sub(r'\[\s+("\d{4}"(?:,\s+"\d{4}")*)\s+\]', lambda m: "[" + re.sub(r"\s+", " ", m.group(1)) + "]", s)
    open(OUT + "book.json", "w", encoding="utf-8").write(s + "\n")
    print("тексты:", len(items))


def pics():
    K = json.load(open(POD2 + "kniga.json", encoding="utf-8"))
    for a, b in (("big", "img"), ("thumb", "thumb"), ("str", "str")):
        os.makedirs(OUT + b, exist_ok=True)
        for i in range(1, 841):
            shutil.copyfile(POD + "%s/%s.webp" % (a, nn(i)), OUT + "%s/%s.webp" % (b, nn(i)))
    for l in ("en", "fr"):
        os.makedirs(OUT + "str/" + l, exist_ok=True)
        for f in sorted(os.listdir(POD2 + "str/" + l)):
            if f.endswith(".webp"):
                shutil.copyfile(POD2 + "str/%s/%s" % (l, f), OUT + "str/%s/%s" % (l, f))
    for d in ("kniga", "stena"):
        os.makedirs(OUT + d, exist_ok=True)
    for f in ("titul.webp", "stranica.webp"):
        shutil.copyfile(POD + "kniga/" + f, OUT + "kniga/" + f)
    for i in sorted(set(K["wall"].values()) | set(KN.values())):
        Image.open(POD + "big/%s.webp" % nn(i)).convert("RGBA").resize((560, 560), Image.LANCZOS).save(OUT + "stena/%s.webp" % nn(i), quality=40, alpha_quality=70, method=6)
    c = Image.new("RGB", (220, 322), (240, 234, 219))     # как у соседних карточек: рисунок на бумаге
    g = Image.open(POD + "big/%s.webp" % nn(CARD)).convert("RGBA").resize((204, 204), Image.LANCZOS)
    c.paste(g, (8, 59), g)
    c.save(OUT + "lib-thumb.webp", quality=88, method=6)
    shutil.copyfile(OUT + "lib-thumb.webp", LIB)
    print("картинки: 840 × 3, строки en и fr, стена, «Книга», карточка")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    if sys.argv[1:] != ["text"]:
        pics()
    text()
