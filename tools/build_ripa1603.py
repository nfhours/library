#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Рипа 1603: нарезка гравюр из рамок crops.json (правятся в tools/crop-editor: python3 tools/crop-editor/server.py ripa1603)
и поля для сайта.

  python3 tools/build_ripa1603.py          — гравюры (img/, thumb/, engravings.json)
  python3 tools/build_ripa1603.py site     — поля для сайта в entries.json и book.json (см. site() ниже);
                                             запускать после конвейера _text и build_ru.py (поля зависят от text_ru)

Читает books/ripa1603/_crops/crops.json (рамки в % исходного кадра ~/Projects/photos/ripa1603/<ключ>, ключи IA/NNNN.jpg — копия Internet Archive, Duke; прежние H/… — Heidelberg),
режет оригиналы и пишет в репозиторий данных ~/Projects/ripa-1603/ (публикуется на GitHub Pages):
  img/<скан>_<k>.webp        — гравюра (длинная сторона ≤ 1600)
  thumb/<скан>_<k>_t.webp    — миниатюра (ширина 240)
  engravings.json            — список: file, scan, printed, k, статьи-кандидаты (по entries.json)
Рамка с noPlate=true пропускается. Пересборка идемпотентна: файлы, которых больше нет в crops.json, удаляются.
"""
import json, os, re, sys
from PIL import Image

LIB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.expanduser("~/Projects/ripa-1603/")
PH = os.path.expanduser("~/Projects/photos/ripa1603/")
CROPS = LIB + "/books/ripa1603/_crops/crops.json"


def main():
    crops = json.load(open(CROPS))
    pm = {r["scan"]: r for r in json.load(open(OUT + "pagemap.json"))}
    ent = json.load(open(OUT + "entries.json"))["items"]
    by_page = {}
    for e in ent:
        if e.get("page"): by_page.setdefault(str(e["page"]), []).append(e["id"])
    for d in ("img", "thumb"): os.makedirs(OUT + d, exist_ok=True)
    keep, eng = set(), []
    for key in sorted(crops):
        rec = crops[key]
        if rec.get("noPlate") or not rec.get("boxes"): continue
        scan = int(re.search(r"(\d{4})[_.]", key).group(1))
        im = Image.open(PH + key).convert("RGB"); W, H = im.size
        for k, b in enumerate(rec["boxes"], 1):
            x0, y0 = round(b["x"] / 100 * W), round(b["y"] / 100 * H)
            x1, y1 = round((b["x"] + b["w"]) / 100 * W), round((b["y"] + b["h"]) / 100 * H)
            c = im.crop((max(0, x0), max(0, y0), min(W, x1), min(H, y1)))
            c.thumbnail((1600, 1600), Image.LANCZOS)
            name = "%04d_%d" % (scan, k)
            c.save(OUT + "img/%s.webp" % name, quality=80, method=6)
            t = c.copy(); t.thumbnail((240, 360), Image.LANCZOS); t.save(OUT + "thumb/%s_t.webp" % name, quality=55, method=6)
            keep.add(name)
            pr = (pm.get(scan) or {}).get("printed")
            eng.append({"file": name, "scan": scan, "k": k, "printed": pr, "label": b.get("label"),
                        "articles_on_page": by_page.get(str(pr), []), "size": list(c.size)})
    for d, suf in (("img", ""), ("thumb", "_t")):
        for f in os.listdir(OUT + d):
            if f.endswith(".webp") and f[:-5 - len(suf)] not in keep: os.remove(OUT + d + "/" + f)
    json.dump(eng, open(OUT + "engravings.json", "w"), ensure_ascii=False, indent=0)
    print("гравюр:", len(eng))


# --- поля для сайта (код сайта — app.js, ветка isR3; образец — books/iconologie) ---------------------------------
RU = LIB + "/books/ripa1603/_translation/ru/"
SITE_FIELDS = ("part", "num", "flag", "group", "group_fr", "group_page", "scans", "caption", "qm_ru", "links_ru", "links_it", "page_site")

BOOK = {
    "idPrefix": "r",
    "viewer": "figure",
    "flatGroups": True,
    "origField": "text_it",
    "origLang": "it",
    "pagesDir": "scans/",
    "coverTitle": {"ru": "Иконология", "en": "Iconologia", "fr": "Iconologie"},
    "coverKicker": "Iconologia",
    "subtitleDraft": {"ru": "Черновик", "en": "Draft", "fr": "Brouillon"},
    "subtitle": {
        "ru": "Чезаре Рипа, «Иконология», Рим, 1603, у Лепидо Фачи — первое иллюстрированное издание: пересмотренное автором, дополненное более чем 400 новыми образами и украшенное гравюрами. Свод аллегорий — добродетели, пороки, страсти и отвлечённые понятия в виде фигур с атрибутами — «для поэтов, живописцев, скульпторов и других».",
        "en": "Cesare Ripa, Iconologia, Rome, 1603, printed by Lepido Facii — the first illustrated edition: revised by the author, enlarged by more than 400 new images and adorned with engravings. A compendium of allegories — virtues, vices, passions and abstract ideas given the form of figures with attributes — “for poets, painters, sculptors and others.”",
        "fr": "Cesare Ripa, Iconologia, Rome, 1603, chez Lepido Facii — la première édition illustrée : revue par l'auteur, augmentée de plus de 400 nouvelles images et ornée de gravures. Un recueil d'allégories — vertus, vices, passions et notions abstraites figurés sous forme de personnages avec leurs attributs — « pour les poètes, peintres, sculpteurs et autres ».",
    },
    "subtitleMore": {
        "ru": "Сканы — экземпляр Библиотеки Гейдельбергского университета (Universitätsbibliothek Heidelberg, C 5456 A RES; Public Domain Mark 1.0). Текст каждой страницы сверен с экземпляром Университета Дьюка в Internet Archive.\nИтальянский текст расшифрован по сканам; русский перевод сделан для всех 664 статей, английский и французский готовятся.",
        "en": "Scans: the copy of Heidelberg University Library (Universitätsbibliothek Heidelberg, C 5456 A RES; Public Domain Mark 1.0). The text of every page has been checked against the Duke University copy in the Internet Archive.\nThe Italian text is transcribed from the scans; the Russian translation covers all 664 articles, the English and French translations are in preparation.",
        "fr": "Numérisations : l'exemplaire de la bibliothèque de l'université de Heidelberg (Universitätsbibliothek Heidelberg, C 5456 A RES ; Public Domain Mark 1.0). Le texte de chaque page a été collationné avec l'exemplaire de l'université Duke sur Internet Archive.\nLe texte italien est transcrit d'après les numérisations ; la traduction russe couvre les 664 articles, les traductions anglaise et française sont en préparation.",
    },
    "trPending": {
        "en": {"head": "Italian original", "note": "The English translation is in preparation; the original Italian text of 1603 is shown below."},
        "fr": {"head": "Original italien", "note": "La traduction française est en préparation ; le texte italien original de 1603 est donné ci-dessous."},
    },
}


def _letter(t):
    import unicodedata
    c = unicodedata.normalize("NFD", t.strip().lstrip("§"))[0].upper()
    return {"J": "I", "V": "U"}.get(c, c)


def _groups(items):
    """Буквы-группы списка в порядке книги. Книга алфавитна, но вставные статьи (реки, варианты) разрывают ряд:
    статья вне самой длинной неубывающей цепочки букв получает букву предыдущей статьи."""
    L = [_letter(i["title"]) for i in items]
    n = len(L); best = [1] * n; prev = [-1] * n
    for i in range(n):
        for j in range(max(0, i - 200), i):
            if L[j] <= L[i] and best[j] + 1 > best[i]:
                best[i], prev[i] = best[j] + 1, j
    k = max(range(n), key=lambda i: best[i]); keep = set()
    while k >= 0: keep.add(k); k = prev[k]
    out, cur = [], L[0]
    for i in range(n):
        if i in keep: cur = L[i]
        out.append(cur)
    return out


def _qm(idx):
    f = RU + idx + ".md"
    if not os.path.exists(f): return {}
    m = re.search(r"## Сомнительные места\n(.*?)(\n## |\Z)", open(f, encoding="utf-8").read(), re.S)
    res = {}
    for ln in (m.group(1).splitlines() if m else []):
        mm = re.match(r"- \[\?(\d+)\]\s*(.*)", ln)
        if not mm: continue
        t = mm.group(2).strip()
        for a, b in (("снимком", "сканом"), ("снимке", "скане"), ("снимка", "скана"), ("снимку", "скану"), ("снимок", "скан"), ("снимков", "сканов"), ("снимки", "сканы")):
            t = re.sub(r"\b%s H\b" % a, b, t); t = re.sub(r"\b%s\b" % a, b, t)
        res[mm.group(1)] = t
    return res


SEE_RU = re.compile(r"([Сс]мотри «)([^»]+)»")
SEE_IT = re.compile(r"\b(?:[Vv]edi|VEDI)\b[^.]*?(?=\s*\.|$)")
NOT_ART = re.compile(r"Pier|Erizzo|Apolline|Mattheo")


def site():
    path = OUT + "entries.json"
    raw = open(path, encoding="utf-8").read(); data = json.loads(raw)
    items = data["items"]
    by_ru = {}
    for e in items: by_ru.setdefault(e["ru"], []).append(e["id"])
    groups = _groups(items)
    have = set(os.listdir(OUT + "scans"))
    pm = {r["scan"]: r for r in json.load(open(OUT + "pagemap.json"))}
    st = dict(links=0, links_it=0, qm=0, scans=0, caption=0)
    for e, g in zip(items, groups):
        if e.pop("page_site", None): e["page"] = None   # страница, проставленная прошлым запуском, — заново
        for k in SITE_FIELDS: e.pop(k, None)
        if not e.get("page") and e.get("text_src"):
            # в указателе «eodem» (r168–r170) — страница по скану начала статьи
            pr = (pm.get(int(e["text_src"][0]["scan"][0])) or {}).get("printed")
            if pr: e["page"] = int(pr) if str(pr).isdigit() else pr; e["page_site"] = True
        e.update(part=1, num="", flag="", group=g, group_fr="", group_page="")
        sc = set()
        for seg in e.get("text_src", []):
            a, z = int(seg["scan"][0]), int(seg["scan"][1]); sc.update(range(a, z + 1))
        for f in e.get("img", []): sc.add(int(f[:4]))
        e["scans"] = ["%04d.webp" % x for x in sorted(sc) if "%04d.webp" % x in have]
        st["scans"] += len(e["scans"])
        cap = [p["text"].strip() for p in e.get("plate_titles", []) if p.get("caption")]
        if cap: e["caption"] = " · ".join(cap); st["caption"] += 1
        qm = _qm(e["id"])
        if qm: e["qm_ru"] = qm; st["qm"] += len(qm)
        lr, li = [], []
        for k, p in enumerate(e.get("text_ru", [])):
            here = [m for m in SEE_RU.finditer(p) if len(by_ru.get(m.group(2), [])) == 1]
            for m in here: lr.append([m.group(1), m.group(2), by_ru[m.group(2)][0]])
            pi = e["text_it"][k] if k < len(e.get("text_it", [])) else ""
            iv = [m.group(0).strip() for m in SEE_IT.finditer(pi) if not NOT_ART.search(m.group(0))]
            if here and len(iv) == len(here):
                for m, t in zip(here, iv): li.append(["", t, by_ru[m.group(2)][0]])
        if lr: e["links_ru"] = lr; st["links"] += len(lr)
        if li: e["links_it"] = li; st["links_it"] += len(li)
    tail = raw[len(raw.rstrip("\n")):]
    open(path, "w", encoding="utf-8").write(json.dumps(data, ensure_ascii=False, indent=1) + tail)
    bp = OUT + "book.json"; braw = open(bp, encoding="utf-8").read(); b = json.loads(braw)
    b.update(BOOK)
    open(bp, "w", encoding="utf-8").write(json.dumps(b, ensure_ascii=False, indent=1) + braw[len(braw.rstrip("\n")):])
    print("статей", len(items), "| букв", len(set(groups)), "| сканов в статьях", st["scans"], "| подписей", st["caption"],
          "| ссылок ru", st["links"], "it", st["links_it"], "| пояснений к °", st["qm"])


if __name__ == "__main__":
    site() if sys.argv[1:2] == ["site"] else main()
