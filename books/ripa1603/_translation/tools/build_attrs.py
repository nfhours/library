#!/usr/bin/env python3
"""Рипа 1603: описания фигур (attrs) и мотивы -> entries.json (ATTRS_RULES.md).

    python3 build_attrs.py ~/Projects/ripa-1603 [--check] <id ...>

Читает _translation/attrs/<id>.json, проверяет и пишет в entries.json статьи поля attrs (what, meaning, what_en,
meaning_en, what_frtrans, meaning_frtrans — как у Рипы 1677) и motifs (id из books/_motifs/motifs_vocab.json).
У статьи с "none" (отсылка, общий заголовок) поля attrs и motifs не пишутся и снимаются, если были.
Другие поля и другие статьи не меняются. --check — только проверка.
"""
import json, os, re, sys

T = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.path.dirname(os.path.dirname(os.path.dirname(T)))
VOCAB = os.path.join(LIB, "books", "_motifs", "motifs_vocab.json")
KEYS = ["what", "meaning", "what_en", "meaning_en", "what_frtrans", "meaning_frtrans"]
CYR = re.compile(r"[А-Яа-яЁё]")


def check(src, vocab):
    err = []
    if src.get("none"):
        if src.get("attrs") or src.get("motifs"): err.append("none, но есть attrs/motifs")
        return err
    if not src.get("attrs"): err.append("нет attrs")
    for k, a in enumerate(src.get("attrs") or [], 1):
        for key in KEYS:
            v = (a.get(key) or "").strip()
            if not v: err.append(f"[{k}] пусто {key}"); continue
            if key.startswith("what") and re.search(r"[^\W\d_]{3}\.$", v): err.append(f"[{k}] точка в конце {key}")
            if key != "what" and key != "meaning" and CYR.search(v): err.append(f"[{k}] кириллица в {key}")
            if re.search(r"\[\?\d+\]|°", v): err.append(f"[{k}] помета в {key}")
    for m in src.get("motifs") or []:
        if m not in vocab: err.append(f"мотива нет в словаре: {m}")
    if len(set(src.get("motifs") or [])) != len(src.get("motifs") or []): err.append("повтор мотива")
    return err


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    repo, ids, dry = os.path.expanduser(args[0]), args[1:], "--check" in sys.argv
    vocab = {m["id"] for m in json.load(open(VOCAB, encoding="utf-8"))["motifs"]}
    path = os.path.join(repo, "entries.json")
    data = json.load(open(path, encoding="utf-8"))
    by = {e["id"]: e for e in data["items"]}
    bad = 0
    for i in ids:
        src = json.load(open(os.path.join(T, "attrs", i + ".json"), encoding="utf-8"))
        err = check(src, vocab)
        if i not in by: err.append("нет статьи в entries.json")
        print(i, "OK" if not err else "; ".join(err))
        if err: bad += 1; continue
        e = by[i]
        if src.get("none"):
            e.pop("attrs", None); e.pop("motifs", None)
        else:
            e["attrs"] = [{k: a[k].strip() for k in KEYS} for a in src["attrs"]]
            e["motifs"] = list(src.get("motifs") or [])
    if bad: sys.exit(f"ошибок в статьях: {bad}, entries.json не записан")
    if not dry:
        txt = json.dumps(data, ensure_ascii=False, indent=1)   # как пишет build_ripa1603.py: без перевода строки в конце
        open(path, "w", encoding="utf-8").write(txt)
        print("статей", len(ids), "| entries.json записан")


if __name__ == "__main__":
    main()
