#!/usr/bin/env python3
"""
Ripa 1603, этап 2, шаг 1: разрезать готовую транскрипцию (pages/*.md) на 664 статьи
(662 из Tavola + r624a, r624b, которых в Tavola нет: таблица ADDED).
Чистый код, без вызовов AI/LLM. Повторный запуск даёт тот же результат.

    python3 split_articles.py ~/Projects/ripa-1603 [--log split_log.json]

Пишет в entries.json поля text_it, text_it_dipl, text_src (+ note_split, plate_titles,
head_src там, где есть), рядом кладёт front.json и back.json.
Остальные поля entries.json не меняются.

Формат абзацев - как text_fr в books/iconologie: массив строк; подзаголовок - отдельный
абзац с «§» в начале; стихи и цитаты отдельной строкой присоединены к предыдущему абзацу
через «¶», строки стиха разделены « / ». Курсив (*) снят: в эталонах его нет.

Граница статьи = заголовок. Заголовок привязывается к статье по названию из Tavola и
ближайшему скану (match_title), исключения перечислены в MANUAL - проверены по тексту.
"""
import difflib
import json
import os
import re
import sys
import unicodedata

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = os.path.join(BASE, "pages")
FIRST, LAST = 26, 544          # основной текст
BACK_FROM = (544, 3)           # Laus DEO ... - уже конец книги

# --- таблицы решений ---------------------------------------------------------

# заголовок (скан:строка) -> статья; там, где название в тексте не совпало с Tavola
MANUAL = """
r48 61:8  r52 69:4  r70 81:17  r103 99:5  r104 101:11  r105 103:2  r106 104:7  r185 162:13
r190 164:17  r191 164:22  r194 166:20  r198 169:15  r204 175:6  r208 177:15  r220 182:22
r221 182:27  r222 183:2  r223 183:5  r260 204:24  r266 207:12  r271 209:4  r310 243:7
r311 244:4  r373 316:12  r431 375:2  r433 375:16  r437 377:10  r438 377:15  r439 377:17
r440 378:9  r441 378:13  r445 381:5  r445 382:3  r446 382:4  r447 382:13  r452 386:5
r503 430:13  r517 440:2  r550 463:7  r606 499:22  r612 504:12  r632 516:24  r632 517:18
r657 541:7  r10 33:14  r604 499:8  r292 220:9  r293 221:4  r339 260:8  r341 260:13
r534 450:12  r536 451:7  r536 453:2  r536 453:6  r182 159:19  r180 159:14  r270 209:26
r270 210:11  r569 473:4  r575 474:12  r549 463:31  r515 436:3  r544 457:8  r544 457:17
r547 459:5  r168 145:7  r170 146:9  r166 146:11  r233 192:2  r399 345:9  r592 492:4
r597 497:21  r597 497:27  r645 529:2  r654 538:6  r337 258:8  r621 509:9  r624a 513:11
r624a 513:19  r624b 513:23  r435 376:10
"""
# статьи, которых в Tavola нет (решение владельца): после какой вставить -> запись
ADDED = [
    ("r624", dict(id="r624a", title="Tribulatione", pages=["492"], printed_pages_raw=None, tavola_scan=None,
                  page=492, scan=513, has_img=None, img_scan=None, title_printed="TRIBVLATIONE", text_scan=513,
                  note_tavola="в Tavola отсутствует")),
    ("r624a", dict(id="r624b", title="Tristitia, ouero Rammarico del ben'altrui", pages=["492"],
                   printed_pages_raw=None, tavola_scan=None, page=492, scan=513, has_img=None, img_scan=None,
                   title_printed="TRISTITIA, OVERO Rammarico del ben'altrui.", text_scan=513,
                   note_tavola="в Tavola отсутствует")),
]
# статья начинается на строке без заголовка: название только в колонтитуле или в подписи гравюры
RUNHEAD = {
    (132, 2): ("r154", "DISPREGIO DEL MONDO.", "колонтитул"),
    (197, 19): ("r249", "FVRORE.", "подпись гравюры"),
    (199, 2): ("r252", "FVROR POETICO.", "подпись гравюры"),
    (246, 2): ("r318", "INCOSTANZA.", "колонтитул"),
    (301, 2): ("r360", "FRIVLI.", "колонтитул"),
    (304, 2): ("r361", "CORSICA.", "колонтитул"),
    (359, 2): ("r411", "AMERICA.", "колонтитул"),
    (471, 2): ("r568", "SERVITV'", "колонтитул"),
    (478, 2): ("r581", "SOCCORSO.", "колонтитул"),
    (479, 2): ("r582", "SOLITVDINE.", "колонтитул"),
    (482, 2): ("r584", "SOLSTITIO ESTIVO.", "колонтитул"),
    # подзаголовки внутри статьи, стоящие в колонтитуле
    (150, 2): ("r171", "Eloquenza.", "колонтитул"),
    (151, 2): ("r173", "Equità del Reuerendiss. Padre Fr. Ignatio.", "колонтитул"),
    (353, 2): ("r407", "MONDO. Come dipinto nel primo libro de i Commenti Hieroglifici di "
                       "Pierio Valeriano.", "колонтитул"),
}
# заголовок занимает две строки: вторая строка присоединяется к первой
JOIN_HEAD = {(177, 16), (175, 7), (243, 8), (430, 14), (375, 3), (375, 17), (377, 11),
             (377, 18), (378, 10), (378, 14), (513, 24)}
