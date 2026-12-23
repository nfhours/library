#!/usr/bin/env python3
"""
Рипа 1603, шаг 4в: внесение правок сверки и сборка журнала партии.

    python3 apply_review.py <папка партии _work/tr/bNN> [--dry]

Для каждой порции pK читает pK/review.md (журнал Opus) и pK/decide.txt (решения основной сессии, необязательно):
    <id> <№> отклонено: <причина>
    <id> <№> иначе: <текст, который встанет вместо «было»>
    <id> <№> иначе было: <другой точный отрывок> => <замена>
Остальные замечания с «было»/«предлагается» вносятся в pK/out/<id>.md точной заменой (отрывок должен
встречаться ровно один раз). Не найденные отрывки помечаются «НЕ ВНЕСЕНО» - их нужно решить в decide.txt.
Правки всегда накладываются на pK/orig/<id>.md (копия перевода до сверки), повторный запуск безопасен.
pK/extra.txt - свои правки основной сессии: «<id> было => стало || почему» (после правок сверки).
<папка партии>/italian.md - раздел журнала об ошибках итальянского текста (сверка по снимкам).
Этап 3 (EN/FR): --lang en|fr - журнал pK/review_<lang>.md, решения pK/decide_<lang>.txt, свои правки
pK/extra_<lang>.txt, переводы pK/out_<lang>/, копии pK/orig_<lang>/; журнал партии - review/<bNN>-<lang>.md.
Журнал партии пишется в _translation/review/<bNN>.md (статьи по порядку, колонка «решение»).
"""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def cells(line):
    return [c.strip() for c in line.strip().strip("|").split("|")]
def parse_review(path):
    arts, cur = [], None
    for ln in open(path, encoding="utf-8").read().split("\n"):
        m = re.match(r"^## (r\d+[ab]?)\b(.*)$", ln)
        if m:
            cur = {"id": m[1], "head": ln[3:].strip(), "intro": [], "rows": []}; arts.append(cur); continue
        if cur is None: continue
        if ln.startswith("|"):
            c = cells(ln)
            if c and re.fullmatch(r"\d+", c[0]) and len(c) >= 7:
                cur["rows"].append(c[:7])
        elif ln.strip() and not ln.startswith("|"):
            cur["intro"].append(ln.strip())
    return arts
def renumber(text):
    """Пометы [?N] по порядку появления в тексте; строки снятых помет убираются из «Сомнительных мест»."""
    head, sep, rest = text.partition("\n## Сомнительные места")
    if not sep: return text
    doubt, sep2, tail = rest.partition("\n## Новые термины")
    order = []
    for n in re.findall(r"\[\?(\d+)\]", head):
        if n not in order: order.append(n)
    mp = {o: str(i + 1) for i, o in enumerate(order)}
    head = re.sub(r"\[\?(\d+)\]", lambda m: "[?" + mp[m[1]] + "]", head)
    items, cur = {}, None
    for ln in doubt.split("\n"):
        m = re.match(r"^- \[\?(\d+)\]", ln)
        if m: cur = m[1]; items[cur] = [ln]; continue
        if cur and ln.strip(): items[cur].append(ln)
    lines = []
    for o in order:
        if o in items:
            it = items[o]; it[0] = re.sub(r"^- \[\?\d+\]", "- [?" + mp[o] + "]", it[0]); lines += it
        else:
            lines.append("- [?" + mp[o] + "] НЕТ ПОЯСНЕНИЯ")
    body = "\n".join(lines) if lines else "нет"
    return head + "\n## Сомнительные места\n\n" + body + "\n" + sep2 + tail

