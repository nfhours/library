#!/usr/bin/env python3
"""
Рипа 1603, этап 3: подготовка партии к переводу на английский и французский.

    python3 prep_enfr.py ~/Projects/ripa-1603 b01

Пишет books/ripa1603/_work/enfr/<партия>/ (в git не входит):
  pK/src/<id>.md   - text_it с номерами абзацев; заголовок «# id итальянское – en – fr»
  pK/ru/<id>.md    - копия русского перевода (для сверки терминов)
  pK/gloss.tsv     - строки GLOSSARY.tsv (italian, russian, english, french, ...), встречающиеся в тексте порции
  pK/out_en/, pK/out_fr/ - сюда переводчики пишут <id>.md
  titles.tsv       - id | итальянское | русское | английское | французское (все статьи; для отсылок «Vedi à …»)
"""
import json, os, re, shutil, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from prep_batch import fold  # noqa: E402
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORK = os.path.join(os.path.dirname(ROOT), "_work", "enfr")


def main():
    data = json.load(open(os.path.join(os.path.expanduser(sys.argv[1]), "entries.json"), encoding="utf-8"))["items"]
    by = {e["id"]: e for e in data}
    b = [x for x in json.load(open(os.path.join(ROOT, "batches.json"), encoding="utf-8")) if x["batch"] == sys.argv[2]][0]
    gl = open(os.path.join(ROOT, "GLOSSARY.tsv"), encoding="utf-8").read().split("\n")
    head, rows = gl[0], [r for r in gl[1:] if r.strip()]
    keys = []
    for r in rows:
        forms = [f.strip() for f in r.split("\t")[0].split(",") if len(f.strip()) >= 3]
        keys.append([re.compile(r"(?<![a-z])" + re.escape(fold(f)) + r"(?![a-z])") for f in forms])
    base = os.path.join(WORK, b["batch"])
    os.makedirs(base, exist_ok=True)
    with open(os.path.join(base, "titles.tsv"), "w", encoding="utf-8") as f:
        f.write("id\titaliano\trusso\tenglish\tfrançais\n")
        for e in data:
            f.write(f"{e['id']}\t{e['fr']}\t{e['ru']}\t{e['en']}\t{e['name_fr']}\n")
    for k, ids in enumerate(b["portions"], 1):
        d = os.path.join(base, f"p{k}")
        for sub in ("src", "ru", "out_en", "out_fr"):
            os.makedirs(os.path.join(d, sub), exist_ok=True)
        text = ""
        for i in ids:
            e = by[i]
            body = "\n\n".join(f"[{n}] {p}" for n, p in enumerate(e["text_it"], 1))
            open(os.path.join(d, "src", i + ".md"), "w", encoding="utf-8").write(
                f"# {i} {e['fr']} – {e['en']} – {e['name_fr']}\n\n{body}\n")
            shutil.copy(os.path.join(ROOT, "ru", i + ".md"), os.path.join(d, "ru", i + ".md"))
            text += " " + " ".join(e["text_it"])
        t = fold(text)
        sel = [r for r, ks in zip(rows, keys) if any(k.search(t) for k in ks)]
        open(os.path.join(d, "gloss.tsv"), "w", encoding="utf-8").write(head + "\n" + "\n".join(sel) + "\n")
        open(os.path.join(d, "ids.txt"), "w").write(" ".join(ids) + "\n")
        print(f"p{k}", len(ids), sum(len(x) for i in ids for x in by[i]["text_it"]), "gloss", len(sel), d)


if __name__ == "__main__":
    main()