# размечено как заголовок, но это надпись внутри текста
NOT_HEAD = {(531, 10)}
# короткая строка перед инициалом, но не подзаголовок (стих Евангелия и т. п.)
NOT_SUB = {(61, 11), (64, 5), (65, 5)}

# стихи и стихотворные цитаты, набранные прямым (курсивные строки находятся сами)
VERSE = """
53:9-20 56:6-9 57:5-12 57:16-19 67:3-4 67:7-20 68:6 68:8-9 72:12-15 73:15-17 76:7-8 77:7-14 80:14
81:4-15 81:22 82:3-8 82:19-20 83:10 86:10 86:11 87:6-11 87:18 87:20-21 90:2-15 100:6 100:8
101:5-6 101:8-10 102:5-8 104:4-6 105:5 105:8-10 107:13-15 108:6 108:8-11 110:6-13 114:7-20 114:22
119:3 119:11-40 119:42-120:11 120:21-22 120:24-27 120:29-32 121:4-6 121:9-18 122:3-6 124:8-9
124:17-18 125:9-14 125:22 128:8-9 141:2-9 142:10-11 143:3-4 143:6-27 146:13-16 146:18-20 147:3-7
147:10-17 157:7-14 157:17-32 158:2-17 158:19-26 158:29-44 158:48-159:13 159:26-28 177:5-7 179:4-11
180:13 181:20 182:4-7 182:13-20 182:25-26 182:30 183:8-10 184:3 192:12 192:16-17 196:6-13
196:28-197:17 198:9 211:5 211:7-8 212:3-213:37 214:18-19 218:9 218:12-14 224:3 225:3-5 228:4 230:8
230:12 230:18-19 230:21 231:5-6 231:8 231:10-26 231:29 231:31 232:5-25 233:5 233:7 233:9 233:11
233:14 233:16 233:18-19 233:21 233:24-27 233:29-30 234:2-4 234:7 234:9 234:19-23 234:25 237:3-4
239:8-9 241:5-7 263:3 263:5 263:7-22 263:27-28 263:30-33 264:6-31 264:33-42 266:7 266:10
266:13-25 266:27 267:11-12 268:4-5 268:7 269:5-8 269:10 269:12-14 269:16-18 269:20-21 269:23
270:2-4 271:6 271:10 277:6 277:8 277:10 278:3-8 278:10 279:2-10 279:12-13 279:16 279:18-20
279:22-24 279:25-26 279:28-30 351:3-5 351:11-20 355:11-14 355:18 358:3 358:5 358:7-10 384:3
393:7 424:19-20 425:3-5 429:8 429:11 429:14 429:17 439:2-9 441:9-10 443:3-4 450:2 450:5-6
450:16-451:6 452:9-11 456:5-6 457:5-6 457:9-16 465:2-3 486:7-22 487:3-6 488:17-24 500:8-10 500:12
506:7-507:14 507:20-22 508:11-12 531:14-15 535:11 538:14-17
"""
# в транскрипции попало в поле «Маргиналии», но по снимку это слова самого текста
RESTORE = {
    (70, "nel suo Salmo"): "nel suo 1. Salmo",
    (280, "Meccania Taurum"): "Meccania Taurum Dona Ioui.",
}
# страницы, где проза записана построчно (строка файла = строка книги)
HARD = set(range(280, 300)) | set(range(460, 490))

