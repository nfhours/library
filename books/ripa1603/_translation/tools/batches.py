#!/usr/bin/env python3
"""
Рипа 1603, шаг 4в: разбиение непереведённых статей на партии и порции.

    python3 batches.py ~/Projects/ripa-1603            # пишет batches.json (если его нет) и печатает таблицу
Партия: по порядку entries.json, ~40 статей или 40-60 тыс. знаков text_it; статьи не дробятся.
Порция (одному субагенту): 15-20 тыс. знаков, хвост меньше 6 тыс. приклеивается к предыдущей. Статьи с text_ru на момент первого запуска (пилот) пропускаются.
Разбиение фиксируется в batches.json и дальше не пересчитывается.
"""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "batches.json")
def size(e): return sum(len(p) for p in e["text_it"])
def main():
    data = json.load(open(os.path.join(os.path.expanduser(sys.argv[1]), "entries.json"), encoding="utf-8"))["items"]
    if not os.path.exists(OUT):
        todo = [e for e in data if not e.get("text_ru")]
        batches, cur, n = [], [], 0
        for e in todo:
            s = size(e)
            if cur and (n + s > 60000 or (n >= 40000 and n + s > 50000) or len(cur) >= 40 and n >= 30000):
                batches.append(cur); cur, n = [], 0
            cur.append(e); n += s
        if cur: batches.append(cur)
        by0 = {e['id']: e for e in data}
        out = []
        for i, b in enumerate(batches, 1):
            portions, p, m = [], [], 0
            for e in b:
                s = size(e)
                if p and m + s > 20000 and m >= 12000:
                    portions.append(p); p, m = [], 0
                p.append(e["id"]); m += s
            if p: portions.append(p)
            if len(portions) > 1 and sum(size(by0[i]) for i in portions[-1]) < 6000:
                last = portions.pop(); portions[-1] += last
            out.append({"batch": f"b{i:02d}", "ids": [e["id"] for e in b], "chars": sum(size(e) for e in b), "portions": portions})
        json.dump(out, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    by = {e["id"]: e for e in data}
    for b in json.load(open(OUT, encoding="utf-8")):
        print(b["batch"], b["ids"][0], "–", b["ids"][-1], len(b["ids"]), b["chars"], [sum(size(by[i]) for i in p) for p in b["portions"]])
if __name__ == "__main__":
    main()
