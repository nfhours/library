#!/usr/bin/env python3
"""
Ripa 1603, этап 2, шаг 3: названия статей.

    python3 titles.py ~/Projects/ripa-1603 [--md ../../../../_docs/ripa1603-titles.md] [--dry]

Источник решений - titles_1603.tsv. Для статей «та же» ru/en/fr берутся дословно из
books/iconologie/entries.json (этот файл только читается), если в таблице не записаны свои (решение владельца).
Поля как у Картари (book.json: frIsTranslation): fr - итальянский оригинал, name_fr - французский, ru, en.
Поле title (по Tavola) не меняется. title_printed исправляется по заголовку в тексте только у статей
из списка неверных и пустых (отчёт шага 1). Повторный запуск ничего не меняет.
"""
import json
import os
import re
import sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOOKS = os.path.dirname(os.path.dirname(BASE))
# итальянское название = title, кроме явных опечаток и пропусков Tavola
IT = {
    "r10": "Studio dell'Agricoltura", "r35": "Arroganza", "r59": "Carri de i sette Pianeti",
    "r160": "Dolore di Zeusi", "r220": "Acheronte, fiume infernale", "r221": "Cocito, fiume infernale",
    "r222": "Stige, palude infernale", "r223": "Flegetonte, fiume infernale",
    "r268": "Giuoco dall'antico", "r309": "Ignoranza", "r310": "Ignoranza in vn ricco senza lettere",
    "r311": "Ignoranza come depinta dall'Alciati", "r319": "Inditio d'Amore",
    "r347": "Italia con le sue Prouincie, & parti dell'Isole", "r431": "Naiadi, Ninfe de fiumi",
    "r433": "Theti, Ninfa del Mare", "r437": "Serenità del giorno, Ninfa dell'Aria",
    "r439": "Pioggia, Ninfa dell'aria", "r440": "Rugiada, Ninfa dell'aria",
    "r441": "Cometa, Ninfa dell'aria", "r610": "Tempesta, Ninfa dell'aria", "r616": "Terremoto",
}
WRONG = "r7 r22 r32 r57 r59 r111 r116 r126 r149 r279 r430 r433 r435 r471 r491 r523 r573 r594 r627".split()
EMPTY = ("r13 r25 r29 r33 r48 r52 r70 r102 r103 r104 r105 r106 r154 r185 r190 r191 r194 r198 r204 r208 "
         "r220 r221 r222 r223 r244 r252 r256 r260 r263 r266 r271 r310 r311 r333 r342 r360 r361 r373 r410 "
         "r411 r431 r437 r439 r440 r445 r446 r447 r451 r458 r503 r517 r550 r568 r582 r590 r591 r606 r612 "
         "r632 r647 r657").split()
WORD = {"=": "та же", "~": "похожая", "-": "нет"}


def table():
    rows = {}
    for n, line in enumerate(open(os.path.join(BASE, "titles_1603.tsv"), encoding="utf-8"), 1):
        line = line.rstrip("\n")
        if not line or line.startswith("#"):
            continue
        c = line.split("|")
        assert len(c) == 7, (n, line)
        assert c[0] not in rows, ("повтор", c[0])
        rows[c[0]] = c
    return rows