NOTES = {
    "r337": "Скан 0258: два заголовка подряд – «INSTABILITA.» (стр. 8 файла) и «Instabilità, ouero "
            "Incostanza.» (стр. 12); в Tavola одна статья. Оба текста отнесены сюда.",
    "r339": "Скан 0260: два заголовка «INTELLIGENZA»; в Tavola две статьи с этим названием (r339 и "
            "r341), между ними Intrepidità. Первый текст отдан r339, второй – r341.",
    "r341": "Второй текст «Intelligenza.» на скане 0260 стоит до Intrepidità; Tavola указывает "
            "следующую страницу (скан 0261), где только гравюра. Связь r341 с ним – по порядку, не по странице.",
    "r373": "Скан 0316: перед «Lussuria.» стоит «Libidine, ò Lussuria.» Граница с r372 (Libidine) может "
            "проходить и после этого текста; сейчас он отнесён к r373.",
    "r372": "См. r373: текст «Libidine, ò Lussuria.» (скан 0316) может принадлежать этой статье.",
    "r233": "Скан 0192: «Fortuna.» стоит после Fortuna pacifica (r237), отдельно от основного текста "
            "статьи; присоединена как второй отрезок.",
    "r399": "Скан 0345–0347: «MESI. Come dipinti da Eustachio Filosofo» стоят между r400 и r401; в Tavola "
            "отдельной строки нет. Отнесены к r399 как второй отрезок.",
    "r592": "Скан 0492: «SPERANZA. come dipinta da gli antichi» стоит после r593; отнесена к r592 "
            "вторым отрезком, но может быть продолжением r593.",
    "r597": "Скан 0497–0498: серии «STAGIONI» (медаль Каракаллы; Флоренция). Общие вступления отнесены "
            "сюда; четыре времени года флорентийской серии – к r598–r601.",
    "r645": "Скан 0529: «VIRTV' DELL' ANIMO, ET DEL CORPO» (медаль Траяна) в Tavola отдельно не названа; "
            "отнесена сюда (Tavola даёт для Virtù heroica с. 508), но может принадлежать r646.",
    "r654": "Скан 0538: «Vittoria della Medaglia di Tito» идёт сразу после Vittoria nauale (r655); "
            "отнесена к r654, но может быть вариантом r655.",
    "r621": "Скан 0509: «TORMENTO.» стоит после Tormento d'Amore; в Tavola такой статьи нет, отнесён сюда.",
    "r435": "Скан 0376: только общий заголовок «NINFE DE L'ARIA.» без текста; отдельные нимфы – r436–r441.",
    "r180": "Скан 0159: общий заголовок «ETA DELL'ORO, ARGENTO, BRONZO, & ferro; come rappresentate in "
            "Parigi» относится к r180–r183; положен в r180, где серия начинается.",
    "r270": "Скан 0210: «Giustitia nelle Medaglie d'Adriano…» стоит после Giustitia rigorosa (r273); "
            "отнесена к r270 отдельным отрезком.",
    "r445": "Скан 0382: общий заголовок «Le quattro parti de la Notte.» положен сюда, а не в r446.",
    "r95": "Скан 0094: абзац «Donna che calchi vn monte d'armi…» – второй вариант Clemenza без заголовка; "
           "оставлен здесь.",
    "r632": "Скан 0516–0517: у Эола два текста («Eolo Re de Venti.» и «EOLO. Come si possa dipingere "
            "d'altra maniera»); оба отнесены сюда.",
    "r59": "Только общий заголовок раздела; описания – в следующих статьях.",
    "r69": "Только общий заголовок раздела; описания – в следующих статьях.",
    "r102": "Только общий заголовок раздела; описания – в следующих статьях.",
    "r560": "Только общий заголовок раздела; описания – в следующих статьях.",
    "r631": "Скан 0516–0517: «VENTI.» напечатано дважды – перед Эолом (только заголовок) и после него "
            "(с текстом); оба отрезка здесь.",
    "r210": "Только общий заголовок раздела; описания – в следующих статьях.",
}

