#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Данные книги Веррьена «Книга любопытная и полезная» (Париж, 1685) для сайта.

  python3 tools/build_verrien.py           — всё
  python3 tools/build_verrien.py text      — только тексты (book.json, entries.json), без копирования картинок

Читает ~/Projects/knigi-novye/verrien/komplekt/podacha (entries.json, img/, thumb/, mono/; в комплекте ничего не меняется)
и английский перевод tools/verrien_en.json. Русские строки и французские буквы книги не правятся.
Пишет в репозиторий данных ~/Projects/verrien (GitHub Pages, nfhours/verrien):
  book.json    — сведения для карточки на главной (как у прежней books/verrien), темы с группами и группы аллегорий на трёх языках,
                 oldPlates — куда ведут старые адреса #/verrien/plate/N
  entries.json — items: 945 эмблем, 248 аллегорий, 34 герба в порядке страницы; mono: 2062 знака [буквы, лист, место на листе, страница]
                 ui — страница «Книга» (tab, BOOK) и слова окна сохранения (save), дословно из tools/verrien_kniga.json
  kniga/       — картинки страницы «Книга» (из ~/Projects/knigi-novye/verrien/kniga)
  img/ thumb/ mono/  — как в комплекте;  letters.svg — буквы интерфейса из Картари;  lib-thumb.webp, title.webp — из books/verrien