def main():
    args = sys.argv[1:]
    data = os.path.expanduser(args[0])
    md = args[args.index("--md") + 1] if "--md" in args else None
    path = os.path.join(data, "entries.json")
    raw = open(path, encoding="utf-8").read()
    d = json.loads(raw)
    old = {e["id"]: e for e in json.load(open(os.path.join(BOOKS, "iconologie/entries.json"), encoding="utf-8"))["items"]}
    rows = table()
    ids = [e["id"] for e in d["items"]]
    assert set(ids) == set(rows), set(ids) ^ set(rows)
    assert len(set(WRONG)) == 19 and len(set(EMPTY)) == 61
    out, printed = [], 0
    for e in d["items"]:
        i, rel, ref, ru, en, fr, note = rows[e["id"]]
        name77 = ""
        if rel != "-":
            if ref.startswith("g:"):
                o = old[ref[2:]]
                t = o["group"], o["group_en"], o["group_fr"]
            else:
                o = old[ref]
                t = o["ru"], o["en"], o["fr"]
            name77 = f"{t[2]} / {t[0]}"
        else:
            assert not ref, i
        if rel == "=":
            # свои ru/en/fr у «та же» - только решение владельца, и сразу все три
            assert bool(ru) == bool(en) == bool(fr), i
            if not ru:
                ru, en, fr = t
        assert ru and en and fr, i
        e["fr"], e["name_fr"], e["ru"], e["en"] = IT.get(i, e["title"]), fr, ru, en
        if i in WRONG or i in EMPTY:
            head = next(p for p in e["text_it_dipl"] if p.startswith("§")).lstrip("§").strip()
            head = re.sub(r"\s+", " ", head)
            printed += e.get("title_printed") != head
            e["title_printed"] = head
        out.append((i, e["fr"], ru, en, fr, rel, ref, name77, note))
    new = json.dumps(d, ensure_ascii=False, indent=INDENT(raw)) + ("\n" if raw.endswith("\n") else "")
    n = {k: sum(r[5] == k for r in out) for k in WORD}
    print("статей", len(out), {WORD[k]: v for k, v in n.items()}, "| title_printed изменено", printed,
          "| entries.json", "без изменений" if new == raw else "изменён")
    if "--dry" not in args and new != raw:
        open(path, "w", encoding="utf-8").write(new)
    if md:
        write_md(md, out, n)


def INDENT(raw):
    m = re.match(r"\{\n( +)", raw)
    return len(m[1]) if m else None


def write_md(path, out, n):
    L = ["# Рипа 1603: названия статей", "",
         f"Всего {len(out)}: та же аллегория, что в 1677, – **{n['=']}**, похожая – **{n['~']}**, в 1677 нет – **{n['-']}**.", "",
         "- «Та же» – русское, английское и французское названия взяты из книги 1677 дословно "
         "(кроме r188 и r546, где владелец выбрал короткие, и названий, данных точно по итальянскому по решению владельца).",
         "- «Похожая» – название своё, рядом указана ближайшая статья 1677.",
         "- Итальянское название – по оглавлению книги (Tavola). Явные опечатки оглавления исправлены, "
         "между именем и пояснением поставлена запятая; список в конце.",
         "- Свои французские названия – современным французским, как у Картари; взятые у Бодуэна — в современной орфографии (решение владельца, этап 3б); EN — в британской.",
         "- id вида «раздел p2-1» – общий заголовок раздела 1677, в котором стоит эта статья.", ""]
    hd = ["| id | итальянский | ru | en | fr | 1677 |", "|---|---|---|---|---|---|"]
    ref = lambda r: (r[6].replace("g:", "раздел ") + " " + r[7]) if r[6] else ""
    dis = [r for r in out if r[8] and r[5] == "="]
    L += [f"## Спорные решения среди «та же» ({len(dis)})", "", "| id | итальянский | ru | 1677 | в чём вопрос |", "|---|---|---|---|---|"]
    L += [f"| {r[0]} | {r[1]} | {r[2]} | {ref(r)} | {r[8]} |" for r in dis]
    sim = [r for r in out if r[5] == "~"]
    L += ["", f"## Все «похожая» ({len(sim)})", "", "| id | итальянский | ru | en | fr | ближайшая в 1677 | почему не та же |", "|---|---|---|---|---|---|---|"]
    L += [f"| {r[0]} | {r[1]} | {r[2]} | {r[3]} | {r[4]} | {ref(r)} | {r[8] or 'другой оттенок или частный случай'} |" for r in sim]
    own = [r for r in out if r[5] == "-" and r[8]]
    L += ["", f"## Замечания к своим переводам ({len(own)})", "", "| id | итальянский | ru | замечание |", "|---|---|---|---|"]
    L += [f"| {r[0]} | {r[1]} | {r[2]} | {r[8]} |" for r in own]
    L += ["", f"## Полная таблица ({len(out)})", "",
          "| id | итальянский | ru | en | fr | совпадение с 1677 | id и название у 1677 |", "|---|---|---|---|---|---|---|"]
    L += [f"| {r[0]} | {r[1]} | {r[2]} | {r[3]} | {r[4]} | {WORD[r[5]]} | {ref(r)} |" for r in out]
    L += ["", f"## Где итальянское название отличается от Tavola ({len(IT)})", "",
          ", ".join(f"{i} «{t}»" for i, t in IT.items()) + ".", ""]
    open(path, "w", encoding="utf-8").write("\n".join(L))


if __name__ == "__main__":
    main()