# --- чтение страниц ----------------------------------------------------------

SERVICE = re.compile(r"^(Колонтитул|Кустод|Сигнатура|Маргиналии|Рукописно|Штамп|Нумерация):\s*(.*)$")
VAR = re.compile(r"\{([^{}|]+)\|([^{}|]+)\}")
END = re.compile(r"[.?!:]['\"»)]*$")


def read_page(scan):
    """-> [(номер строки, текст)], {служебное поле: [значения]}"""
    body, foot, last = [], {}, None
    with open(os.path.join(PAGES, "%04d.md" % scan), encoding="utf-8") as f:
        lines = f.read().split("\n")
    for n, line in enumerate(lines, 1):
        if n == 1:
            continue
        for (s, old), new in RESTORE.items():
            if s == scan and old in line and not last:
                line = line.replace(old, new)
        m = SERVICE.match(line)
        if m and (last or m[1] == "Колонтитул"):
            last = m[1]
            foot.setdefault(last, []).append(m[2])
        elif last:
            if line.strip():
                foot[last].append(line)
        elif line.strip():
            body.append((n, line.strip()))
    return body, foot


def tokens(scan):
    out = []
    for n, line in read_page(scan)[0]:
        m = re.match(r"^\[ЗАГОЛОВОК: (.*?)\](?: (\[ГРАВЮРА.*\]))?$", line)
        if m and (scan, n) not in NOT_HEAD:
            out.append(dict(s=scan, n=n, k="H", t=m[1]))
            if m[2]:
                out.append(dict(s=scan, n=n, k="G", t=m[2]))
        elif m:
            out.append(dict(s=scan, n=n, k="P", t=m[1], ini=False))
        elif re.match(r"^\[(ГРАВЮРА|ВИНЬЕТКА).*\]$", line):
            out.append(dict(s=scan, n=n, k="G" if line[1] == "Г" else "V", t=line))
        else:
            for part in line.split("\\n"):      # 0082: три стиха в одной строке файла
                out.append(dict(s=scan, n=n, k="P", t=part, ini="[ИНИЦИАЛ" in part[:12]))
    return out


def norm(s):
    s = VAR.sub(r"\2", s)
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = s.replace("v", "u").replace("j", "i").replace("&", " e ").replace("'", " ")
    s = re.sub(r"[^a-z ]", " ", s)
    s = re.sub(r"\bet\b", "e", s)
    return " ".join(re.sub(r"(.)\1", r"\1", s).split())


def layer(s, g):
    return VAR.sub(lambda m: m.group(g), s)


def clean(s):
    s = re.sub(r"\[ИНИЦИАЛ: ([^\]]*)\]", r"\1", s).replace("*", "")
    return re.sub(r"\s+", " ", s).strip()


def letters(s):
    return re.sub(r"[^\w]", "", layer(s, 1)).lower()


def verse_set(spec):
    out = set()
    for item in spec.split():
        a, _, b = item.partition("-")
        s, n = map(int, a.split(":"))
        s2, n2 = (s, n) if not b else (tuple(map(int, b.split(":"))) if ":" in b else (s, int(b)))
        out.update((x, y) for x in range(s, s2 + 1)
                   for y in range(n if x == s else 1, (n2 if x == s2 else 999) + 1))
    return out


# --- разметка потока ---------------------------------------------------------

def is_italic(t):
    return bool(re.match(r"^(\[ИНИЦИАЛ: .\])?(\*[^*]+\*\s*)+[.,;:]?$", t))


