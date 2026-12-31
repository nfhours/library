#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Локальный просмотр библиотеки (только для разработки, на сайт не влияет).

  python3 tools/serve_local.py [--port 8975] [--ripa1603 ~/Projects/ripa-1603] [--overlay DIR]

Отдаёт корень репозитория, как `python3 -m http.server`, но в несколько потоков и без кэша.

--ripa1603 PATH  подменяет данные Рипы 1603. В ответе на /library.json путь книги ripa1603
                 (в файле — https://nfhours.github.io/ripa-1603/) заменяется на
                 http://<этот сервер>/_ripa1603/, а /_ripa1603/… отдаётся из PATH (локальная копия
                 репозитория ripa-1603, ветка stage2-texts). Сам library.json на диске не меняется;
                 без флага сервер ничего не подменяет.
--camerarius PATH  то же для Камерария: /_camerarius/… отдаётся из PATH (копия репозитория camerarius).
--symbola1705 PATH  то же для «Символов и емблемата» (копия репозитория symbola1705).
--verrien PATH  то же для Веррьена (копия репозитория verrien).
--cache          заголовок Cache-Control: max-age=600, как у GitHub Pages (для проверок с возвратом на страницу).
--overlay DIR    файлы из DIR отдаются вместо одноимённых файлов репозитория (например, прежние
                 app.js/app.css/index.html для снимков «до» при сравнении эталонов).
"""
import argparse, json, os, posixpath, sys, urllib.parse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8975)
    ap.add_argument("--ripa1603", default="")
    ap.add_argument("--camerarius", default="")
    ap.add_argument("--symbola1705", default="")
    ap.add_argument("--verrien", default="")
    ap.add_argument("--overlay", default="")
    ap.add_argument("--cache", action="store_true")
    a = ap.parse_args()
    ripa = os.path.abspath(os.path.expanduser(a.ripa1603)) if a.ripa1603 else ""
    cam = os.path.abspath(os.path.expanduser(a.camerarius)) if a.camerarius else ""
    sym = os.path.abspath(os.path.expanduser(a.symbola1705)) if a.symbola1705 else ""
    ver = os.path.abspath(os.path.expanduser(a.verrien)) if a.verrien else ""
    local = {"ripa1603": ripa, "camerarius": cam, "symbola1705": sym, "verrien": ver}
    overlay = os.path.abspath(os.path.expanduser(a.overlay)) if a.overlay else ""

    class H(SimpleHTTPRequestHandler):
        def __init__(self, *x, **k):
            super().__init__(*x, directory=ROOT, **k)

        def translate_path(self, path):
            p = posixpath.normpath(urllib.parse.unquote(path.split("?", 1)[0].split("#", 1)[0])).lstrip("/")
            if ripa and (p == "_ripa1603" or p.startswith("_ripa1603/")):
                return os.path.join(ripa, p[len("_ripa1603"):].lstrip("/"))
            if cam and (p == "_camerarius" or p.startswith("_camerarius/")):
                return os.path.join(cam, p[len("_camerarius"):].lstrip("/"))
            if sym and (p == "_symbola1705" or p.startswith("_symbola1705/")):
                return os.path.join(sym, p[len("_symbola1705"):].lstrip("/"))
            if ver and (p == "_verrien" or p.startswith("_verrien/")):
                return os.path.join(ver, p[len("_verrien"):].lstrip("/"))
            if overlay and p and os.path.isfile(os.path.join(overlay, p)):
                return os.path.join(overlay, p)
            return super().translate_path(path)

        def end_headers(self):
            self.send_header("Cache-Control", "max-age=600" if a.cache else "no-store")
            super().end_headers()

        def do_GET(self):
            if (ripa or cam or sym or ver) and self.path.split("?", 1)[0] == "/library.json":
                d = json.load(open(self.translate_path("/library.json"), encoding="utf-8"))
                for b in d.get("books", []):
                    if local.get(b.get("slug")):
                        b["path"] = "http://%s/_%s/" % (self.headers.get("Host") or "localhost:%d" % a.port, b["slug"])
                body = json.dumps(d, ensure_ascii=False).encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
                return
            return super().do_GET()

        def log_message(self, *x):
            pass

    print("http://localhost:%d/index.html" % a.port + ("   ripa1603 ← " + ripa if ripa else "") + ("   overlay ← " + overlay if overlay else ""))
    sys.stdout.flush()
    ThreadingHTTPServer.request_queue_size = 128   # много вкладок проверки сразу
    ThreadingHTTPServer(("127.0.0.1", a.port), H).serve_forever()


if __name__ == "__main__":
    main()