Номер экземпляра и заметки о нём (поле note у знаков) на сайт не идут.
"""
import json, os, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POD = os.path.expanduser("~/Projects/knigi-novye/verrien/komplekt/podacha/")
KN = os.path.expanduser("~/Projects/knigi-novye/verrien/kniga/")
OUT = os.path.expanduser("~/Projects/verrien/")
OLD = os.path.join(ROOT, "books/verrien/")

def L(ru, en, fr):
    return {"ru": ru, "en": en, "fr": fr}

# темы и группы: русские названия и порядок — из entries.json (themes), здесь к ним английские и французские
THEMES = {
    "Звери": ("Beasts", "Bêtes"), "Птицы": ("Birds", "Oiseaux"), "Гады и рыбы": ("Reptiles and fish", "Reptiles et poissons"),
    "Растения": ("Plants", "Plantes"), "Небо и стихии": ("Sky and elements", "Ciel et éléments"), "Боги и люди": ("Gods and people", "Dieux et hommes"),
    "Вещи": ("Things", "Choses")}
GROUPS = {
    "Львы": ("Lions", "Lions"), "Слоны": ("Elephants", "Éléphants"), "Собаки": ("Dogs", "Chiens"), "Волки и лисы": ("Wolves and foxes", "Loups et renards"),
    "Олени": ("Deer", "Cerfs"), "Кони, ослы, верблюды": ("Horses, asses, camels", "Chevaux, ânes, chameaux"), "Быки, бараны, козы": ("Bulls, rams, goats", "Taureaux, béliers, chèvres"),
    "Ежи и дикобразы": ("Hedgehogs and porcupines", "Hérissons et porcs-épics"), "Медведи и кабаны": ("Bears and boars", "Ours et sangliers"),
    "Белки, бобры, зайцы": ("Squirrels, beavers, hares", "Écureuils, castors, lièvres"), "Разное": ("Other", "Divers"),
    "Орлы": ("Eagles", "Aigles"), "Соколы": ("Falcons", "Faucons"), "Журавли и аисты": ("Cranes and storks", "Grues et cigognes"),
    "Лебеди и гуси": ("Swans and geese", "Cygnes et oies"), "Голуби и горлицы": ("Doves and turtledoves", "Colombes et tourterelles"),
    "Петухи и куры": ("Roosters and hens", "Coqs et poules"), "Соловьи и ласточки": ("Nightingales and swallows", "Rossignols et hirondelles"),
    "Павлины и страусы": ("Peacocks and ostriches", "Paons et autruches"), "Фениксы и пеликаны": ("Phoenixes and pelicans", "Phénix et pélicans"),
    "Совы и вороны": ("Owls and crows", "Hiboux et corbeaux"),
    "Змеи и скорпионы": ("Snakes and scorpions", "Serpents et scorpions"), "Пчёлы": ("Bees", "Abeilles"), "Рыбы и дельфины": ("Fish and dolphins", "Poissons et dauphins"),
    "Черепахи и улитки": ("Tortoises and snails", "Tortues et limaçons"), "Крокодилы и саламандры": ("Crocodiles and salamanders", "Crocodiles et salamandres"),
    "Пауки, мухи, бабочки": ("Spiders, flies, butterflies", "Araignées, mouches, papillons"),
    "Лавр": ("Laurel", "Laurier"), "Пальмы и кипарисы": ("Palms and cypresses", "Palmiers et cyprès"), "Дубы и сосны": ("Oaks and pines", "Chênes et pins"),
    "Виноград и плющ": ("Vine and ivy", "Vigne et lierre"), "Розы и лилии": ("Roses and lilies", "Roses et lys"), "Подсолнухи": ("Sunflowers", "Tournesols"),
    "Плодовые деревья": ("Fruit trees", "Arbres fruitiers"), "Колосья и травы": ("Grain and herbs", "Épis et herbes"), "Цветы": ("Flowers", "Fleurs"),
    "Деревья и ветви": ("Trees and branches", "Arbres et branches"),
    "Солнце": ("The sun", "Le Soleil"), "Луна": ("The moon", "La Lune"), "Звёзды и кометы": ("Stars and comets", "Étoiles et comètes"),
    "Молнии, радуги, облака": ("Lightning, rainbows, clouds", "Foudre, arcs-en-ciel, nuées"), "Огонь и свечи": ("Fire and candles", "Feu et flambeaux"),
    "Корабли и море": ("Ships and the sea", "Vaisseaux et mer"), "Горы и скалы": ("Mountains and rocks", "Montagnes et rochers"), "Реки и источники": ("Rivers and springs", "Rivières et fontaines"),
    "Амур": ("Cupid", "L’Amour"), "Сердца": ("Hearts", "Cœurs"), "Боги и герои": ("Gods and heroes", "Dieux et héros"), "Люди": ("People", "Hommes"),
    "Часы": ("Clocks", "Horloges"), "Зеркала": ("Mirrors", "Miroirs"), "Жемчуг и алмазы": ("Pearls and diamonds", "Perles et diamants"),
    "Оружие и доспехи": ("Arms and armour", "Armes et armures"), "Весы, компас и меры": ("Scales, compass and measures", "Balances, boussole et mesures"),
    "Музыка и книги": ("Music and books", "Musique et livres"), "Ярма, узлы и цепи": ("Yokes, knots and chains", "Jougs, nœuds et chaînes"),
    "Башни, пирамиды, гробницы": ("Towers, pyramids, tombs", "Tours, pyramides, tombeaux"), "Орудия": ("Tools", "Outils")}
AGROUPS = {
    "Добродетели": ("Virtues", "Vertus"), "Любовь": ("Love", "Amour"), "Вера": ("Faith", "Foi"), "Науки и искусства": ("Sciences and arts", "Sciences et arts"),
    "Власть и закон": ("Power and law", "Pouvoir et loi"), "Время и природа": ("Time and nature", "Temps et nature"), "Жизнь и разум": ("Life and reason", "Vie et raison"),
    "Пороки и беды": ("Vices and woes", "Vices et maux")}


# пересобранные после выкладки картинки: номер в адресе, чтобы у людей не осталась старая из кеша
# (img — крупные, thumb — миниатюры, mono — листы монограмм, общий номер у pN и hN); пишет tools/verrien_risunki.py
NOM = json.load(open(os.path.join(ROOT, "tools/verrien_nomera.json"), encoding="utf-8"))


def main():
    D = json.load(open(POD + "entries.json", encoding="utf-8"))
    EN = json.load(open(os.path.join(ROOT, "tools/verrien_en.json"), encoding="utf-8"))
    old = json.load(open(OLD + "book.json", encoding="utf-8"))
    items = []
    for x in D["items"]:
        x = dict(x)
        if x["kind"] != "g":
            t = EN[x["id"]]
            x["en"] = t["en"]
            assert bool(t.get("motto_en")) == bool(x["motto_ru"]), x["id"]
            if x["motto_ru"]:
                x["motto_en"] = t["motto_en"]
        assert x["ru"] and x["fr"] and x["en"] and x["page"], x["id"]
        items.append(x)
    kinds = [x["kind"] for x in items]
    assert (kinds.count("e"), kinds.count("a"), kinds.count("g"), len(D["mono"])) == (945, 248, 34, 2062)
    assert len({x["id"] for x in items}) == len(items)
    themes = [{"name": L(n, *THEMES[n]), "groups": [L(g, *GROUPS[g]) for g in gs]} for n, gs in D["themes"]]
    agroups = [L(n, *AGROUPS[n]) for n in D["agroups"]]
    mono = [[m["l"], m["sheet"], m["pos"], m["page"]] for m in D["mono"]]
    # старый адрес листа (#/verrien/plate/N) — на первую вещь этого листа; листы одних алфавитов ведут на монограммы
    new = {x["id"] for x in items}
    plates = {}
    for x in json.load(open(OLD + "entries.json", encoding="utf-8"))["items"]:
        if x.get("plate") is not None and x["id"] in new:
            plates.setdefault(str(x["plate"]), x["id"])
    book = {k: old[k] for k in ("slug", "title", "subtitle", "author", "year", "place", "source", "sourceNote", "libThumb", "libTitle", "libAuthor", "libDesc", "coverTitle") if k in old}
    book.update(themes=themes, agroups=agroups, oldPlates=plates, imgV=NOM["img"], thumbV=NOM["thumb"], monoV=NOM["mono"])
    book["ui"] = json.load(open(os.path.join(ROOT, "tools/verrien_kniga.json"), encoding="utf-8"))
    for l in ("ru", "en", "fr"):
        assert len(book["ui"][l]["BOOK"]) == 6, l
    os.makedirs(OUT, exist_ok=True)
    json.dump(book, open(OUT + "book.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump({"items": items, "mono": mono}, open(OUT + "entries.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    shutil.copy(os.path.join(ROOT, "tools/verrien_letters.svg"), OUT + "letters.svg")
    for f in ("lib-thumb.webp", "title.webp"):
        shutil.copy(OLD + f, OUT + f)
    os.makedirs(OUT + "kniga", exist_ok=True)
    for f in ("portret", "slava", "mono", "gerb"):
        shutil.copy(KN + f + ".webp", OUT + "kniga/" + f + ".webp")
    if "text" not in sys.argv[1:]:
        for d in ("img", "thumb", "mono"):
            shutil.rmtree(OUT + d, ignore_errors=True)
            shutil.copytree(POD + d, OUT + d, ignore=shutil.ignore_patterns(".*"))
    for x in items:
        assert os.path.getsize(OUT + "img/" + x["id"] + ".webp") > 0
        assert x["kind"] == "g" or os.path.getsize(OUT + "thumb/" + x["id"] + ".webp") > 0
    for s in {m[1] for m in mono}:
        for k in "ph":
            assert os.path.getsize(OUT + "mono/%s%s.webp" % (k, s)) > 0
    print("items %d, mono %d, plates %d" % (len(items), len(mono), len(plates)))


main()