def classify(T):
    """Проставить роли: title / sub / caption / line; kind строки: prose / verse."""
    verse = verse_set(VERSE)
    for i, t in enumerate(T):
        if t["k"] == "P":
            t["role"] = "line"
            t["verse"] = (t["s"], t["n"]) in verse
        elif t["k"] == "H":
            t["role"] = "head"
    # надписи над гравюрой, разрывающие чужой текст
    for i, t in enumerate(T):
        if t["k"] == "G":
            j = i + 1
            while j < len(T) and T[j]["k"] in "GV":
                j += 1
            if j < len(T) and not (T[j]["k"] == "H" or T[j].get("ini")):
                q = i - 1
                while q >= 0 and T[q]["k"] == "H" and T[q]["s"] == t["s"]:
                    T[q]["role"] = "plate"
                    q -= 1
    R = [t for t in T if t["k"] in "HP" and t.get("role") != "plate"]
    for i, t in enumerate(R):
        prev, nxt = (R[i - 1] if i else None), (R[i + 1] if i + 1 < len(R) else None)
        pos = (t["s"], t["n"])
        if t["k"] == "H" and prev and prev["k"] == "H" and pos not in JOIN_HEAD \
                and re.match(r"(nela|nele|del|come)\b", norm(t["t"])) and prev["s"] == t["s"]:
            t["role"] = "caption"      # «Nella Medaglia d'Adriano» после заголовка
        if t["k"] != "P" or t["ini"] or t["verse"]:
            continue
        after_head = prev and prev["role"] in ("head", "sub") and prev["s"] == t["s"]
        if after_head and len(t["t"]) < 120 and nxt and (nxt.get("ini") or nxt["verse"] if nxt["k"] == "P" else False):
            t["role"] = "caption"
        elif nxt and nxt.get("ini") and nxt["s"] == t["s"] and len(t["t"]) < 90 and pos not in NOT_SUB \
                and (is_italic(t["t"]) or len(t["t"]) < 62) and re.sub(r"\W", "", t["t"])[:1].isupper():
            t["role"] = "sub"
        elif is_italic(t["t"]) and len(t["t"]) < 125 and not re.match(r"\*?(Cauate da|Come dipinte da)", t["t"]):
            t["verse"] = True
    for t in T:
        if (t["s"], t["n"]) in JOIN_HEAD:
            t["role"] = "head2"
    for t in R:                        # стих с инициалом, набранный курсивом (0044)
        if t["k"] == "P" and t["ini"] and is_italic(t["t"]) and len(t["t"]) < 100:
            t["verse"] = True
    return R


# --- привязка ----------------------------------------------------------------

def assign(R, items, T):
    ids = {it["id"]: i for i, it in enumerate(items)}
    by = {}
    for i, it in enumerate(items):
        by.setdefault(norm(it["title"]), []).append(i)
    man = MANUAL.split()
    manual = {tuple(map(int, b.split(":"))): a for a, b in zip(man[::2], man[1::2])}
    assert len(manual) == len(man) // 2

    def match_title(t):
        c = by.get(norm(t["t"]))
        if not c:
            r = difflib.get_close_matches(norm(t["t"]), list(by), 1, 0.86)
            c = by[r[0]] if r else []
        return min(c, key=lambda i: abs((items[i]["scan"] or 0) - t["s"])) if c else None

    cur = None
    for t in R:
        pos = (t["s"], t["n"])
        if pos in manual:
            cur = manual.pop(pos)
            if t["k"] == "P":
                t["role"] = "sub"
        elif t["role"] == "head":
            m = match_title(t)
            if m is not None:
                cur = items[m]["id"]
        rh = [k for k in RUNHEAD if k[0] == t["s"] and not RUNHEAD[k][2].startswith("_")
              and k not in USED and k[1] <= t["n"]]
        for k in rh:
            USED.add(k)
            cur = RUNHEAD[k][0]
            t["runhead"] = RUNHEAD[k]
        t["art"] = cur
    assert not manual, manual
    assert len(USED) == len(RUNHEAD), set(RUNHEAD) - USED
    plates = {}
    for t in T:
        if t["k"] == "H" and t["role"] == "plate":
            pos = (t["s"], t["n"])
            m = match_title(t)
            art = {(100, 2): "r103", (102, 2): "r104", (211, 3): "r274"}.get(pos) or items[m]["id"]
            plates.setdefault(art, []).append(dict(scan=t["s"], line=t["n"], text=t["t"]))
        elif t["k"] == "G" and re.match(r"\[ГРАВЮРА: (?!без подписи)", t["t"]) and (t["s"], t["n"]) not in RUNHEAD:
            cap = t["t"][len("[ГРАВЮРА: "):-1]
            if not re.search(r"\w", cap):
                continue
            m = match_title(dict(s=t["s"], t=cap))
            art = {28: "r2", 178: "r209", 193: "r242"}.get(t["s"]) or items[m]["id"]
            plates.setdefault(art, []).append(dict(scan=t["s"], line=t["n"], text=cap, caption=True))
    return ids, plates


