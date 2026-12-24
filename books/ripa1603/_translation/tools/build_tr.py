#!/usr/bin/env python3
"""
Рипа 1603, этап 3: проверка и сборка английского и французского перевода
(_translation/<lang>/<id>.md -> entries.json, поле text_en / text_fr).

    python3 build_tr.py ~/Projects/ripa-1603 --lang en|fr [--check] [--dir ПАПКА] [id ...]

Без id - все файлы <lang>/r*.md. --check - только проверка, ничего не пишет.
--dir ПАПКА - проверить черновики порции (ПАПКА/<id>.md), не записывая (для переводчика).
Те же проверки, что build_ru.py (RULES.md, разделы Ж и И): абзацы 1 к 1 с text_it, заголовок = название
на языке (en / name_fr), на каждую цитату ¶ один блок только с переводом, число строк стиха,
сплошная нумерация помет [?N] и пояснения, разметка, архаизмы, правая/левая рука (предупреждение);
для французского - неразрывные пробелы перед : ; ! ? и внутри « ».
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_ru import parse  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUTHOR = re.compile(r"^\([^()]+\)$")
LANG = {
    "en": {"title": "en", "right": r"\bright\b", "left": r"\bleft\b",
           "old": re.compile(r"\b(thou|thee|thy|thine|hath|doth|whereof|wherein|whence|albeit|hither|thither|ere|unto|wherefore)\b", re.I)},
    "fr": {"title": "name_fr", "right": r"\bdroite?s?\b", "left": r"\bgauches?\b",
           "old": re.compile(r"\b(icelui|icelle|ledit|ladite|lesdits|moult)\b", re.I)},
}
NB = " "


HEAD_OWN = {"r48"}   # заголовок в тексте полнее названия (см. owner3b.py)

def fr_typo(b):
    """Ошибки французской типографики в абзаце (помета [?N] и знаки внутри неё не считаются)."""
    s = re.sub(r"\[\?\d*\]", "", b)
    err = []
    for m in re.finditer(r"(.)([;:!?])", s):
        if m[1] != NB and not (m[2] == ":" and m[1].isdigit()):
            err.append(f"нет неразрывного пробела перед «{m[2]}»: …{s[max(0, m.start() - 15):m.end() + 5]}…")
            break
    if re.search(r"«(?!" + NB + ")", s) or re.search(r"(?<!" + NB + ")»", s):
        err.append("в « » нужен неразрывный пробел внутри")
    if '"' in s:
        err.append("прямые кавычки \" (нужно « » или “ ”)")
    return err


def check(e, nums, tr, marks, stray, lang):
    L, err, it = LANG[lang], [], e["text_it"]
    if stray:
        err.append(f"строка вне абзаца: {stray[0][:60]}")
    if nums != list(range(1, len(it) + 1)):
        return err + [f"абзацев {len(nums)}, в text_it {len(it)} (номера {nums})"]
    if not tr[0].startswith("§" + e[L["title"]]) and e["id"] not in HEAD_OWN:
        err.append(f"заголовок «{tr[0]}», нужно «§{e[L['title']]}»")
    for n, (a, b) in enumerate(zip(it, tr), 1):
        if a.startswith("§") != b.startswith("§"):
            err.append(f"[{n}] знак § не совпадает")
        qa, qb = a.split("¶")[1:], b.split("¶")[1:]
        if len(qb) != len(qa):
            err.append(f"[{n}] цитат в оригинале {len(qa)}, блоков ¶ в переводе {len(qb)} (нужно {len(qa)}, только перевод)")
            continue
        for q, t in zip(qa, qb):
            if q.strip() and q.strip() == t.strip():
                err.append(f"[{n}] оригинал цитаты вместо перевода: «{t.strip()[:50]}»")
            lt = t.strip().split(" / ")
            if AUTHOR.match(lt[-1]):
                lt.pop()
            if len(lt) != len(q.strip().split(" / ")):
                err.append(f"[{n}] строк стиха {len(lt)}, в оригинале {len(q.strip().split(' / '))}")
        prose = b.split("¶")[0]
        if re.search(r"[*_`<>#]", b):
            err.append(f"[{n}] разметка в тексте")
        old = L["old"].search(b)
        if old:
            err.append(f"[{n}] архаизм: {old[0]}")
        if lang == "fr":
            err += [f"[{n}] {x}" for x in fr_typo(b)]
        for src, dst in (("destr|dritt", L["right"]), ("sinistr|manc[ao]\\b", L["left"])):
            x, y = len(re.findall(src, a.split("¶")[0], re.I)), len(re.findall(dst, prose, re.I))
            if x != y:
                err.append(f"[{n}] предупреждение: «{src}» {x}, «{dst}» {y}")
        if a.count("[?]") > len(re.findall(r"\[\?\d+\]", b)):
            err.append(f"[{n}] [?] оригинала без [?N]")
    m = [int(x) for x in re.findall(r"\[\?(\d+)\]", " ".join(tr))]
    if m != list(range(1, len(m) + 1)):
        err.append(f"нумерация помет {m}")
    if sorted(int(x) for x in re.findall(r"^- \[\?(\d+)\]", marks, re.M)) != sorted(m):
        err.append("пометы и пояснения не совпадают")
    return err


def main():
    a = sys.argv[1:]
    lang = a[a.index("--lang") + 1]
    d = a[a.index("--dir") + 1] if "--dir" in a else None
    skip = {lang, d}
    args = [x for x in a if not x.startswith("--") and x not in skip]
    path = os.path.join(os.path.expanduser(args[0]), "entries.json")
    raw = open(path, encoding="utf-8").read()
    data = json.loads(raw)
    order = [e["id"] for e in data["items"]]
    by = {e["id"]: e for e in data["items"]}
    folder = d or os.path.join(ROOT, lang)
    ids = args[1:] or sorted((f[:-3] for f in os.listdir(folder) if re.match(r"r\d+[ab]?\.md$", f)), key=order.index)
    bad = 0
    for i in ids:
        nums, tr, marks, stray = parse(os.path.join(folder, i + ".md"))
        err = check(by[i], nums, tr, marks, stray, lang)
        hard = [x for x in err if "предупреждение" not in x]
        bad += bool(hard)
        print(i, by[i][LANG[lang]["title"]], "OK" if not hard else "ОШИБКИ", *["\n   " + x for x in err])
        by[i]["text_" + lang] = tr
    print("с ошибками:", bad)
    if bad and not d:
        sys.exit(f"с ошибками: {bad}, ничего не записано")
    if "--check" not in a and not d:
        new = json.dumps(data, ensure_ascii=False, indent=1) + raw[len(raw.rstrip("\n")):]
        if new != raw:
            open(path, "w", encoding="utf-8").write(new)
        print("статей", len(ids), "| entries.json", "без изменений" if new == raw else "изменён")


if __name__ == "__main__":
    main()
