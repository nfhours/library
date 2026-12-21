#!/usr/bin/env python3
"""
Ripa 1603, этап 2, шаг 2: привязка гравюр к статьям. Чистый код, повторный запуск даёт тот же результат.

    python3 bind_engravings.py ~/Projects/ripa-1603

Заменяет привязку из bind.py (она шла только по заголовкам и видела 110 статей). Таблица BIND составлена
просмотром всех вырезок: изображение каждой гравюры сверено с описанием фигуры в тексте статьи.
Пишет в entries.json поля img (имена файлов из img/, как в books/iconologie), bind_method и bind_conf,
а рядом, в _text/engravings_bind.json, - журнал по гравюрам. Остальные поля entries.json не меняет.
"""
import json
import os
import re
import sys
import unicodedata

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# скан гравюры, статья:абзац text_it с описанием изображённой фигуры;
# «статья=другая:абзац» - описание стоит в тексте другой статьи
BIND = """
0026 r1:1  0028 r2:1  0031 r5:9  0034 r11:1  0036 r12:1  0039 r16:6  0041 r18:1  0044 r21:1  0047 r28:1
0050 r31:1  0051 r34:2  0056 r42:14  0060 r47:1  0066 r49:1  0069 r51:1  0074 r58:1  0089 r89:7
0090 r89:13  0094 r94:1  0096 r97:1  0099 r101:1  0100 r103:1  0102 r104:1  0103 r105:1  0104 r106:1
0109 r117:2  0113 r125:1  0117 r131:5  0121 r136:1  0122 r137:1  0127 r145:1  0130 r150:1  0132 r154:1
0134 r157:1  0135 r159:1  0137 r161:1  0138 r162:4  0140 r164:1  0152 r175:1  0153 r176:1  0155 r178:2
0156 r179:1  0161 r184:19  0165 r191:1  0172 r200:8  0174 r203:6  0176 r204:2  0178 r209:1  0185 r227:13
0186 r228:1  0188 r229:3  0193 r242:1  0195 r245:3  0197 r249:1  0199 r252:1  0201 r253:4  0203 r255:1
0206 r264:1  0211 r274:2  0219 r290:1  0221 r293:1  0236 r299:14  0238 r301:1  0242 r308:1  0246 r318:1
0250 r323:1  0252 r325:1  0256 r332:1  0259 r338:5  0261 r339:1  0262 r340:1  0265 r345:1  0268 r347:2
0270 r348:1  0273 r349:1  0276 r350:1  0280 r351:1  0283 r352:1  0285 r353:1  0287 r354:1  0288 r355:1
0290 r356:1  0292 r357:1  0295 r358:1  0298 r359:1  0301 r360:1  0306 r362:1  0308 r363:1  0312 r370:1
0314 r371:1  0317 r374:1  0327 r390:6  0329 r391:1  0332 r395:1  0335 r398:1  0350 r406:3  0352 r407:2
0354 r408:2  0356 r409:1  0357 r410:1  0358 r410:1  0359 r411:1  0379 r442:1  0381 r444:5  0385 r450:1
0386 r452:1  0389 r456:1  0390 r457:1  0393 r460:15  0402 r466:12  0404 r469:1  0406 r472:1
0409 r475=r474:8  0412 r479:2  0414 r482:1  0415 r484:1  0417 r485:1  0420 r489:14  0422 r494:1
0427 r497:1  0431 r503:1  0433 r509:1  0434 r511:1  0437 r516:7  0443 r524:1  0446 r528:6  0448 r529:1
0451 r536:1  0456 r544:1  0459 r546:1  0471 r568:1  0477 r579:1  0478 r581:1  0481 r583:13  0482 r584:1
0484 r585:1  0487 r587:1  0489 r589:1  0490 r592:4  0502 r609:13  0506 r615:1  0511 r623:1  0521 r638:1
0523 r639:1  0526 r643:9  0530 r646:10  0532 r646:25  0536 r653=r552:1  0540 r656:1  0543 r662:1
"""
# где заголовка или колонтитула мало: скан -> (уверенность, основание, кандидаты)
SPECIAL = {
    174: ("по описанию", "колонтитул FEDE NELL'AMICITIA, но на гравюре ключ и собака, как у Fedeltà",
          ["r203:6", "r203:1", "r201:1"]),
    176: ("по описанию", "колонтитул FELICITA подходит трём статьям; трон, кадуцей и рог изобилия - только у r204",
          ["r204:2", "r205:1", "r206:1"]),
    261: ("по описанию", "две статьи Intelligenza; сфера и змея описаны у r339, у r341 жезл и дощечка",
          ["r339:1", "r341:1"]),
    221: ("по описанию", "две статьи Hippocresia подряд; чётки, книжечка и монета нищему описаны у r293",
          ["r293:1", "r292:1"]),
    451: ("по описанию", "две статьи Religione; покрывало, крест с книгой, пламя и слон описаны у r536",
          ["r536:1", "r534:1", "r535:1"]),
    431: ("по описанию", "колонтитул POVERTA' подходит трём статьям; рука, прикованная к камню, и крылья - у r503",
          ["r503:1", "r502:1", "r502:5"]),
    409: ("сомнение", "колонтитул PENITENZA; описание (терновник и рыба) при нарезке попало в конец r474 Pena",
          ["r475:1", "r474:8", "r475:6"]),
    536: ("сомнение", "напечатана под заголовком VITIO, где только отсылка; карлик с гидрой описан в r552",
          ["r653:1", "r552:1"]),
}
# гравюры в книге, для которых нет вырезки
NOT_CUT = {304: "r361", 462: "r549"}