USED = set()

# --- склейка -----------------------------------------------------------------


def dedupe(tail, head, kust):
    """Снять кустод, попавший в текст: конец страницы повторён в начале следующей.
    -> (tail, head, снятый текст или None, где снят)"""
    A, B = letters(tail), letters(head)
    K = letters(kust)
    size = 0
    for k in range(min(16, len(A)), 1, -1):
        if B.startswith(A[-k:]) and (k > 2 or A[-k:] == K):
            size = k
            break
    if not size or (K and not (K.startswith(A[-size:]) or A[-size:].endswith(K) or K.endswith(A[-size:])
                               or A[-size:].startswith(K))):
        return tail, head, None, None

    def cut(s, k, back):
        c, i = 0, len(s) if back else 0
        while c < k:
            if back:
                i -= 1
            if s[i].isalnum():
                c += 1
            if not back:
                i += 1
        return i
    i = cut(tail, size, True)
    if i == 0 or not tail[i - 1].isalnum():
        j = i
        while j and tail[j - 1] in " '&":      # «& diuer-» | «& diuerse»
            if tail[j - 1] == "&":
                i = j - 1
            j -= 1
        if not head.startswith("&"):
            i = cut(tail, size, True)
        return tail[:i].rstrip(), head, tail[i:], "tail"
    m = VAR.match(head)
    i = m.end() if m and letters(m[1]) == A[-size:] else cut(head, size, False)
    cutted, rest = head[:i], head[i:]
    if tail.endswith("-"):
        tail = tail[:-1]
    amp = re.match(r"[\s,]*&", rest)
    if amp and tail.endswith("&"):              # «il corpo, &» | «po, & l'anima»
        return tail, rest[amp.end():], cutted + amp[0], "head"
    if rest[:1] and rest[0] in ".,;:" and tail.rstrip()[-1:] in ".,;:":
        cutted += rest[0]
        rest = rest[1:]
    return tail, rest, cutted, "head"


class Builder:
    def __init__(self, vocab):
        self.vocab, self.log = vocab, dict(dups=[], word_joins=[], page_paras=[], hard_amb=[])

    def glue(self, a, b, at):
        """Склеить две части прозы с учётом переноса слова."""
        if not b:
            return a
        if not a:
            return b
        if a.endswith("-"):
            return a[:-1] + b
        if not re.match(r"[\w&{(\[*]", b) and b[0] != "'":
            return a + b
        x, y = re.search(r"([^\W\d]+)$", a), re.match(r"([^\W\d]+)", b)
        if x and y:
            w1, w2 = x[1].lower(), y[1].lower()
            v = self.vocab
            if y[1][0].islower() and v.get(w1 + w2, 0) > 0 and (v.get(w1, 0) == 0 or v.get(w2, 0) == 0 or (v.get(w1, 0) < 2 and v.get(w2, 0) < 2)):
                self.log["word_joins"].append([at, a[-20:], b[:20]])
                return a + b
        return a + " " + b


