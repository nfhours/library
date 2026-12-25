#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Рипа 1603: нарезка гравюр из рамок crops.json (правятся в tools/crop-editor: python3 tools/crop-editor/server.py ripa1603)
и поля для сайта.

  python3 tools/build_ripa1603.py          — гравюры (img/, thumb/, engravings.json)
  python3 tools/build_ripa1603.py only 0306_1 0185_1 …  — пересобрать только эти гравюры (остальные файлы не переписываются)
  python3 tools/build_ripa1603.py site     — поля для сайта в entries.json и book.json (см. site() ниже);
                                             запускать после конвейера _text и build_ru.py (поля зависят от text_ru)

Читает books/ripa1603/_crops/crops.json (рамки в % исходного кадра ~/Projects/photos/ripa1603/<ключ>, ключи IA/NNNN.jpg — копия Internet Archive, Duke; прежние H/… — Heidelberg),
режет оригиналы и пишет в репозиторий данных ~/Projects/ripa-1603/ (публикуется на GitHub Pages):
  img/<скан>_<k>.webp          — гравюра как в скане (длинная сторона ≤ 1600)
  img/<скан>_<k>_display.webp  — она же в тоне библиотеки: бумага прозрачна, краска цвета Картари (make_display_ripa1603); её показывает сайт
  thumb/<скан>_<k>_t.webp      — миниатюра (ширина 240) из _display, тоже с прозрачностью
  engravings.json            — список: file, scan, printed, k, статьи-кандидаты (по entries.json)