def norm(s):
    s = unicodedata.normalize("NFD", (s or "").lower())
    return "".join(c for c in s if c.isalpha() and c.isascii()).replace("v", "u").replace("j", "i").replace("h", "")


def evidence(scan, e):
    """Что напечатано при гравюре: заголовок или подпись над ней, колонтитул."""
    with open(os.path.join(BASE, "pages", "%04d.md" % scan), encoding="utf-8") as f:
        lines = f.read().split("\n")
    names = [norm(x)[:7] for x in (e["title"], e.get("title_printed"), e["text_it"][0]) if x]
    hit = lambda s: any(n in norm(s) for n in names)
    g = next((i for i, l in enumerate(lines) if "[ГРАВЮРА" in l), None)
    out = []
    if g is not None:
        heads = [l for l in lines[:g + 1] if l.startswith("[ЗАГОЛОВОК")]
        if any(hit(h) for h in heads[-2:]):
            out.append("заголовок над гравюрой")
        if hit(re.sub(r".*\[ГРАВЮРА:", "", lines[g])):
            out.append("надпись у гравюры")
    else:
        if any(l.startswith("[ЗАГОЛОВОК") and hit(l) for l in lines[:4]):
            out.append("заголовок над гравюрой")
    if any(l.startswith("Колонтитул:") and hit(l) for l in lines):
        out.append("колонтитул")
    return out


def table():
    b = BIND.split()
    for s, ref in zip(b[::2], b[1::2]):
        art, _, other = ref.partition("=")
        src = other or art
        yield int(s), art.split(":")[0], src


def main():
    repo = os.path.expanduser(sys.argv[1])
    path = os.path.join(repo, "entries.json")
    with open(path, encoding="utf-8") as f:
        raw = f.read()
    data = json.loads(raw)
    D = {e["id"]: e for e in data["items"]}
    with open(os.path.join(repo, "engravings.json"), encoding="utf-8") as f:
        files = {g["scan"]: g["file"] for g in json.load(f)}
    rows = list(table())
    assert sorted(files) == [r[0] for r in rows], "вырезки и таблица не совпадают"
    for e in data["items"]:
        for k in ("img", "bind_method", "bind_conf"):
            e.pop(k, None)
    log, by = [], {}
    for scan, art, src in rows:
        assert os.path.exists(os.path.join(repo, "img", files[scan] + ".webp"))
        a, n = src.split(":")
        text = D[a]["text_it"][int(n)]
        if scan in SPECIAL:
            conf, how, cand = SPECIAL[scan]
        else:
            ev = evidence(scan, D[art])
            assert ev, (scan, art, "нет ни заголовка, ни колонтитула")
            conf, how, cand = "однозначно", " + ".join(ev + ["описание фигуры"]), [src]
        log.append(dict(scan=scan, file=files[scan], id=art, title=D[art]["title"], conf=conf, method=how,
                        text_ref=src, text=text[:160], candidates=cand))
        by.setdefault(art, []).append(log[-1])
    rank = ["однозначно", "по описанию", "сомнение"]
    for art, L in by.items():
        e = D[art]
        e["img"] = [x["file"] + ".webp" for x in L]
        e["bind_method"] = "; ".join(dict.fromkeys(x["method"] for x in L))
        e["bind_conf"] = max((x["conf"] for x in L), key=rank.index)
    tail = raw[len(raw.rstrip("\n")):]
    with open(path, "w", encoding="utf-8") as f:
        f.write(json.dumps(data, ensure_ascii=False, indent=1) + tail)
    with open(os.path.join(BASE, "engravings_bind.json"), "w", encoding="utf-8") as f:
        json.dump(dict(items=log, not_cut=[dict(scan=s, id=i, title=D[i]["title"]) for s, i in NOT_CUT.items()]),
                  f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("гравюр:", len(log), "статей:", len(by), {c: sum(x["conf"] == c for x in log) for c in rank})


if __name__ == "__main__":
    main()
