#!/usr/bin/env python3
"""
Ripa 1603, этап 2, шаг 1: проверка нарезки, сделанной split_articles.py.
Источник сравнения - TEXT_reading.md / TEXT_diplomatic.md (не pages/ и не код нарезки).

    python3 check_articles.py ~/Projects/ripa-1603 --log split_log.json [--old entries_до.json] [--json out.json]
"""
import difflib
import json
import os
import re
import sys
import unicodedata

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOOT = re.compile(r"^(Колонтитул|Кустод|Сигнатура|Маргиналии|Рукописно|Штамп|Нумерация):")
# статьи, которых нет в Tavola: добавлены на шаге 2
ADDED = {"r624a", "r624b"}
# привязка гравюр (шаг 2) меняет эти поля намеренно
BIND = {"img", "bind_method", "bind_conf"}
# названия (шаг 3, titles.py): title_printed правится у 80 статей, остальные поля новые; text_ru - шаг 4
NAMES = {"fr", "name_fr", "ru", "en", "title_printed", "text_ru", "text_en", "text_fr"}   # text_en/text_fr - этап 3
NEW = {"text_it", "text_it_dipl", "text_src", "head_src", "note_split", "plate_titles"}
# поля для сайта (tools/build_ripa1603.py site) — пересобираются из text_ru и прочего, в сверку «старые поля» не входят
SITE = {"part", "num", "flag", "group", "group_fr", "group_page", "scans", "caption", "qm_ru", "links_ru", "links_it", "page_site", "qm_en", "qm_fr", "links_en", "links_fr"}


def book(name):
    """-> {скан: [(строка, текст)]} без служебных строк и без пометок транскрипции."""
    out, scan, foot = {}, None, False
    for line in open(os.path.join(BASE, name), encoding="utf-8").read().split("\n"):
        m = re.match(r"^## Скан (\d{4})", line)
        if m:
            scan, foot = int(m[1]), False
            out[scan] = []
            continue
        if scan is None or not line.strip():
            continue
        if FOOT.match(line):
            foot = True
        if foot:
            continue
        if line.startswith("[ВИНЬЕТКА"):
            continue
        line = re.sub(r"\[ГРАВЮРА[^\]]*\]", "", line)
        head = line.startswith("[ЗАГОЛОВОК: ")
        line = re.sub(r"^\[ЗАГОЛОВОК: (.*)\]\s*$", r"\1", line.strip())
        line = re.sub(r"\[ИНИЦИАЛ: ([^\]]*)\]", r"\1", line).replace("\\n", " ")
        if line.strip():
            out[scan].append((head, line.strip()))
    return out


def squeeze(s):
    """Посимвольно, кроме пробелов, знаков курсива и дефисов переноса."""
    return re.sub(r"[\s*\-]", "", s)


def letters(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z]", "", s.replace("&", "e").replace("v", "u"))