def build(R, feet, B):
    """-> {id: [отрезок]}; отрезок = dict(from,to,pars=[(kind,text)])"""
    arts, prev = {}, None
    last_on = {}
    for t in R:
        last_on[t["s"]] = t
    dup_tail = None
    for idx, t in enumerate(R):
        a = t["art"]
        new_seg = prev is None or prev["art"] != a
        if new_seg:
            seg = dict(a=(t["s"], t["n"]), z=None, pars=[])
            arts.setdefault(a, []).append(seg)
        pars = seg["pars"]
        seg["z"] = (t["s"], t["n"])
        txt = clean(t["t"])
        if t.get("runhead"):
            pars.append(["runhead", "§" + t["runhead"][1]])
        role = t["role"]
        if role in ("head", "sub"):
            pars.append(["head", "§" + txt])
        elif role == "head2":
            pars[-1][1] += " " + txt
        elif role == "caption":
            pars.append(["caption", txt])
        else:
            same = prev and prev["art"] == a and prev["role"] == "line" and pars and pars[-1][0] in ("prose", "verse")
            crossing = same and prev["s"] != t["s"]
            how = None
            if crossing and not t["ini"] and not t.get("runhead"):
                k = " ".join(feet[prev["s"]].get("Кустод", []))
                tail, head, cutted, where = dedupe(pars[-1][1], txt, k)
                if cutted:
                    B.log["dups"].append([prev["s"], t["s"], cutted, where, pars[-1][1][-30:], txt[:30]])
                    pars[-1][1], txt = tail, head
                    how = "raw" if where == "head" else None
                    if not tail:
                        pars.pop()
            last = pars[-1] if pars else None
            if t["verse"]:
                if last and last[0] == "verse" and prev["verse"]:
                    last[1] += " / " + txt
                elif last and last[0] in ("prose", "caption", "verse"):
                    last[1] += " ¶" + txt
                    last[0] = "verse"
                else:
                    pars.append(["verse", "¶" + txt])
            else:
                cont = False
                if same and not t["ini"] and last and last[0] == "prose":
                    pt = last[1]
                    first = re.sub(r"^[^\w&]*", "", layer(txt, 2))[:1]
                    low = first.islower() or first == "&"
                    if how == "raw" or pt.endswith("-"):
                        cont = True
                    elif crossing or t["s"] in HARD:
                        # «Emilia da M. | Lepido Emilio», «per la S. | Fede»
                        cont = low or not END.search(pt) or bool(re.search(r"\b[A-Z]\.$", pt))
                        if crossing and not cont:
                            B.log["page_paras"].append([t["s"], pt[-30:], txt[:30]])
                        if t["s"] in HARD and not cont and not crossing and len(prev["t"]) >= 60:
                            B.log["hard_amb"].append([t["s"], t["n"], prev["t"][-30:], txt[:30], len(prev["t"])])
                    else:
                        cont = low and not END.search(pt) and prev["n"] + 1 == t["n"] and not first == ""
                if cont:
                    if how == "raw":
                        last[1] += txt
                    else:
                        last[1] = B.glue(last[1], txt, "%04d:%d" % (t["s"], t["n"]))
                else:
                    pars.append(["prose", txt])
        prev = t
    return arts


# --- начало и конец книги ----------------------------------------------------

FRONT = [
    ("r1603_title", "Titolo", "Титульный лист", 2, 2, "lines"),
    ("r1603_dedic", "Dedica a Lorenzo Saluiati", "Посвящение Лоренцо Сальвиати", 4, 5, "prose"),
    ("r1603_sonetti", "Sonetti in lode dell'autore", "Два сонета автору", 6, 6, "verse"),
    ("r1603_anagramma", "Anagramma", "Анаграмма Донноло", 7, 7, "verse"),
    ("r1603_proemio", "Proemio a' lettori", "Вступление к читателям", 8, 15, "prose"),
    ("r1603_avvertimento", "Avvertimento", "Предупреждение об опечатках", 16, 16, "prose"),
    ("r1603_tavola", "Tavola delle figure che si descriuono nell'opera", "Указатель фигур", 17, 25, "lines"),
]
BACK = [
    ("r1603_fine", "Laus Deo. Finis", "Конец текста", 544, 544, "lines"),
    ("r1603_imprimatur", "Imprimatur", "Одобрение цензуры", 545, 545, "lines"),
    ("r1603_errori_intaglio", "Errori commessi nell'intaglio", "Ошибки в гравюрах", 546, 546, "lines"),
    ("r1603_errori", "Errori di stampa", "Опечатки", 547, 548, "lines"),
    ("r1603_registro", "Registro", "Регистр тетрадей и колофон", 549, 549, "lines"),
]
FRONT_CAPTIONS = {(7, 3), (7, 4), (7, 5)}


