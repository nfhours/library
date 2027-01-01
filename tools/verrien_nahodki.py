#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Веррьен: решения владельца по находкам последней проверки (komplekt/popravki/reshenie.json) вносятся в источники сборки.

  python3 tools/verrien_nahodki.py

Читает podacha/entries-do-nahodok.json и английский перевод из метки backup-before-verrien-nahodki, пишет podacha/entries.json,
tools/verrien_en.json, _docs/verrien-opechatki.md и журнал popravki/vneseno.json (строка решения -> изменённые поля).
Запускать можно сколько угодно раз: каждый раз считает от прежних данных. После него нужен tools/verrien_risunki.py (рисунки и последние
правки текста), а в список опечаток вернуть строки v1-2-6 и v1-61-7.
"""
import json, os, re, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KOM = os.path.expanduser("~/Projects/knigi-novye/verrien/komplekt/")
R = json.load(open(KOM + "popravki/reshenie.json", encoding="utf-8"))
D = json.load(open(KOM + "podacha/entries-do-nahodok.json", encoding="utf-8"))
EN = json.loads(subprocess.check_output(["git", "-C", ROOT, "show", "backup-before-verrien-nahodki:tools/verrien_en.json"]))
I = {x["id"]: x for x in D["items"]}
LOG, OPE, NOTE = {}, [], []


def put(n, i, f, new, old=None):
    """поле f вещи i; en и motto_en эмблем и аллегорий лежат отдельно"""
    src = EN[i] if f in ("en", "motto_en") and I[i]["kind"] != "g" else I[i]
    was = src.get(f) or ""
    if was == new:
        NOTE.append((n, i, f, "уже внесено другой строкой"))
        return
    if old is not None:
        assert was == old, (n, i, f, was, old)
    src[f] = new
    LOG.setdefault(n, []).append([i, f, was, new])


POLE = {"название RU": "ru", "название EN": "en", "название FR": "fr", "пояснение RU": "motto_ru", "пояснение EN": "motto_en", "пояснение FR": "motto_fr"}

# строки, где в решении указание или кусок фразы: смысл сверен со сканом (stroki/*.jpg), æ и œ как напечатано
HAND = {
    6: [("motto", "Defidia", "Desidia")], 8: [("fr", "taillé de", "tailladé de")], 9: [("motto", "vita", "vitæ")], 10: [("motto", "lux", "luz")],
    11: [("motto_fr", "Il y a de", "Sans accord, point d’harmonie. Il y a de")], 12: [("motto_fr", "C’est en vain", "Ils ne s’accordent pas. C’est en vain")],
    13: [("motto", "vigilia", "vigiliæ")], 15: [("motto", "ferentis", "serentis")], 17: [("motto", "Va illi", "Væ illi")], 18: [("motto", "Harent", "Hærent")],
    21: [("motto", "ferax que", "feraxque")], 22: [("motto", "relicta", "relictæ")], 23: [("motto_fr", "forty", "sorty")], 24: [("fr", "perdrix", "perdrix avec ce mot")],
    25: [("motto", "agrisque", "ægris que")], 27: [("motto_fr", "feray", "seray")], 28: [("motto", "fatibus", "fætibus")], 30: [("motto", "superfit", "supersit")],
    31: [("motto", "casus", "cæsus")], 32: [("motto", "Sic modus", "Sit modus")], 33: [("fr", "Croissant", "Croissant avec ce mot"), ("motto_fr", "frère", "frere"), ("motto_fr", "lumière", "lumiere")],
    35: [("fr", "Une Pièce", "Vne Piece"), ("motto", "Vera", "Veræ")], 36: [("fr", "dégouttant", "degoutant"), ("motto", "quæ decorant", "que decoræ")],
    39: [("motto", "navos", "nævos")], 40: [("fr", "Fleche", "Fleche avec ce mot"), ("motto", "Se d", "Sè d")], 43: [("motto", "haret", "hæret")], 44: [("motto", "Haret", "Hæret")],
    47: [("motto", "Felices", "Fælices")], 48: [("motto", "pura", "puræ")], 50: [("motto", "fors", "sors")], 52: [("fr", "lâs", "las")], 58: [("motto", "vita", "vitæ")],
    59: [("motto", "navos", "nævos")], 63: [("fr", "fuit", "suit")], 64: [("motto", "custod…", "custodiæ")], 66: [("motto", "s’y fie", "s’y sie")]}
HAND_WHY = {18: "«Elle sont toutes attachées»: в книге опечатка, оставлено «Elles» (как у v1-36-2)"}
# правописание: явные опечатки и слитно напечатанные слова остаются исправленными (часть строки, которую не возвращаем)
TYPO = {112: "sontaine", 133: "semelle", 145: "d un", 155: "volenr", 169: "Melifica", 198: "promitere", 227: "dissipepera", 242: "sorrori", 250: "Feiix", 273: "An cres", 286: "jalissante",
        296: "éguissant", 314: "Nymple Tournessol", 324: "audessous", 352: "en cubre lalevanta", 391: "dehor", 403: "plaissoit", 418: "Porel", 419: "Ensus"}
LIG = {"phaebus": "phæbus", "Coecus": "Cœcus"}     # лигатуры, которые в решении записаны двумя буквами
LIGOLD = {"phoebus": "phœbus", "Caecus": "Cæcus", "foeminà": "fœminà", "foemina": "fœmina"}
LIG["foemina"] = "fœmina"


LIG2 = {"Coeli": "Cœli", "Caeli": "Cæli"}


def orf(x):
    n, i = x["n"], x["id"][0]
    a = re.split(r"\s;\s|&", x["bylo"]); b = re.split(r"\s;\s|&", x["stalo"])
    assert len(a) == len(b), x
    for p, q in zip(a, b):
        p, q = [LIGOLD.get(p.strip(), p.strip()).replace("'", "’"), LIG.get(q.strip(), q.strip()).replace("'", "’")]
        if p == q:
            continue
        if n in TYPO and q.replace("’", "'") in TYPO[n]:
            OPE.append((i, q, p)); continue
        hit = [f for f in ("fr", "motto", "motto_fr") if re.search(r"(?<!\w)" + re.escape(p) + r"(?!\w)", I[i].get(f) or "")]
        if not hit:
            NOTE.append((n, i, p, q, "НЕ НАЙДЕНО", I[i]["fr"], I[i]["motto"], I[i].get("motto_fr"))); continue
        f = hit[0]; t = I[i][f]; k = len(re.findall(r"(?<!\w)" + re.escape(p) + r"(?!\w)", t))
        if len(hit) > 1 or k > 1:
            NOTE.append((n, i, p, q, "несколько мест", hit, k, t))
        put(n, i, f, re.sub(r"(?<!\w)" + re.escape(p) + r"(?!\w)", lambda m: q, t, count=1))


GI = {t: (k, gs) for k, (t, gs) in enumerate(D["themes"])}
for x in R:
    n, res, ids = x["n"], x["reshenie"], x["id"]
    if x["sec"] in ("vyr", "zna"):
        continue
    if x["sec"] == "main":
        continue
    if res.startswith("нет"):
        if x["sec"] == "text":
            if n == 7:      # здесь наоборот: в книге, похоже, верное vobiscum; решения владельца нет, на сайте не тронуто (см. отчёт)
                continue
            if n == 62:
                OPE.append((ids[0], "Talcanta che in", "Tal canta che incanta")); continue
            a = x["bylo"].split(" ; "); b = [LIG2.get(q, q) for q in x["stalo"].split(" ; ")]; a = [LIG2.get(q, q) for q in a]
            OPE += [(ids[0], q, p) for p, q in zip(a, b) if q != "∅"]
        continue
    if x["sec"] == "text":
        for f, p, q in HAND[n]:
            t = I[ids[0]][f]
            assert t.count(p) == 1, (n, f, p, t)
            put(n, ids[0], f, t.replace(p, q))
        if n == 18:
            OPE.append((ids[0], "Elle sont", "Elles sont"))
    elif x["sec"] == "orf":
        orf(x)
    elif x["sec"] == "tem":
        i = ids[0]; y = I[i]; old = [s.strip() for s in x["bylo"].split("/")]; new = [s.strip() for s in x["stalo"].split("/")]
        if y["kind"] == "a":
            assert D["agroups"][y["g"]] == old[1], x
            to = (D["agroups"].index(new[1]), 0)
        else:
            assert D["themes"][y["g"]][0] == old[0] and D["themes"][y["g"]][1][y["sg"]] == old[1], x
            to = (GI[new[0]][0], GI[new[0]][1].index(new[1]))
        LOG[n] = [[i, "группа", x["bylo"], x["stalo"]]]
        y["_to"] = to
    elif x["pole"] == "перенос строки":
        LOG[n] = [[ids[0], "строка экрана", x["bylo"], "неразрывный пробел перед двоеточием"]]
    else:
        f = POLE[x["pole"]]
        if len(ids) > 1 and ";" in x["stalo"]:
            a = x["bylo"].split("; "); b = x["stalo"].split("; ")
            assert len(a) == len(b) == len(ids), x
            for i, p, q in zip(ids, a, b):
                put(n, i, f, q, p)
        else:
            for i in ids:
                put(n, i, f, x["stalo"], x["bylo"] or "")

# четыре пропущенные аллегории
NEW = {2: ("v2-2-15", "Добродетели", "159", "Zele", "Рвение", "Zeal"), 3: ("v2-135-7", "Пороки и беды", "292", "Exil", "Изгнание", "Exile"),
       4: ("v2-146-12", "Пороки и беды", "303", "Ire", "Гнев", "Wrath"), 5: ("v2-155-7", "Науки и искусства", "312", "Art", "Искусство", "Art")}
for n, (i, g, pg, fr, ru, en) in NEW.items():
    assert i not in I
    I[i] = {"id": i, "kind": "a", "g": D["agroups"].index(g), "sg": 0, "ru": ru, "motto": "", "motto_ru": "", "page": pg, "fr": fr, "_new": True}
    EN[i] = {"en": en}
    LOG[n] = [[i, "новая вещь", "", "%s / %s / %s, %s" % (fr, ru, en, g)]]
for n in (0, 1):
    LOG[n] = [[R[n]["id"][0], "картинка", "", "v1-53-6 <-> v1-53-7"]]

nat = lambda i: [int(v) for v in re.findall(r"\d+", i)[1:]]
L = [x for x in D["items"] if "_to" not in x]
for x in sorted([x for x in I.values() if "_to" in x or "_new" in x], key=lambda x: nat(x["id"])):
    if "_to" in x:
        x["g"], x["sg"] = x.pop("_to")
    x.pop("_new", None)
    same = [k for k, y in enumerate(L) if (y["kind"], y.get("g"), y.get("sg")) == (x["kind"], x["g"], x["sg"])]
    assert same, x
    after = [k for k in same if nat(L[k]["id"]) > nat(x["id"])]
    L.insert(after[0] if after else same[-1] + 1, x)
# опустевшие группы убираем, номера сдвигаем
for k, (t, gs) in enumerate(D["themes"]):
    live = [s for s in range(len(gs)) if any(x["kind"] == "e" and (x["g"], x["sg"]) == (k, s) for x in L)]
    gone = [gs[s] for s in range(len(gs)) if s not in live]
    if gone:
        assert gone == ["Разное"], gone
        NOTE.append(("убрана пустая группа", t, gone))
    for x in L:
        if x["kind"] == "e" and x["g"] == k:
            x["sg"] = live.index(x["sg"])
    D["themes"][k][1] = [gs[s] for s in live]
D["items"] = L
json.dump(D, open(KOM + "podacha/entries.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
json.dump(EN, open(ROOT + "/tools/verrien_en.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
json.dump({str(k): LOG[k] for k in sorted(LOG)}, open(KOM + "popravki/vneseno.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
with open(ROOT + "/_docs/verrien-opechatki.md", "w", encoding="utf-8") as f:
    f.write("# Веррьен: опечатки книги, оставленные на сайте исправленными\n\nРешение владельца от 31.12.2026: девизы читают и копируют, поэтому на сайте стоит верное чтение, а не опечатка печатника. Слитно напечатанные слова тоже разделены. Лист и номер видны в адресе вещи.\n\n| Вещь | В книге | На сайте |\n|---|---|---|\n")
    for i, q, p in sorted(OPE, key=lambda t: nat(t[0])):
        f.write("| %s | %s | %s |\n" % (i, q.replace("&", " & "), p.replace("&", " & ")))
yes = [x["n"] for x in R if x["sec"] not in ("vyr", "zna") and not x["reshenie"].startswith("нет")]
print("решений внести", len(yes), "внесено строк", len(LOG), "полей", sum(map(len, LOG.values())), "опечаток", len(OPE), "вещей", len(L))
print("без изменения:", [n for n in yes if n not in LOG])
for t in NOTE: print(t)
