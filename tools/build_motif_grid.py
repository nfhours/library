#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Лёгкий указатель сетки «Мотивов»: books/_motifs/setka.json. Данные книг и привязки мотивов только читаются.

  python3 tools/build_motif_grid.py [--ripa1603 ~/Projects/ripa-1603] [--camerarius …] [--symbola1705 …] [--verrien …] [--check]

На каждую гравюру с привязкой: [id, RU, EN, FR, место, миниатюра], в порядке книги. Названия, место и порядок — те же, что в самой книге.
  kind: page — место «с. 96»; plate — гравюра Картари (страница как в plates.json); part — [номер вкладки, номер]; num — «№ 109»; sec — [раздел, страница]: «Эмблемы, с. 116».
  dir, ext — где миниатюра; пустая миниатюра — её имя совпадает с id, 0 — картинки нет. Запускать после правки названий, страниц, картинок или привязок и при добавлении книги в index.json."""
import argparse, json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); H = os.path.expanduser("~/Projects/")
ap = argparse.ArgumentParser(); ap.add_argument("--check", action="store_true")
for b, d in (("ripa1603", "ripa-1603"), ("camerarius", "camerarius"), ("symbola1705", "symbola1705"), ("verrien", "verrien")): ap.add_argument("--"+b, default=H+d)
A = ap.parse_args(); OUT = f"{R}/books/_motifs/setka.json"
J = lambda f: json.load(open(f, encoding="utf-8"))
MISPRINT = {135: "110", 138: "113", 283: "262"}   # R3_MISPRINT в app.js
noext = lambda f: f.rsplit(".", 1)[0]

def book(slug, used):
    D = {"ripa1603": A.ripa1603, "camerarius": A.camerarius, "symbola1705": A.symbola1705, "verrien": A.verrien}.get(slug, f"{R}/books/{slug}")+"/"
    meta = J(D+"book.json"); rows = []
    if (meta.get("chapters") or {}).get("plates"):
        for p in J(D+meta["chapters"]["plates"])["plates"]:
            if p["id"] in used: rows.append([p["id"], p["title"], p.get("title_en") or p["title"], p.get("title_fr") or p["title"], str(p["page"]), p["file"]])
        return {"kind": "plate", "dir": "engravings/thumb/", "ext": "_t.webp", "items": rows}
    items = J(D+"entries.json")["items"]; kl = slug in ("camerarius", "symbola1705")
    if slug == "verrien":   # разделы — словами книги (verrien.js)
        v = meta.get("thumbV") or {}; tabs = re.findall(r'(ru|en|fr):\{nav:.*?tabs:(\[.*?\])', open(f"{R}/verrien.js", encoding="utf-8").read())
        for x in items:
            if x["id"] not in used: continue
            i, g = x["id"], x["kind"] == "g"; n = ((meta.get("imgV") if g else v) or {}).get(i)   # у гербов отдельной миниатюры нет
            rows.append([i, x["ru"], x["en"], x["fr"], ["eag".index(x["kind"]), x["page"]], ("../img/" if g else "")+i+".webp"+(f"?v={n}" if n else "") if g or n else ""])
        return {"kind": "sec", "dir": "thumb/", "ext": ".webp", "parts": {l: json.loads(t)[1:] for l, t in tabs}, "items": rows}
    eng = {e["file"]: MISPRINT.get(e["scan"]) or e["printed"] for e in J(D+"engravings.json")} if slug == "ripa1603" else {}
    for x in items:
        if x["id"] not in used: continue
        if kl:
            w = x["who"]; v = meta.get("thumbV"); v = v.get(x["id"]) if isinstance(v, dict) else v
            pg = [list(meta["groups"]).index(x["part"])+1, x["n"]] if slug == "camerarius" else int(x["id"])
            rows.append([x["id"], w["ru"], w.get("en") or w["ru"], w.get("fr") or w["ru"], pg, x["id"]+".webp?v="+str(v) if v else ""])
        else:
            im = noext(x["img"][0]) if x.get("img") else ""
            rows.append([x["id"], x["ru"], x.get("en") or x["ru"], x.get("name_fr") or x["ru"], str(eng.get(im) or x["page"]), im+"_t.webp" if im else 0])
    o = {"kind": {"camerarius": "part", "symbola1705": "num"}.get(slug, "page"), "dir": "thumb/", "ext": ".webp", "items": rows}
    if slug == "camerarius": o["parts"] = {l: meta["ui"][l]["tabs"] for l in ("ru", "en", "fr")}
    return o

out = {"note": "Собирает tools/build_motif_grid.py", "books": {}}; n = 0
for b in J(f"{R}/books/_motifs/index.json")["books"]:
    used = {a for l in J(f"{R}/books/_motifs/"+b["file"])["bindings"].values() for a in l}
    o = out["books"][b["slug"]] = book(b["slug"], used); got = {r[0] for r in o["items"]}; n += len(got)
    if got != used: sys.exit(f"{b['slug']}: нет в книге: {sorted(used-got)[:9]}")
s = json.dumps(out, ensure_ascii=False, separators=(",", ":")).replace('"items":[[', '"items":[\n[').replace('],["', '],\n["')+"\n"
if A.check:
    same = os.path.exists(OUT) and open(OUT, encoding="utf-8").read() == s; print("указатель актуален" if same else "УСТАРЕЛ: python3 tools/build_motif_grid.py", n); sys.exit(0 if same else 1)
open(OUT, "w", encoding="utf-8").write(s); print("гравюр:", n, "КБ:", len(s.encode())//1024)