def outer(spec, feet, B, group):
    out = []
    for oid, title, ru, a, z, mode in spec:
        T = [t for s in range(a, z + 1) for t in tokens(s) if t["k"] in "HP"
             and not (s == 544 and t["n"] < BACK_FROM[1])]
        pars, prev = [], None
        for t in T:
            txt = clean(t["t"])
            if t["k"] == "H":
                pars.append(["head", "§" + txt])
            elif mode == "verse" and (t["s"], t["n"]) not in FRONT_CAPTIONS:
                if pars and pars[-1][0] == "verse":
                    pars[-1][1] += " / " + txt
                else:
                    pars.append(["verse", "¶" + txt])
            elif mode == "prose" and prev and prev["s"] != t["s"] and not t["ini"]:
                k = " ".join(feet[prev["s"]].get("Кустод", []))
                tail, head, cutted, where = dedupe(pars[-1][1], txt, k)
                if cutted:
                    B.log["dups"].append([prev["s"], t["s"], cutted, where, pars[-1][1][-30:], txt[:30]])
                first = re.sub(r"^[^\w&]*", "", head)[:1]
                if where == "head":
                    pars[-1][1] = tail + head
                elif tail.endswith("-") or not END.search(tail) or first.islower() or first == "&":
                    pars[-1][1] = B.glue(tail, head, "%04d:%d" % (t["s"], t["n"]))
                else:
                    pars[-1][1] = tail
                    pars.append(["prose", head])
            else:
                pars.append(["prose", txt])
            prev = t
        out.append(dict(id=oid, title=title, ru=ru, group=group, textOnly=True,
                        scans=["%04d" % s for s in range(a, z + 1)],
                        text_it=[layer(p, 2) for _, p in pars],
                        text_it_dipl=[layer(p, 1) for _, p in pars]))
    return out


# --- главное -----------------------------------------------------------------

def main():
    repo = os.path.expanduser(sys.argv[1])
    path = os.path.join(repo, "entries.json")
    with open(path, encoding="utf-8") as f:
        raw = f.read()
    data = json.loads(raw)
    items = data["items"]
    for after, rec in ADDED:
        if not any(it["id"] == rec["id"] for it in items):
            items.insert(next(i for i, it in enumerate(items) if it["id"] == after) + 1, dict(rec))
    new = ("text_it", "text_it_dipl", "text_src", "head_src", "note_split", "plate_titles")
    for it in items:
        for k in new:
            it.pop(k, None)
    feet = {s: read_page(s)[1] for s in range(1, 550)}
    T = [t for s in range(FIRST, LAST + 1) for t in tokens(s) if (s, t["n"]) < BACK_FROM]
    vocab = {}
    for t in T:
        if t["k"] == "P":
            w = re.findall(r"[^\W\d]+", layer(clean(t["t"]), 2).lower())
            for x in w[1:-1]:
                vocab[x] = vocab.get(x, 0) + 1
    R = classify(T)
    ids, plates = assign(R, items, T)
    B = Builder(vocab)
    arts = build(R, feet, B)
    for it in items:
        segs = arts.get(it["id"])
        if not segs:
            print("НЕТ ТЕКСТА", it["id"], it["title"])
            continue
        pars, src = [], []
        for g in segs:
            src.append(dict(scan=["%04d" % g["a"][0], "%04d" % g["z"][0]],
                            line=[g["a"][1], g["z"][1]], par=[len(pars), len(pars) + len(g["pars"])]))
            pars += g["pars"]
        it["text_it"] = [layer(p, 2) for _, p in pars]
        it["text_it_dipl"] = [layer(p, 1) for _, p in pars]
        it["text_src"] = src
        rh = [i for i, (k, _) in enumerate(pars) if k == "runhead"]
        if rh:
            it["head_src"] = [dict(par=i, src=next(v[2] for v in RUNHEAD.values()
                                                   if v[0] == it["id"] and "§" + v[1] == pars[i][1])) for i in rh]
        if it["id"] in NOTES:
            it["note_split"] = NOTES[it["id"]]
        if it["id"] in plates:
            it["plate_titles"] = plates[it["id"]]
    tail = raw[len(raw.rstrip("\n")):]
    with open(path, "w", encoding="utf-8") as f:
        f.write(json.dumps(data, ensure_ascii=False, indent=1) + tail)
    for name, spec, group in (("front.json", FRONT, "Вступительные тексты"), ("back.json", BACK, "Конец книги")):
        with open(os.path.join(repo, name), "w", encoding="utf-8") as f:
            json.dump(dict(version=1, items=outer(spec, feet, B, group)), f, ensure_ascii=False, indent=1)
            f.write("\n")
    if "--log" in sys.argv:
        with open(sys.argv[sys.argv.index("--log") + 1], "w", encoding="utf-8") as f:
            json.dump(B.log, f, ensure_ascii=False, indent=1)
    print("статей с текстом:", sum("text_it" in it for it in items), "из", len(items))


if __name__ == "__main__":
    main()