Рамка с noPlate=true пропускается. Пересборка идемпотентна: файлы, которых больше нет в crops.json, удаляются.
"""
import json, os, re, sys
import cv2
import numpy as np
from PIL import Image

LIB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.expanduser("~/Projects/ripa-1603/")
PH = os.path.expanduser("~/Projects/photos/ripa1603/")
CROPS = LIB + "/books/ripa1603/_crops/crops.json"

# Тон гравюр: общие параметры — значения по умолчанию make_display_ripa1603 (утверждены владельцем, 23.12.2026);
# здесь — только исключения: бледные оттиски (штрих пропадал) и листы, где проступал текст с оборота.
TONE_EXC = {
    # бледный оттиск — порог ниже, чтобы не пропадал штрих
    **{n: dict(floor=.30, pct=94) for n in ("0066_1", "0381_1", "0402_1", "0502_1", "0536_1", "0543_1")},
    # проступает текст с оборота — порог выше
    **{n: dict(floor=.50) for n in ("0034_1", "0199_1", "0242_1")},
    **{n: dict(floor=.55) for n in ("0036_1", "0290_1")},
    # кадры Heidelberg (вместо кадров Internet Archive с просвечиванием или пятнами): оттиск бледнее, порог подобран по каждому
    **{n: dict(floor=0.30, pct=94) for n in ("0026_1", "0490_1")},
    **{n: dict(floor=0.32) for n in ("0250_1", "0298_1")},
    **{n: dict(floor=0.33) for n in ("0246_1", "0287_1", "0412_1", "0511_1")},
    **{n: dict(floor=0.35) for n in ("0165_1", "0259_1", "0335_1", "0409_1")},
    **{n: dict(floor=0.36) for n in ("0090_1", "0481_1", "0482_1")},
    **{n: dict(floor=0.38) for n in ("0354_1",)},
    **{n: dict(floor=0.45) for n in ("0256_1",)},
    **{n: dict(floor=0.48) for n in ("0292_1",)},
}


def make_display_ripa1603(bgr, floor=.40, gamma=.85, pct=97, feather=.008):
    """Прозрачная копия гравюры (бумага убрана, краска цвета Картари). Вход BGR, выход BGRA."""
    g = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32); h, w = g.shape
    # бумага: местный светлый уровень, затем относительная темнота (тени скана не бледнят штрих)
    s = cv2.resize(g, (w // 8, h // 8), interpolation=cv2.INTER_AREA)
    p = cv2.dilate(cv2.GaussianBlur(s, (0, 0), 1), np.ones((9, 9)))
    p = cv2.resize(cv2.GaussianBlur(p, (0, 0), 9), (w, h), interpolation=cv2.INTER_CUBIC)
    d = np.clip(1 - g / np.maximum(p, 1), 0, 1)
    a = np.clip(d / max(np.percentile(d, pct), .05), 0, 1)
    a = np.clip((a - floor) / (1 - floor), 0, 1) ** gamma
    fx = max(1, int(feather * w)); fy = max(1, int(feather * h))
    a *= np.outer(np.clip(np.minimum(np.arange(h), h - 1 - np.arange(h)) / fy, 0, 1),
                  np.clip(np.minimum(np.arange(w), w - 1 - np.arange(w)) / fx, 0, 1))
    o = np.zeros((h, w, 4), np.uint8); o[..., :3] = (30, 36, 42)  # INK_COLOR Картари (42,36,30) в BGR
    o[..., 3] = (a * 255).astype(np.uint8)
    return o


# Гравюры со сплошным тёмным фоном (r137 «Вечерние сумерки»): своя обработка вместо make_display_ripa1603.
TONE_DARK = {"0122_1"}


def make_display_dark(rgb, lo=.17, hi=.70, gamma=.9):
    """Бумага оценивается по светлым боковым полям (плоскость), а не местно: местная оценка принимает просветы тёмного
    фона за бумагу и выбеливает его. Вход PIL RGB (уже вырезан), выход PIL RGBA."""
    a = np.asarray(rgb.convert("L")).astype(float); H, W = a.shape; r = []
    for y in range(0, H - 60, 60):
        for x in list(range(0, 200, 40)) + list(range(W - 230, W - 40, 40)):
            r.append((1, x + 20, y + 30, np.percentile(a[y:y + 60, x:x + 40], 90)))
    r = np.array(r); k, *_ = np.linalg.lstsq(r[:, :3], r[:, 3], rcond=None)
    Y, X = np.mgrid[:H, :W]; d = 1 - a / (k[0] + k[1] * X + k[2] * Y)
    o = np.zeros((H, W, 4), np.uint8); o[..., :3] = (42, 36, 30); o[..., 3] = np.clip((d - lo) / (hi - lo), 0, 1) ** gamma * 255
    return Image.fromarray(o)


def main(only=None):
    """only — имена гравюр (<скан>_<k>): пересобрать только их; список engravings.json обновляется целиком."""
    crops = json.load(open(CROPS))
    pm = {r["scan"]: r for r in json.load(open(OUT + "pagemap.json"))}
    ent = json.load(open(OUT + "entries.json"))["items"]
    by_page = {}
    for e in ent:
        if e.get("page"): by_page.setdefault(str(e["page"]), []).append(e["id"])
    for d in ("img", "thumb"): os.makedirs(OUT + d, exist_ok=True)
    keep, eng = set(), []
    scan_of = lambda key: int(re.search(r"(\d{4})[_.]", key).group(1))
    for key in sorted(crops, key=lambda key: (scan_of(key), key)):   # порядок книги, откуда бы ни был кадр (IA/… или H/…)
        rec = crops[key]
        if rec.get("noPlate") or not rec.get("boxes"): continue
        scan = scan_of(key)
        names = ["%04d_%d" % (scan, k) for k in range(1, len(rec["boxes"]) + 1)]
        im = Image.open(PH + key).convert("RGB") if only is None or set(names) & set(only) else None
        if im: W, H = im.size
        for k, b in enumerate(rec["boxes"], 1):
            name = names[k - 1]; keep.add(name)
            pr = (pm.get(scan) or {}).get("printed")
            rec_eng = {"file": name, "scan": scan, "k": k, "printed": pr, "label": b.get("label"), "articles_on_page": by_page.get(str(pr), [])}
            if only is not None and name not in only:
                eng.append(dict(rec_eng, size=list(Image.open(OUT + "img/%s.webp" % name).size))); continue
            x0, y0 = round(b["x"] / 100 * W), round(b["y"] / 100 * H)
            x1, y1 = round((b["x"] + b["w"]) / 100 * W), round((b["y"] + b["h"]) / 100 * H)
            c = im.crop((max(0, x0), max(0, y0), min(W, x1), min(H, y1)))
            c.thumbnail((1600, 1600), Image.LANCZOS)
            c.save(OUT + "img/%s.webp" % name, quality=80, method=6)
            if name in TONE_DARK:
                d = make_display_dark(c)
            else:
                bgra = make_display_ripa1603(cv2.cvtColor(np.asarray(c), cv2.COLOR_RGB2BGR), **TONE_EXC.get(name, {}))
                d = Image.fromarray(cv2.cvtColor(bgra, cv2.COLOR_BGRA2RGBA))
            d.save(OUT + "img/%s_display.webp" % name, quality=90, alpha_quality=100, method=4)   # как _display Картари и Рипы 1677: 90, альфа без потерь (method=6 — в 75 раз дольше ради 4% размера)
            t = d.copy(); t.thumbnail((240, 360), Image.LANCZOS); t.save(OUT + "thumb/%s_t.webp" % name, quality=55, method=6)
            eng.append(dict(rec_eng, size=list(c.size)))
    for d, suf in (("img", ""), ("thumb", "_t")):
        for f in os.listdir(OUT + d):
            if not f.endswith(".webp"): continue
            n = f[:-5]
            n = n[:-8] if d == "img" and n.endswith("_display") else n[:len(n) - len(suf)]
            if n not in keep: os.remove(OUT + d + "/" + f)
    json.dump(eng, open(OUT + "engravings.json", "w"), ensure_ascii=False, indent=0)
    print("гравюр:", len(eng))


# --- поля для сайта (код сайта — app.js, ветка isR3; образец — books/iconologie) ---------------------------------
RU = LIB + "/books/ripa1603/_translation/ru/"
SITE_FIELDS = ("part", "num", "flag", "group", "group_fr", "group_page", "scans", "caption", "qm_ru", "links_ru", "links_it", "page_site",
               "qm_en", "qm_fr", "links_en", "links_fr")

BOOK = {
    "idPrefix": "r",
    "viewer": "figure",
    "flatGroups": True,
    "origField": "text_it",
    "origLang": "it",
    "pagesDir": "scans/",
    "coverTitle": {"ru": "Иконология", "en": "Iconologia", "fr": "Iconologie"},
    "coverKicker": "Iconologia",
    "subtitle": {
        "ru": "Чезаре Рипа, «Иконология», Рим, 1603, у Лепидо Фачи. Первое иллюстрированное издание: пересмотрено автором, дополнено более чем 400 новыми образами и украшено гравюрами. Свод аллегорий, где добродетели, пороки, страсти и отвлечённые понятия представлены фигурами с атрибутами, «для поэтов, живописцев, скульпторов и других».",
        "en": "Cesare Ripa, “Iconologia”, Rome, 1603, printed by Lepido Facii. The first illustrated edition: revised by the author, enlarged with more than 400 new images and adorned with engravings. A compendium of allegories in which virtues, vices, passions and abstract ideas are represented by figures with attributes, “for poets, painters, sculptors and others.”",
        "fr": "Cesare Ripa, « Iconologia », Rome, 1603, chez Lepido Facii. Première édition illustrée : revue par l'auteur, augmentée de plus de 400 nouvelles images et ornée de gravures. Un recueil d'allégories où vertus, vices, passions et notions abstraites sont représentés par des figures avec leurs attributs, « pour les poètes, peintres, sculpteurs et autres ».",
    },
    "subtitleMore": {
        "ru": "Сканы: экземпляр Библиотеки Гейдельбергского университета (C 5456 A RES; Public Domain Mark 1.0). Текст каждой страницы сверен с экземпляром Университета Дьюка в Internet Archive.\nИтальянский текст расшифрован по сканам. Переводы на русский, английский и французский сделаны с итальянского и сверены с ним.",
        "en": "Scans: the copy of Heidelberg University Library (C 5456 A RES; Public Domain Mark 1.0). The text of every page has been checked against the Duke University copy in the Internet Archive.\nThe Italian text is transcribed from the scans. The Russian, English and French translations are made from the Italian and checked against it.",
        "fr": "Numérisations : exemplaire de la bibliothèque de l'université de Heidelberg (C 5456 A RES ; Public Domain Mark 1.0). Le texte de chaque page a été collationné avec l'exemplaire de l'université Duke sur Internet Archive.\nLe texte italien est transcrit d'après les numérisations. Les traductions russe, anglaise et française sont faites sur l'italien et collationnées avec lui.",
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


def _qm(idx, lang="ru"):
    f = RU.replace("/ru/", "/" + lang + "/") + idx + ".md"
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
# этап 3: «See “Fury”» / « Voir « Fureur » » (неразрывные пробелы внутри « »)
SEE_TR = {"en": re.compile(r"(\bSee “)([^”]+)”"), "fr": re.compile(r"(\bVoir «\u00a0)([^»]+?)\u00a0»")}
TITLE_TR = {"en": "en", "fr": "name_fr"}
SEE_IT = re.compile(r"\b(?:[Vv]edi|VEDI)\b[^.]*?(?=\s*\.|$)")
# отсылка названа по итальянскому тексту полнее, чем название статьи (решение владельца)
SEE_ALIAS = {"Твёрдость и степенность речи": "r208", "Firmness and Gravity of Speech": "r208", "Fermeté et gravité du discours": "r208"}
NOT_ART = re.compile(r"Pier|Erizzo|Apolline|Mattheo")


def site():
    path = OUT + "entries.json"
    raw = open(path, encoding="utf-8").read(); data = json.loads(raw)
    items = data["items"]
    by_ru = {}
    for e in items: by_ru.setdefault(e["ru"], []).append(e["id"])
    for t, i in SEE_ALIAS.items(): by_ru.setdefault(t, [i])
    groups = _groups(items)
    have = set(os.listdir(OUT + "scans"))
    pm = {r["scan"]: r for r in json.load(open(OUT + "pagemap.json"))}
    st = dict(links=0, links_it=0, qm=0, scans=0, caption=0, tr_en=0, tr_fr=0, qm_en=0, qm_fr=0, links_en=0, links_fr=0)
    by_tr = {lg: {} for lg in TITLE_TR}
    for e in items:
        for lg, k in TITLE_TR.items(): by_tr[lg].setdefault(e[k], []).append(e["id"])
    for t, i in SEE_ALIAS.items():
        for lg in by_tr: by_tr[lg].setdefault(t, [i])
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
        for lg in ("en", "fr"):
            if not e.get("text_" + lg): continue
            st["tr_" + lg] += 1
            q = _qm(e["id"], lg)
            if q: e["qm_" + lg] = q; st["qm_" + lg] += len(q)
            lt = []
            for p in e["text_" + lg]:
                for m in SEE_TR[lg].finditer(p):
                    hit = by_tr[lg].get(m.group(2), [])
                    if len(hit) == 1: lt.append([m.group(1), m.group(2), hit[0]])
            if lt: e["links_" + lg] = lt; st["links_" + lg] += len(lt)
    tail = raw[len(raw.rstrip("\n")):]
    open(path, "w", encoding="utf-8").write(json.dumps(data, ensure_ascii=False, indent=1) + tail)
    bp = OUT + "book.json"; braw = open(bp, encoding="utf-8").read(); b = json.loads(braw)
    b.update(BOOK); b.pop("subtitleDraft", None)  # пометка «черновик» снята (шаг 6)
    # этап 3: французский перевод лежит в text_fr (app.js показывает его при frIsTranslation);
    # строка «перевод готовится» убирается для языка, на который переведены все статьи
    if st["tr_fr"]: b["frIsTranslation"] = True
    b["trPending"] = {lg: v for lg, v in BOOK["trPending"].items() if st["tr_" + lg] < len(items)}
    if not b["trPending"]: b.pop("trPending")
    open(bp, "w", encoding="utf-8").write(json.dumps(b, ensure_ascii=False, indent=1) + braw[len(braw.rstrip("\n")):])
    print("статей", len(items), "| букв", len(set(groups)), "| сканов в статьях", st["scans"], "| подписей", st["caption"],
          "| ссылок ru", st["links"], "it", st["links_it"], "| пояснений к °", st["qm"],
          "| EN статей", st["tr_en"], "пояснений", st["qm_en"], "ссылок", st["links_en"],
          "| FR статей", st["tr_fr"], "пояснений", st["qm_fr"], "ссылок", st["links_fr"])


if __name__ == "__main__":
    site() if sys.argv[1:2] == ["site"] else main(sys.argv[2:] if sys.argv[1:2] == ["only"] else None)