def main():
    bdir = os.path.abspath(sys.argv[1]); dry = "--dry" in sys.argv
    batch = os.path.basename(bdir)
    lg = sys.argv[sys.argv.index("--lang") + 1] if "--lang" in sys.argv else ""
    sf = "_" + lg if lg else ""          # суффикс файлов порции
    out_lines = [f"# Партия {batch}{(' ' + lg.upper()) if lg else ''}: сверка перевода (Opus) и решения", ""]
    extras = []
    stat = {"принято": 0, "иначе": 0, "отклонено": 0, "итальянский": 0, "НЕ ВНЕСЕНО": 0}
    for p in sorted(d for d in os.listdir(bdir) if re.fullmatch(r"p\d+", d)):
        pd = os.path.join(bdir, p)
        if not os.path.exists(os.path.join(pd, "review" + sf + ".md")):
            print("нет журнала:", p); continue
        dec, texts = {}, {}
        if os.path.exists(os.path.join(pd, "decide" + sf + ".txt")):
            for ln in open(os.path.join(pd, "decide" + sf + ".txt"), encoding="utf-8"):
                m = re.match(r"^(r\d+[ab]?) (\d+) (отклонено|иначе|иначе было): ?(.*)$", ln.rstrip("\n"))
                if m: dec[(m[1], m[2])] = (m[3], m[4])
        for a in parse_review(os.path.join(pd, "review" + sf + ".md")):
            f = os.path.join(pd, "out" + sf, a["id"] + ".md")
            orig = os.path.join(pd, "orig" + sf, a["id"] + ".md")
            if not os.path.exists(orig):
                os.makedirs(os.path.dirname(orig), exist_ok=True)
                open(orig, "w", encoding="utf-8").write(open(f, encoding="utf-8").read())
            text = open(orig, encoding="utf-8").read()
            out_lines += [f"## {a['head']}", ""] + a["intro"] + [""]
            if not a["rows"]:
                continue
            out_lines += ["| № | абзац | тип | итальянский | было | предлагается | почему | решение |", "|---|---|---|---|---|---|---|---|"]
            for r in a["rows"]:
                n, par, typ, it, old, new, why = r
                d = dec.get((a["id"], n))
                if d and d[0] == "отклонено":
                    res = "отклонено: " + d[1]; stat["отклонено"] += 1
                elif old in ("–", "-", "") and new.startswith("- [?") and not d:
                    text = text.replace("## Сомнительные места\n\n", "## Сомнительные места\n\n" + new + "\n", 1)
                    res = "принято (пояснение пометы)"; stat["принято"] += 1
                elif typ == "итальянский" and old in ("–", "-", "") and not d:
                    res = "итальянский: см. раздел «Итальянский текст»"; stat["итальянский"] += 1
                else:
                    o, nw, tag = old, new, "принято"
                    if d and d[0] == "иначе": nw, tag = d[1], "иначе"
                    if d and d[0] == "иначе было": o, nw = d[1].split(" => ", 1); tag = "иначе"
                    if text.count(o) == 1:
                        text = text.replace(o, nw); res = "принято" if tag == "принято" else "принято иначе → " + nw
                        stat[tag] += 1
                    else:
                        res = f"НЕ ВНЕСЕНО (найдено {text.count(o)} раз)"; stat["НЕ ВНЕСЕНО"] += 1
                out_lines.append("| " + " | ".join([n, par, typ, it, old, new, why, res]) + " |")
            out_lines.append("")
            texts[a["id"]] = (f, text)
        extra = os.path.join(pd, "extra" + sf + ".txt")
        if os.path.exists(extra):
            for ln in open(extra, encoding="utf-8"):
                m = re.match(r"^(r\d+[ab]?) (.+?) =>(?: (.*?))?(?: ?\|\| (.*))?$", ln.rstrip("\n"))
                if not m: continue
                f, text = texts.get(m[1]) or (os.path.join(pd, "out" + sf, m[1] + ".md"), None)
                if text is None:
                    o = os.path.join(pd, "orig" + sf, m[1] + ".md")
                    text = open(o if os.path.exists(o) else f, encoding="utf-8").read()
                o_, n_ = m[2].replace("\\n", "\n"), (m[3] or "").replace("\\n", "\n")
                if text.count(o_) == 1:
                    text = text.replace(o_, n_); texts[m[1]] = (f, text)
                    extras.append(f"| {m[1]} | {m[2]} | {m[3]} | {m[4] or ''} |")
                else:
                    extras.append(f"| {m[1]} | {m[2]} | {m[3]} | НЕ ВНЕСЕНО (найдено {text.count(o_)} раз) |"); stat["НЕ ВНЕСЕНО"] += 1
        if not dry:
            for f, text in texts.values():
                t2 = renumber(text)
                if "НЕТ ПОЯСНЕНИЯ" in t2: print("помета без пояснения:", f)
                open(f, "w", encoding="utf-8").write(t2)
    if extras:
        out_lines += ["## Правки при внесении", "", "| статья | было | стало | почему |", "|---|---|---|---|"] + extras + [""]
    itf = os.path.join(bdir, "italian.md")
    if lg: itf = os.path.join(bdir, "italian" + sf + ".md")
    if os.path.exists(itf):
        out_lines += ["## Итальянский текст", "", open(itf, encoding="utf-8").read().strip(), ""]
    if not dry:
        open(os.path.join(ROOT, "review", batch + ("-" + lg if lg else "") + ".md"), "w", encoding="utf-8").write("\n".join(out_lines) + "\n")
    print(batch, stat)
if __name__ == "__main__":
    main()
