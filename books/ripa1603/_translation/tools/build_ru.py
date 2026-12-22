#!/usr/bin/env python3
"""
Рипа 1603: проверка и сборка русского перевода (_translation/ru/<id>.md -> entries.json, поле text_ru).

    python3 build_ru.py ~/Projects/ripa-1603 [--check] [id ...]

Без id - все файлы ru/r*.md. --check - только проверка, ничего не пишет. Статьи без файла не трогаются.
Проверяется по RULES.md: абзацы 1 к 1 с text_it, заголовок = ru из entries.json, на каждую цитату ¶ один блок
только с переводом (правило 12), число строк стиха, сплошная нумерация помет [?N] и пояснения к ним, запрещённая разметка.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARCHAIC = re.compile(r"\b(ибо|дабы|коль скоро|кои|коих|коего|сей|оный)\b", re.I)
AUTHOR = re.compile(r"^\([^()]+\)$")


def parse(path):
    text = open(path, encoding="utf-8").read()
    body, _, tail = text.partition("\n## Сомнительные места")
    marks = tail.partition("\n## Новые термины")[0]
    pars = re.findall(r"^\[(\d+)\] (.+?)\s*$", body, re.M)
    stray = [l for l in body.split("\n")[1:] if l.strip() and not re.match(r"\[\d+\] ", l)]
    return [int(n) for n, _ in pars], [p for _, p in pars], marks, stray


def check(e, nums, ru, marks, stray):
    err, it = [], e["text_it"]
    if stray:
        err.append(f"строка вне абзаца: {stray[0][:60]}")
    if nums != list(range(1, len(it) + 1)):
        return err + [f"абзацев {len(nums)}, в text_it {len(it)} (номера {nums})"]
    if not ru[0].startswith("§" + e["ru"]):
        err.append(f"заголовок «{ru[0]}», нужно «§{e['ru']}»")
    for n, (a, b) in enumerate(zip(it, ru), 1):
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
        old = ARCHAIC.search(b)
        if old:
            err.append(f"[{n}] архаизм: {old[0]}")
        for side in (("destr", "прав"), ("sinistr", "лев")):
            x, y = len(re.findall(side[0], a.split("¶")[0], re.I)), len(re.findall(side[1], prose, re.I))
            if x != y:
                err.append(f"[{n}] предупреждение: «{side[0]}» {x}, «{side[1]}» {y}")
        if a.count("[?]") > len(re.findall(r"\[\?\d+\]", b)):
            err.append(f"[{n}] [?] оригинала без [?N]")
    m = [int(x) for x in re.findall(r"\[\?(\d+)\]", " ".join(ru))]
    if m != list(range(1, len(m) + 1)):
        err.append(f"нумерация помет {m}")
    if sorted(int(x) for x in re.findall(r"^- \[\?(\d+)\]", marks, re.M)) != sorted(m):
        err.append("пометы и пояснения не совпадают")
    return err


def main():
    args = [a for a in sys.argv[1:] if a != "--check"]
    path = os.path.join(os.path.expanduser(args[0]), "entries.json")
    raw = open(path, encoding="utf-8").read()
    data = json.loads(raw)
    by = {e["id"]: e for e in data["items"]}
    ids = args[1:] or sorted((f[:-3] for f in os.listdir(os.path.join(ROOT, "ru")) if re.match(r"r\d+[ab]?\.md$", f)),
                             key=lambda s: [e["id"] for e in data["items"]].index(s))
    bad = 0
    for i in ids:
        nums, ru, marks, stray = parse(os.path.join(ROOT, "ru", i + ".md"))
        err = check(by[i], nums, ru, marks, stray)
        hard = [x for x in err if "предупреждение" not in x]
        bad += bool(hard)
        print(i, by[i]["ru"], "OK" if not hard else "ОШИБКИ", *["\n   " + x for x in err])
        by[i]["text_ru"] = ru
    if bad:
        sys.exit(f"с ошибками: {bad}, ничего не записано")
    if "--check" not in sys.argv:
        new = json.dumps(data, ensure_ascii=False, indent=1) + raw[len(raw.rstrip("\n")):]
        if new != raw:
            open(path, "w", encoding="utf-8").write(new)
        print("статей", len(ids), "| entries.json", "без изменений" if new == raw else "изменён")


if __name__ == "__main__":
    main()