def main():
    repo = os.path.expanduser(sys.argv[1])
    arg = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None
    E = json.load(open(os.path.join(repo, "entries.json"), encoding="utf-8"))["items"]
    F = json.load(open(os.path.join(repo, "front.json"), encoding="utf-8"))["items"]
    Z = json.load(open(os.path.join(repo, "back.json"), encoding="utf-8"))["items"]
    log = json.load(open(arg("--log"), encoding="utf-8"))
    res = {}
    # 1. полнота
    res["n"] = len(E)
    res["added"] = [(e["id"], e["title"], e.get("note_tavola")) for e in E if e["id"] in ADDED]
    res["empty"] = [e["id"] for e in E if not e.get("text_it") or not e.get("text_it_dipl")]
    res["layers_differ_len"] = [e["id"] for e in E + F + Z if len(e["text_it"]) != len(e["text_it_dipl"])]
    # 2. порядок
    pos = lambda g: (int(g["scan"][0]), g["line"][0])
    key = [pos(e["text_src"][0]) for e in E]
    res["order_breaks"] = [(E[i]["id"], E[i]["title"], key[i], E[i + 1]["id"], E[i + 1]["title"], key[i + 1])
                           for i in range(len(E) - 1) if key[i] >= key[i + 1]]
    res["multi_segment"] = [(e["id"], e["title"], [(g["scan"][0], g["line"][0]) for g in e["text_src"]])
                            for e in E if len(e["text_src"]) > 1]
    # 3. посимвольная сверка
    segs = sorted(((pos(g), e, g) for e in E for g in e["text_src"]), key=lambda x: x[0])
    for i in range(1, len(segs)):
        a, b = segs[i - 1][2], segs[i][2]
        assert (int(a["scan"][1]), a["line"][1]) < pos(b), ("отрезки перекрываются", segs[i][1]["id"])
    cov = all(sorted(sum((list(range(*g["par"])) for g in e["text_src"]), [])) == list(range(len(e["text_it"]))) for e in E)
    res["segments_cover"] = cov
    exp_add = {squeeze(e["text_it"][h["par"]])[1:] for e in E for h in e.get("head_src", [])}
    plates = [squeeze(p["text"]) for e in E for p in e.get("plate_titles", []) if not p.get("caption")]
    dups = [d[2] for d in log["dups"]]
    for fld, name, g in (("text_it", "TEXT_reading.md", 2), ("text_it_dipl", "TEXT_diplomatic.md", 1)):
        B = book(name)
        lay = lambda s: squeeze(re.sub(r"\{([^{}|]+)\|([^{}|]+)\}", lambda m: m.group(g), s))
        main_src, back_src = "", ""
        for s in range(26, 545):
            for h, l in B[s]:
                if back_src or l.startswith("Laus DEO"):
                    back_src += squeeze(l)
                else:
                    main_src += squeeze(l)
        dst = "".join(squeeze(re.sub(r"(^§|¶| / )", " ", p)) for _, e, sg in segs for p in e[fld][sg["par"][0]:sg["par"][1]])
        front_src = "".join(squeeze(l) for s in range(2, 26) for _, l in B[s])
        back_src += "".join(squeeze(l) for s in range(545, 550) for _, l in B[s])
        r = dict(src=len(main_src), dst=len(dst))
        r["diffs"] = diff_linear(main_src, dst)
        left_p, left_d, left_a = list(plates), [lay(x) for x in dups], set(exp_add)
        r["plate_ok"], r["dup_ok"], r["runhead_ok"], r["unexpected"] = 0, 0, 0, []
        for op, a, b, pre, post in r.pop("diffs"):
            if not b and eat(a, left_p, left_d, r):
                continue
            if not a and any(rot(b, x) for x in left_a):
                x = next(x for x in left_a if rot(b, x))
                r["runhead_ok"] += 1
                left_a.discard(x)
                continue
            r["unexpected"].append((op, a, b, pre, post))
        r["left"] = dict(plates=left_p, dups=left_d, runheads=sorted(left_a))
        r["balance"] = len(main_src) - sum(map(len, plates)) - sum(len(lay(x)) for x in dups if not front_dup(x, log)) \
            + sum(map(len, exp_add)) - len(dst)
        for nm, src, items in (("front", front_src, F), ("back", back_src, Z)):
            d = "".join(squeeze(re.sub(r"(^§|¶| / )", " ", p)) for e in items for p in e[fld])
            r[nm] = dict(src=len(src), dst=len(d), diffs=diff_linear(src, d))
        res[fld] = r
    # 4. заголовок против title_printed и title
    bad = []
    for e in E:
        h = e["text_it"][0]
        a, tp, ti = letters(h), letters(e.get("title_printed") or ""), letters(e["title"])
        if a != tp:
            bad.append(dict(id=e["id"], text=h.lstrip("§"), printed=e.get("title_printed"), title=e["title"],
                            like_title=round(difflib.SequenceMatcher(None, a, ti).ratio(), 2)))
    res["title_same"] = len(E) - len(bad)
    res["title_diff"] = bad
    res["no_head"] = [e["id"] for e in E if not e["text_it"][0].startswith("§")]
    # 5. выбросы
    ln = {e["id"]: sum(len(p) for p in e["text_it"]) for e in E}
    v = sorted(ln.values())
    res["median"] = v[len(v) // 2]
    T = {e["id"]: e["title"] for e in E}
    res["short"] = [(i, T[i], n) for i, n in sorted(ln.items(), key=lambda x: x[1]) if n < 150]
    res["long"] = [(i, T[i], n) for i, n in sorted(ln.items(), key=lambda x: -x[1])[:15]]
    # 6. старые поля не изменены
    if arg("--old"):
        O = json.load(open(arg("--old"), encoding="utf-8"))["items"]
        cut = lambda L: [{k: x for k, x in e.items() if k not in NEW | BIND | NAMES | SITE} for e in L if e["id"] not in ADDED]
        res["old_fields_intact"] = cut(E) == cut(O)
        was = {e["id"]: e.get("title_printed") for e in O}
        res["title_printed_changed"] = sum(e.get("title_printed") != was.get(e["id"]) for e in E if e["id"] not in ADDED)
    res["names_missing"] = [e["id"] for e in E if not all(e.get(k) for k in ("fr", "name_fr", "ru", "en"))]
    leak = re.compile(r"DI CESARE RIPA|ICONOLOGIA\b|\[ИНИЦИАЛ|\[ЗАГОЛ|\[ГРАВ|\[ВИНЬ|Кустод|Сигнатура|Колонтитул|[{}|*]")
    res["leaks"] = [(e["id"], leak.search(p)[0], p[:60]) for e in E for p in e["text_it"] + e["text_it_dipl"] if leak.search(p)]
    if arg("--json"):
        json.dump(res, open(arg("--json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for k, x in res.items():
        print("==", k)
        print(json.dumps(x, ensure_ascii=False)[:3500])


def front_dup(x, log):
    return any(d[2] == x and d[0] < 26 for d in log["dups"])


def rot(x, y):
    """Сдвиг границы вставки внутри diff: «abX|ab» и «Xab» - одна и та же вставка."""
    return len(x) == len(y) and x in y + y


def eat(a, plates, dups, r):
    for bag, k in ((plates, "plate_ok"), (dups, "dup_ok")):
        for x in bag:
            if rot(a, x):
                bag.remove(x)
                r[k] += 1
                return True
    for i, x in enumerate(plates):        # две надписи подряд
        for y in plates[:i] + plates[i + 1:]:
            if rot(a, x + y) or rot(a, y + x):
                plates.remove(x), plates.remove(y)
                r["plate_ok"] += 2
                return True
    return False


def diff_linear(a, b):
    """Посимвольный diff длинных строк: идём синхронно, при расхождении ищем ближайшую общую опору."""
    out, i, j, N = [], 0, 0, 24
    while i < len(a) or j < len(b):
        if i < len(a) and j < len(b) and a[i] == b[j]:
            i += 1
            j += 1
            continue
        best = None
        for d in range(1, 3000):
            for di in range(0, d + 1) if d < 60 else (0, d):
                dj = d - di
                x, y = a[i + di:i + di + N], b[j + dj:j + dj + N]
                if x == y and (x or (i + di >= len(a) and j + dj >= len(b))):
                    best = (di, dj)
                    break
            if best:
                break
        if not best:
            out.append(("разрыв", a[i:i + 60], b[j:j + 60], a[max(0, i - 25):i], ""))
            break
        di, dj = best
        out.append(("del" if not dj else "ins" if not di else "sub", a[i:i + di], b[j:j + dj],
                    a[max(0, i - 25):i], a[i + di:i + di + 25]))
        i, j = i + di, j + dj
    return out


if __name__ == "__main__":
    main()
