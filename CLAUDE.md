# library

## Метки отката

### backup-before-krupnyj-vid

Состояние перед v342 (крупный вид гравюры: один на все книги, чистая бумага); app.js v341. Метка есть локально и в `origin`: `nfhours/library` = `b5297db0`. Данные книг не менялись. Откат новым коммитом; версию поднять (в примере 344; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-krupnyj-vid -- app.js app.css index.html sohranit.js tools/playwright-check
git rm --quiet tools/playwright-check/check_krupno.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=344/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "344"/' app.js
git add app.js index.html && git commit -m "Откат к backup-before-krupnyj-vid" && git push origin main
```

### backup-before-sohranit-vezde

Состояние перед v340 (выход из всех книг на главную и вход в них без пустой бумаги) и v341 (сохранение гравюр во всех книгах); app.js v339. Метка есть локально и в `origin`: `nfhours/library` = `4770cb79`. Данные книг не менялись. Откат новым коммитом; версию поднять (в примере 343; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main. Обе части:
git fetch origin --tags
git checkout backup-before-sohranit-vezde -- app.js app.css index.html sohranit.js sohranit.css verrien.js tools/playwright-check/check_chuzhoe.js
git rm --quiet --ignore-unmatch tools/playwright-check/check_vyhod.js tools/playwright-check/check_sohranit.js tools/playwright-check/check_krupno.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=343/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "343"/' app.js
git add app.js index.html && git commit -m "Откат к backup-before-sohranit-vezde" && git push origin main
```

Только сохранение гравюр (v341), выход на главную v340 оставить:

```sh
git fetch origin --tags
git checkout 99b15c70 -- app.js app.css index.html sohranit.js sohranit.css verrien.js tools/playwright-check/check_chuzhoe.js
git rm --quiet --ignore-unmatch tools/playwright-check/check_sohranit.js tools/playwright-check/check_krupno.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=343/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "343"/' app.js
git add app.js index.html && git commit -m "Откат сохранения гравюр" && git push origin main
```

Только выход на главную (v340), сохранение гравюр оставить: `git revert --no-commit 99b15c70`, при конфликте в `CLAUDE.md`, `HANDOFF.md`, `index.html` и строке `APP_VER` оставить текущие, дальше поднять версию, коммит и push теми же строками.

### backup-before-perehody

Состояние перед v339: вход в Веррьена и выход на главную без пустой бумаги, нижняя панель Safari не темнеет, экран монограмм готов заранее; app.js v338. Метка есть локально и в `origin`: `nfhours/library` = `8b47fa83`. Данные книг не менялись. Откат новым коммитом; версию поднять (в примере 341; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-perehody -- app.js app.css index.html listy.js verrien.js verrien.css
git rm --quiet tools/playwright-check/check_perehody.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=341/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "341"/' app.js
git add app.js index.html && git commit -m "Откат к backup-before-perehody" && git push origin main
```

### backup-before-knopki

Состояние перед v338: окна Веррьена (`#vr-big`, `.vr-sym`) не остаются внизу других страниц; app.js v337. Метка есть локально и в `origin`: `nfhours/library` = `77b1d6e1`. Данные книг не менялись. Откат новым коммитом; версию поднять (в примере 340; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-knopki -- app.js index.html listy.css verrien.js verrien.css
git rm --quiet tools/playwright-check/check_chuzhoe.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=340/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "340"/' app.js
git add app.js index.html && git commit -m "Откат к backup-before-knopki" && git push origin main
```

### backup-before-motivy-3

Состояние перед переключателем «Книги / Мотивы» без пустой бумаги, плавным текстом при входе в статью (v336) и подключением Веррьена к «Мотивам» (v337); app.js v335. Метка есть локально и в `origin`: `nfhours/library` = `eb12263e`, `nfhours/verrien` = `73ecc2a` (данные Веррьена не менялись). Откат новым коммитом; версию поднять (в примере 340; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-motivy-3 -- app.js app.css index.html listy.js verrien.js books/_motifs tools/build_motif_grid.py
git rm --quiet books/_motifs/motifs_verrien.json tools/playwright-check/check_motifs_perekl.js tools/playwright-check/check_verrien_motivy.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=340/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "340"/' app.js
git add app.js index.html && git commit -m "Откат к backup-before-motivy-3" && git push origin main
```

Только отключить Веррьена от «Мотивов», переходы v336 оставить: те же команды, но вместо метки `a7891bf4`, без `check_motifs_perekl.js` в `git rm`.

### backup-before-verrien-kniga

Состояние перед вкладкой «Книга» и сохранением монограммы картинкой у Веррьена (app.js v334). Метка есть локально и в `origin`: `nfhours/library` = `48421922`, `nfhours/verrien` = `22322f2`. Достаточно откатить код: лишние поля `ui` и папку `kniga/` прежний код не читает. Данные откатывать только после кода. Каждый откат новым коммитом; для кода версию поднять (в примере 340; если занята — следующую).

```sh
# КОД (в клоне nfhours/library на ветке main)
git fetch origin --tags
git checkout backup-before-verrien-kniga -- app.js index.html listy.js verrien.js verrien.css tools/build_verrien.py tools/playwright-check/check_libhome.js tools/playwright-check/check_verrien.js tools/playwright-check/check_verrien_kadry.js
git rm --quiet sohranit.js sohranit.css tools/verrien_kniga.json tools/playwright-check/check_verrien_kniga.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=340/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "340"/' app.js
git add app.js index.html && git commit -m "Откат к backup-before-verrien-kniga" && git push origin main

# ДАННЫЕ, если нужны прежние (в клоне nfhours/verrien на ветке main)
git fetch origin --tags
git checkout backup-before-verrien-kniga -- book.json README.md && git rm -r --quiet kniga
git commit -m "Откат к backup-before-verrien-kniga" && git push origin main
```

### backup-before-motivy-2

Состояние перед завершением «Мотивов»: страховка смены вида (v332), лёгкий указатель сетки, новый вид, мягкое движение, удаление пробы Рипы (app.js v331, `= c85a30a8`). Метка есть локально и в `origin`. Данные книг не менялись. Откат новым коммитом; версию поднять (в примере 340; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-motivy-2 -- app.js app.css index.html listy.js listy.css verrien.js verrien.css library.json books _docs tools
sed -i '' 's/app.js?v=[0-9]*/app.js?v=340/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "340"/' app.js
git add app.js index.html && git commit -m "Откат к backup-before-motivy-2" && git push origin main
```

### backup-before-kartochki

Состояние перед описанием Веррьена на карточке и титульными листами Камерария (часть 1) и Петровской на главной (app.js v330). Метка есть локально и в `origin`: `nfhours/library` = `b534ca00`, `nfhours/verrien` = `d30867f`, `nfhours/camerarius` = `fb52fa4`, `nfhours/symbola1705` = `3c3ee03`. Откат новым коммитом; версию поднять (в примере 332; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main: прежние картинки карточек
git fetch origin --tags
git checkout backup-before-kartochki -- books/_lib books/verrien/book.json tools/build_lib_thumbs.py tools/build_symbola1705.py tools/playwright-check/check_libhome.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=332/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "332"/' app.js
git add app.js index.html && git commit -m "Откат к backup-before-kartochki" && git push origin main
# убрать описание Веррьена (в клоне nfhours/verrien на ветке main)
git fetch origin --tags
git checkout backup-before-kartochki -- book.json && git commit -m "Откат к backup-before-kartochki" && git push origin main
```

### backup-before-verrien-open

Состояние перед открытием Веррьена для всех (app.js v329): предлоги не на краю строки, переносы длинных слов по слогам, имя автора на карточке. Метка есть локально и в `origin`: `nfhours/library` = `bea1b8f6`, `nfhours/verrien` = `d81b698` (там менялось только имя автора). Откат новым коммитом; для кода версию поднять (в примере 331; если занята — следующую).

**Только спрятать книгу снова** (самое короткое; в клоне nfhours/library на ветке main, версию не менять):

```sh
git pull --ff-only origin main && python3 -c 'import re; p="library.json"; s=open(p,encoding="utf-8").read(); n,k=re.subn(r"(\"slug\": \"verrien\".*?\"status\": \")ready",r"\1wip",s,count=1,flags=re.S); assert k==1; open(p,"w",encoding="utf-8").write(n)' && git commit -am "Веррьен: книга снова скрыта" && git push origin main
```

**Весь шаг целиком** (код, status, README, проверки, имя автора):

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-verrien-open -- app.js index.html listy.js verrien.js library.json README.md books/verrien/book.json tools/playwright-check/check_libhome.js tools/playwright-check/check_verrien.js tools/playwright-check/check_verrien_nazvaniya.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=331/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "331"/' app.js
git add app.js index.html && git commit -m "Откат к backup-before-verrien-open" && git push origin main
# прежнее имя автора на карточке, если нужно (в клоне nfhours/verrien на ветке main)
git fetch origin --tags
git checkout backup-before-verrien-open -- book.json && git commit -m "Откат к backup-before-verrien-open" && git push origin main
```

### backup-before-verrien-risunki

Состояние перед 433 рисунками Веррьена, вырезанными заново (326 монограмм, 86 кругов, 21 герб), и последними правками текста (app.js v328). Метка есть локально и в `origin`: `nfhours/library` = `91c5cd79`, `nfhours/verrien` = `047a7c0`. Книга остаётся закрытой (`wip`). Код оставить: только он читает номера листов монограмм, без них у людей останутся новые рисунки из кеша. Каждый откат новым коммитом.

```sh
# РИСУНКИ И ТЕКСТЫ (в клоне nfhours/verrien на ветке main). Номера картинок и листов поднять, а не убрать
git fetch origin --tags
python3 -c 'import json; json.dump({k:json.load(open("book.json"))[k] for k in ("imgV","thumbV","monoV")},open("/tmp/vr-nomera.json","w"))'
git checkout backup-before-verrien-risunki -- entries.json img thumb mono
python3 -c 'import json; n=json.load(open("/tmp/vr-nomera.json")); b=json.load(open("book.json")); b.update({k:{i:v+1 for i,v in d.items()} for k,d in n.items()}); json.dump(b,open("book.json","w"),ensure_ascii=False,indent=1)'
git add book.json && git commit -m "Откат к backup-before-verrien-risunki" && git push origin main
# и источники сборки, иначе следующая сборка вернёт новое
cd ~/Projects/knigi-novye/verrien/komplekt/podacha && cp entries-do-risunkov.json entries.json && for d in img thumb mono; do cp ~/Projects/verrien/$d/*.webp $d/; done
python3 -c 'import json; b=json.load(open("/Users/andreystepin/Projects/verrien/book.json")); json.dump({"img":b["imgV"],"thumb":b["thumbV"],"mono":b["monoV"]},open("/Users/andreystepin/Projects/library-ripa1603/tools/verrien_nomera.json","w"),separators=(",",":"))'

# Только рисунки, тексты оставить: в первой части вместо «entries.json img thumb mono» назвать «img thumb mono» и у гербов в entries.json вернуть прежний ratio из метки
```

### backup-before-verrien-nahodki

Состояние перед внесением находок последней проверки Веррьена (app.js v327): 4 новые аллегории, обмен картинок 53-6 и 53-7, правки текстов, правописание книги, 93 перемещения по группам. Метка есть локально и в `origin`: `nfhours/library` = `955a27fb`, `nfhours/verrien` = `e9831f5`. Код и данные откатываются независимо, новым коммитом; для кода версию поднять (в примере 329; если занята — следующую). Книга остаётся закрытой (`wip`).

```sh
# ДАННЫЕ И КАРТИНКИ (в клоне nfhours/verrien на ветке main). Номер картинок 53-6 и 53-7 поднять, а не убрать, иначе у людей останутся новые из кеша
git fetch origin --tags
git checkout backup-before-verrien-nahodki -- book.json entries.json README.md img thumb
git rm --quiet img/v2-2-15.webp img/v2-135-7.webp img/v2-146-12.webp img/v2-155-7.webp thumb/v2-2-15.webp thumb/v2-135-7.webp thumb/v2-146-12.webp thumb/v2-155-7.webp
python3 -c 'import json; b=json.load(open("book.json")); b["imgV"]=b["thumbV"]={"v1-53-6":3,"v1-53-7":3}; json.dump(b,open("book.json","w"),ensure_ascii=False,indent=1)'
git add book.json && git commit -m "Откат к backup-before-verrien-nahodki" && git push origin main
# и источники сборки, иначе следующая сборка вернёт правки
cd ~/Projects/knigi-novye/verrien/komplekt/podacha && cp entries-do-nahodok.json entries.json && cp perestanovka-do-nahodok.json perestanovka.json && for q in img thumb; do for k in 6 7; do git -C ~/Projects/verrien show backup-before-verrien-nahodki:$q/v1-53-$k.webp > $q/v1-53-$k.webp; done; done

# КОД И АНГЛИЙСКИЙ (в клоне nfhours/library на ветке main). Только после отката данных: прежний код не знает номеров картинок, но работает
git fetch origin --tags
git checkout backup-before-verrien-nahodki -- app.js index.html verrien.js tools/build_verrien.py tools/verrien_en.json tools/playwright-check/check_verrien.js
git rm --quiet tools/verrien_nahodki.py _docs/verrien-opechatki.md
sed -i '' 's/app.js?v=[0-9]*/app.js?v=329/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "329"/' app.js
git add app.js index.html verrien.js tools && git commit -m "Откат к backup-before-verrien-nahodki" && git push origin main
```

### backup-before-verrien-pravki

Состояние перед правками Веррьена после переноса (app.js v326): 240 французских, 234 английских и 67 русских названий, переходы к монограммам и от них без пустой бумаги, обводка крестика. Метка есть локально и в `origin`: `nfhours/library` = `98a974a7`, `nfhours/verrien` = `07c195d`. Код и названия откатываются независимо, новым коммитом; для кода версию поднять (в примере 328; если занята — следующую). Книга остаётся закрытой (`wip`).

```sh
# КОД (в клоне nfhours/library на ветке main)
git fetch origin --tags
git checkout backup-before-verrien-pravki -- app.js index.html listy.js verrien.js verrien.css tools/playwright-check/check_verrien.js tools/playwright-check/check_verrien_kadry.js
git rm --quiet tools/playwright-check/check_verrien_nazvaniya.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=328/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "328"/' app.js
git add app.js index.html listy.js verrien.js verrien.css tools && git commit -m "Откат кода к backup-before-verrien-pravki" && git push origin main

# НАЗВАНИЯ (в клоне nfhours/verrien на ветке main)
git fetch origin --tags
git checkout backup-before-verrien-pravki -- entries.json
git commit -m "Откат названий к backup-before-verrien-pravki" && git push origin main
# и источники сборки: английские (в клоне nfhours/library) и комплект, иначе следующая сборка вернёт правку
git checkout backup-before-verrien-pravki -- tools/verrien_en.json && git commit -m "Откат английских названий Веррьена" && git push origin main
cp ~/Projects/knigi-novye/verrien/komplekt/podacha/entries-do-popravok.json ~/Projects/knigi-novye/verrien/komplekt/podacha/entries.json
```

### backup-before-verrien-listy

Состояние перед новым Веррьеном на `listy.js` (app.js v325, `= 490276ec`). Метка есть локально и в `origin`. Старая папка `books/verrien` не менялась: после отката книга снова читает её. Репозиторий `nfhours/verrien` можно оставить. Откат новым коммитом; версию поднять (в примере 327; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-verrien-listy -- app.js app.css listy.js index.html library.json README.md _docs/shablon-knigi.md tools/serve_local.py tools/playwright-check/check_libhome.js
git rm --quiet verrien.js verrien.css tools/build_verrien.py tools/verrien_en.json tools/verrien_letters.svg tools/playwright-check/check_verrien.js tools/playwright-check/check_verrien_kadry.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=327/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "327"/' app.js
git add app.js app.css listy.js index.html library.json README.md _docs tools && git commit -m "Откат к backup-before-verrien-listy" && git push origin main
```

### backup-before-ripa-proba

Состояние перед закрытой пробой «Рипа 1677 на новом движке» (`#/ripa-proba`, app.js v324, `= 4623ca8b`). Метка есть локально и в `origin`. `books/iconologie` не менялась. Откат новым коммитом; версию поднять (в примере 326; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-ripa-proba -- app.js app.css index.html library.json
git rm -r --quiet books/ripa-proba
sed -i '' 's/app.js?v=[0-9]*/app.js?v=326/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "326"/' app.js
git add app.js app.css index.html library.json && git commit -m "Откат к backup-before-ripa-proba" && git push origin main
```

### backup-before-motivy

Состояние перед «Мотивами» с Камерарием и «Символами и эмблемами» (app.js v323, `= 17ab5dbf`). Метка есть локально и в `origin`. Данные и вид книг не менялись. Откат новым коммитом; версию поднять (в примере 325; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-motivy -- app.js app.css listy.js index.html books/_motifs/index.json books/_motifs/motifs_vocab.json _docs/shablon-knigi.md tools/playwright-check
git rm --quiet books/_motifs/motifs_camerarius.json books/_motifs/motifs_symbola1705.json
sed -i '' 's/app.js?v=[0-9]*/app.js?v=325/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "325"/' app.js
git add app.js app.css listy.js index.html books/_motifs _docs tools && git commit -m "Откат к backup-before-motivy" && git push origin main
```

### backup-before-linii

Состояние перед нижней линией у первой карточки каждого списка на главной и новым названием Петровской на экране загрузки (app.js v322). Метка есть локально и в `origin`: `nfhours/library` = `f6ebce15`, `nfhours/symbola1705` = `b5d1ff7` (там менялся только README, откатывать незачем). Откат новым коммитом; версию поднять (в примере 324; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-linii -- app.js app.css index.html tools/build_symbola1705.py
sed -i '' 's/app.js?v=[0-9]*/app.js?v=324/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "324"/' app.js
git add app.js app.css index.html tools && git commit -m "Откат к backup-before-linii" && git push origin main
```

### backup-before-symbola-open

Состояние перед открытием Петровской («Символы и эмблемы», 1705), переименованием и карточками без года в названии (app.js v321). Метка есть локально и в `origin`: `nfhours/library` = `540c2548`, `nfhours/symbola1705` = `706d751`. Откат новым коммитом; для кода версию поднять (в примере 323; если занята — следующую). Порядок: сначала код, потом данные.

**Только спрятать книгу снова** (в клоне nfhours/library на ветке main, версию не менять): в `library.json` у `symbola1705` вернуть `"status": "wip"` и строку `"hidden": true`.

```sh
# КОД И СПИСОК КНИГ (в клоне nfhours/library на ветке main)
git fetch origin --tags
git checkout backup-before-symbola-open -- app.js index.html library.json tools/build_symbola1705.py tools/playwright-check/check_symbola1705.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=323/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "323"/' app.js
git add app.js index.html library.json tools && git commit -m "Откат к backup-before-symbola-open" && git push origin main

# ДАННЫЕ Петровской (в клоне nfhours/symbola1705 на ветке main)
git fetch origin --tags
git checkout backup-before-symbola-open -- book.json entries.json
git commit -m "Откат к backup-before-symbola-open" && git push origin main
```

### backup-before-listy-2

Состояние перед доработкой Петровской и Камерария по записям с iPhone (app.js v320): плашки разделов, отступы, ряд групп, строки EN и FR, стена листов. Метка есть локально и в `origin`: `nfhours/library` = `3f1b782e`, `nfhours/symbola1705` = `e96bff7`. Достаточно откатить код: прежний код работает с новыми данными. Данные откатывать только после кода. Каждый откат новым коммитом; для кода версию поднять (в примере 322; если занята — следующую).

```sh
# КОД, обе книги (в клоне nfhours/library на ветке main)
git fetch origin --tags
git checkout backup-before-listy-2 -- app.js app.css index.html listy.js listy.css _docs/shablon-knigi.md tools/build_symbola1705.py tools/playwright-check/check_symbola1705.js
git rm --quiet tools/playwright-check/check_symbola1705_listy.js tools/playwright-check/check_listy_ryad.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=322/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "322"/' app.js
git add app.js app.css index.html listy.js listy.css _docs tools && git commit -m "Откат к backup-before-listy-2" && git push origin main

# ДАННЫЕ Петровской: прежние тексты, если нужны (в клоне nfhours/symbola1705 на ветке main)
git fetch origin --tags
git checkout backup-before-listy-2 -- book.json entries.json README.md
git commit -m "Откат к backup-before-listy-2" && git push origin main
```

### backup-before-symbola1705

Состояние перед книгой «Символы и емблемата», 1705 (app.js v319). Метка есть локально и в `origin`: `nfhours/library` = `7a453eae`. Данные книги — отдельный репозиторий `nfhours/symbola1705`, другие книги не менялись. Книга закрыта: status "wip" и `hidden` (карточки на главной нет, прямая ссылка работает). Откат новым коммитом; для кода версию поднять (в примере 321; если занята — следующую).

```sh
# ВЕРНУТЬ ПРЕЖНИЙ КОД ЦЕЛИКОМ, вместе с записью в списке (в клоне nfhours/library на ветке main)
git fetch origin --tags
git checkout backup-before-symbola1705 -- app.js app.css index.html listy.js listy.css library.json README.md _docs/shablon-knigi.md tools/serve_local.py
git rm --quiet books/_lib/symbola1705.webp tools/build_symbola1705.py tools/playwright-check/check_symbola1705.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=321/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "321"/' app.js
git add -u && git commit -m "Откат к backup-before-symbola1705" && git push origin main
```

Репозиторий данных при откате можно оставить: без записи в `library.json` сайт его не читает.

### backup-before-camerarius-potemnenie

Состояние перед правкой потемнения гравюры в начале и конце перехода у Камерария (app.js v318). Метка есть локально и в `origin`: `nfhours/library` = `f2334a78`. Менялся только код (`listy.js`, строка в `app.js`), данные не трогались. Откат новым коммитом; версию поднять (в примере 320; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-camerarius-potemnenie -- app.js app.css index.html listy.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=320/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "320"/' app.js
git add app.js app.css index.html listy.js && git commit -m "Откат к backup-before-camerarius-potemnenie" && git push origin main
```

### backup-before-camerarius-perehod

Состояние перед новым переходом «список, статья, список», рядом групп в статье, листанием статей, нижним меню и строкой «Добавлено мной» у Камерария (app.js v317). Метка есть локально и в `origin`: `nfhours/library` = `aa4f56a3`, `nfhours/camerarius` = `16fd80f`; в папке книги только локально (`dbca3af`). Книга остаётся открытой. Код и строка таблицы откатываются независимо, новым коммитом; для кода версию поднять (в примере 319; если занята — следующую). Порядок при откате всего: сначала данные, потом код (старый код без поля `note` показал бы пустой абзац).

```sh
# СТРОКА ТАБЛИЦЫ: вернуть абзац под таблицей (в клоне nfhours/camerarius на ветке main)
git fetch origin --tags
git checkout backup-before-camerarius-perehod -- book.json
git commit -m "Откат к backup-before-camerarius-perehod" && git push origin main
# и источник сборки (в ~/Projects/knigi-novye/camerarius)
git checkout backup-before-camerarius-perehod -- podacha/kniga.json && git commit -m "Откат к backup-before-camerarius-perehod"

# КОД (в клоне nfhours/library на ветке main)
git fetch origin --tags
git checkout backup-before-camerarius-perehod -- app.js app.css index.html listy.js listy.css _docs/shablon-knigi.md tools/playwright-check
git rm --quiet _docs/listy/statya.webp
sed -i '' 's/app.js?v=[0-9]*/app.js?v=319/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "319"/' app.js
git add app.js app.css index.html listy.js listy.css _docs tools && git commit -m "Откат кода к backup-before-camerarius-perehod" && git push origin main
```

### backup-before-camerarius-open

Состояние перед открытием Камерария для всех (status "ready", app.js v316). Метка есть локально и в `origin`: `nfhours/library` = `038acac0`, `nfhours/camerarius` = `16fd80f`; в папке книги только локально (`dbca3af`). Тексты и данные не менялись. Откат новым коммитом.

**Только спрятать книгу снова** (самое короткое; в клоне nfhours/library на ветке main, версию не менять):

```sh
git pull --ff-only origin main && python3 -c 'import re; p="library.json"; s=open(p,encoding="utf-8").read(); n,k=re.subn(r"(\"slug\": \"camerarius\".*?\"status\": \")ready",r"\1wip",s,count=1,flags=re.S); assert k==1; open(p,"w",encoding="utf-8").write(n)' && git commit -am "Камерарий: книга снова скрыта" && git push origin main
```

**Весь шаг целиком** (status, отступ в «Где пригодились рисунки», README, проверки); версию поднять (в примере 318; если занята — следующую):

```sh
git fetch origin --tags
git checkout backup-before-camerarius-open -- app.js app.css index.html library.json README.md tools/playwright-check/check_libhome.js tools/playwright-check/check_motifs.js tools/playwright-check/check_camerarius.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=318/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "318"/' app.js
git add app.js app.css index.html library.json README.md tools && git commit -m "Откат к backup-before-camerarius-open" && git push origin main
```

### backup-before-camerarius-kniga

Состояние перед новым видом страницы «Книга» у Камерария (рамка с вырезанными углами, таблица «Кто делал книгу»), неподвижной бумагой, починкой моргания ряда групп и рядом под первой вкладкой на широком экране (app.js v315). Метка есть локально и в `origin`: `nfhours/library` = `39a19184`, `nfhours/camerarius` = `16fd80f`; в папке книги `~/Projects/knigi-novye/camerarius` только локально (`dbca3af`). Данные и тексты в этом шаге не менялись: откатывать нужно только код, новым коммитом; версию поднять (в примере 317; если занята — следующую). Книга остаётся скрытой.

```sh
# КОД (в клоне nfhours/library на ветке main)
git fetch origin --tags
git checkout backup-before-camerarius-kniga -- app.js app.css index.html listy.js listy.css _docs/shablon-knigi.md tools/playwright-check/check_camerarius_dvizh.js
git rm --quiet tools/playwright-check/check_camerarius_kniga.js _docs/listy/ramka5.webp
sed -i '' 's/app.js?v=[0-9]*/app.js?v=317/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "317"/' app.js
git add app.js app.css index.html listy.js listy.css && git commit -m "Откат кода к backup-before-camerarius-kniga" && git push origin main
```

### backup-before-camerarius-list

Состояние перед листанием страниц, рамками групп, концами частей и модулем `listy.js` у Камерария (app.js v314). Метка есть локально и в `origin`: `nfhours/library` = `f26d21a3`, `nfhours/camerarius` = `9baf47c`; в папке книги `~/Projects/knigi-novye/camerarius` только локально (`d78ae66`). Код и тексты откатываются независимо, каждый новым коммитом; для кода версию поднять (в примере 317; если занята — следующую). Прежний код с новыми данными работает; новый код без новых данных останется без подписей разделов и картин в конце частей. Книга остаётся скрытой.

```sh
# КОД (в клоне nfhours/library на ветке main)
git fetch origin --tags
git checkout backup-before-camerarius-list -- app.js app.css index.html tools/build_camerarius.py tools/playwright-check/check_camerarius.js tools/playwright-check/check_camerarius_dvizh.js tools/playwright-check/check_camerarius_perehod.js tools/playwright-check/check_camerarius_vid.js
git rm -r --quiet listy.js listy.css _docs/shablon-knigi.md _docs/listy
sed -i '' 's/app.js?v=[0-9]*/app.js?v=317/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "317"/' app.js
git add app.js app.css index.html tools && git commit -m "Откат кода к backup-before-camerarius-list" && git push origin main

# ТЕКСТЫ: фраза 1-059 и французские кавычки (в клоне nfhours/camerarius на ветке main); book.json не трогать, пока стоит новый код
git fetch origin --tags
git checkout backup-before-camerarius-list -- entries.json text
git commit -m "Откат текстов к backup-before-camerarius-list" && git push origin main
# и источник (в ~/Projects/knigi-novye/camerarius), иначе следующая сборка вернёт правку
git checkout backup-before-camerarius-list -- podacha/prosto.txt podacha/en12.txt podacha/fr12.txt && git commit -m "Откат текстов к backup-before-camerarius-list"
```

### backup-before-camerarius-anim

Состояние перед рядом групп в шапке, новым движением и лёгкими гравюрами Камерария (app.js v313). Метка есть локально и в `origin`: `nfhours/library` = `87d50c9d`, `nfhours/camerarius` = `b205436`. Достаточно откатить код: он работает и с новыми гравюрами. Каждый откат новым коммитом; для кода версию поднять (в примере 317; если занята — следующую). Книга остаётся скрытой.

```sh
# КОД (в клоне nfhours/library на ветке main)
git fetch origin --tags
git checkout backup-before-camerarius-anim -- app.js app.css index.html tools/build_camerarius.py tools/playwright-check/check_camerarius.js tools/playwright-check/check_camerarius_perehod.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=317/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "317"/' app.js
git add app.js app.css index.html tools && git commit -m "Откат кода к backup-before-camerarius-anim" && git push origin main

# ГРАВЮРЫ СПИСКОВ, прежние по 70 КБ (в клоне nfhours/camerarius на ветке main). thumbV поднять, а не убрать, иначе у людей останутся лёгкие из кеша
git fetch origin --tags
git checkout backup-before-camerarius-anim -- thumb
sed -i '' -E 's/"thumbV": [0-9]+/"thumbV": 3/' book.json
git add thumb book.json && git commit -m "Откат гравюр списков к backup-before-camerarius-anim" && git push origin main
```

### backup-before-camerarius-perevod

Состояние перед 221 правкой перевода Камерария и починкой уползания при смене «Списком / Плиткой» (app.js v312). Метка есть локально и в `origin`: `nfhours/library` = `72f6b4b7`, `nfhours/camerarius` = `b87f645`; в папке книги `~/Projects/knigi-novye/camerarius` только локально (`75d6a15`). Код и перевод откатываются независимо, каждый новым коммитом; для кода версию поднять (в примере 317; если занята — следующую), для текстов не нужно: сайт каждый раз сверяет их с сервером. Книга остаётся скрытой.

```sh
# КОД: смена вида (в клоне nfhours/library на ветке main)
git fetch origin --tags
git checkout backup-before-camerarius-perevod -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=317/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "317"/' app.js
git add app.js app.css index.html && git commit -m "Откат кода к backup-before-camerarius-perevod" && git push origin main

# ПЕРЕВОД на сайте (в клоне nfhours/camerarius на ветке main)
git fetch origin --tags
git checkout backup-before-camerarius-perevod -- entries.json text
git commit -m "Откат перевода к backup-before-camerarius-perevod" && git push origin main
# и источник (в ~/Projects/knigi-novye/camerarius), иначе следующая сборка вернёт правки
git checkout backup-before-camerarius-perevod -- entries.json sporno.md glossary.md tools/sporno.py && git commit -m "Откат перевода к backup-before-camerarius-perevod"
```

### backup-before-camerarius-4

Состояние перед исправлением двух миганий, фразой на странице «Книга» и чисткой 22 гравюр Камерария (app.js v310). Метка есть локально и в `origin`: `nfhours/library` = `fe410834`, `nfhours/camerarius` = `4765046`; в папке книги `~/Projects/knigi-novye/camerarius` только локально (`c2a5d09`). Код, гравюры и фраза откатываются независимо, каждый новым коммитом; для кода версию поднять (в примере 317; если занята — следующую). Книга остаётся скрытой.

```sh
# КОД: прыжок к группе и смена вида (в клоне nfhours/library на ветке main); сборку гравюр не трогает
git fetch origin --tags
git checkout backup-before-camerarius-4 -- app.js app.css index.html tools/playwright-check/check_camerarius.js tools/playwright-check/check_camerarius_perehod.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=317/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "317"/' app.js
git add app.js app.css index.html tools && git commit -m "Откат кода к backup-before-camerarius-4" && git push origin main

# ГРАВЮРЫ: все 22 прежние (в клоне nfhours/camerarius на ветке main). Номер в imgV поднять, а не убрать, иначе у людей останется очищенная из кеша
git fetch origin --tags
git checkout backup-before-camerarius-4 -- img thumb
sed -i '' -E '/"imgV"/,/}/s/("[34]-[0-9]{3}": )[0-9]+/\13/' book.json
git add img thumb book.json && git commit -m "Откат гравюр к backup-before-camerarius-4" && git push origin main
# одна гравюра: вместо «img thumb» назвать img/3-060.webp thumb/3-060.webp и поднять её номер в imgV
# в сборке (tools/build_camerarius.py) убрать эти номера из OBOROT, иначе следующая сборка снова их почистит

# ФРАЗА на странице «Книга» (там же)
python3 -c 'import json,subprocess as p; o=json.loads(p.check_output(["git","show","backup-before-camerarius-4:book.json"])); s=open("book.json",encoding="utf-8").read(); n=json.loads(s); f=lambda x: json.dumps(x,ensure_ascii=False)
for l in ("ru","en","fr"): s=s.replace(f(n["ui"][l]["note"]),f(o["ui"][l]["note"]))
open("book.json","w",encoding="utf-8").write(s)'
git add book.json && git commit -m "Фраза страницы «Книга»: как в backup-before-camerarius-4" && git push origin main
# и источник сборки (в ~/Projects/knigi-novye/camerarius)
git checkout backup-before-camerarius-4 -- podacha/kniga.json && git commit -m "Откат фразы к backup-before-camerarius-4"
```

### backup-before-camerarius-3

Состояние перед группами, видами «Списком / Плиткой», полным текстом и «К книге» у Камерария (app.js v309). Метка есть локально и в `origin`: `nfhours/library` = `e4b3a4ff`, `nfhours/camerarius` = `050851c`; в папке книги `~/Projects/knigi-novye/camerarius` только локально. Достаточно откатить код: лишние поля в данных старый код не читает. Данные без отката кода не откатывать: пропадут надписи переключателя и группы. Каждый откат новым коммитом; для кода версию поднять (в примере 317; если занята — следующую). Книга остаётся скрытой.

```sh
# КОД (в клоне nfhours/library на ветке main)
git fetch origin --tags
git checkout backup-before-camerarius-3 -- app.js app.css index.html tools/build_camerarius.py tools/playwright-check/check_camerarius.js tools/playwright-check/check_camerarius_perehod.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=317/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "317"/' app.js
git add app.js app.css index.html tools && git commit -m "Откат кода к backup-before-camerarius-3" && git push origin main

# ДАННЫЕ, только после отката кода (в клоне nfhours/camerarius на ветке main)
git fetch origin --tags
git checkout backup-before-camerarius-3 -- book.json
git commit -m "Откат к backup-before-camerarius-3" && git push origin main
# и источник сборки (в ~/Projects/knigi-novye/camerarius)
git checkout backup-before-camerarius-3 -- podacha/kniga.json && git commit -m "Откат к backup-before-camerarius-3"
```

### backup-before-camerarius-2

Состояние перед красной строкой, сменой страниц без пустого экрана и снятием города у Камерария (app.js v308). Метка есть локально и в `origin`: `nfhours/library` = `434b2126`, `nfhours/camerarius` = `ce5ac6a`; в папке книги `~/Projects/knigi-novye/camerarius` только локально. Код и город откатываются независимо, новым коммитом; для кода версию поднять (в примере 317; если занята — следующую). Книга остаётся скрытой.

```sh
# КОД: отступы и переходы (в клоне nfhours/library на ветке main)
git fetch origin --tags
git checkout backup-before-camerarius-2 -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=317/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "317"/' app.js
git add app.js app.css index.html && git commit -m "Откат кода к backup-before-camerarius-2" && git push origin main

# ГОРОД «Nürnberg» в списке книг (там же)
git fetch origin --tags
git checkout backup-before-camerarius-2 -- library.json
git commit -m "Камерарий: город возвращён" && git push origin main
# и в данных (в клоне nfhours/camerarius на ветке main)
git fetch origin --tags
git checkout backup-before-camerarius-2 -- book.json README.md
git commit -m "Откат к backup-before-camerarius-2" && git push origin main
# и в источнике сборки (в ~/Projects/knigi-novye/camerarius), иначе следующая сборка снова уберёт город
git checkout backup-before-camerarius-2 -- podacha/kniga.json README.md && git commit -m "Откат к backup-before-camerarius-2"
```

### backup-before-camerarius

Состояние `nfhours/library` `main` перед книгой Камерария «Символы и эмблемы» (1605), скрытой, status "wip" (app.js v307, `= 4ce1e491`). Метка есть локально и в `origin`. Данные книги — отдельный репозиторий `nfhours/camerarius` (Pages), другие книги не менялись. Код книги отдельный (`isCam`, классы `ic-cam-*`). Два отката независимы, каждый новым коммитом; для кода версию поднять (в примере 317; если занята — следующую).

```sh
# УБРАТЬ КНИГУ ИЗ СПИСКА (в клоне nfhours/library на ветке main); версию кода не менять
git pull --ff-only origin main
python3 -c 'import re; s=open("library.json",encoding="utf-8").read(); n,k=re.subn(r",\n    \{\n      \"slug\": \"camerarius\".*?\n    \}(?=,?\n)", "", s, count=1, flags=re.S); assert k==1; __import__("json").loads(n); open("library.json","w",encoding="utf-8").write(n)'
git add library.json && git commit -m "Камерарий: книга убрана из списка" && git push origin main

# ВЕРНУТЬ ПРЕЖНИЙ КОД ЦЕЛИКОМ, вместе с записью в списке (там же)
git fetch origin --tags
git checkout backup-before-camerarius -- app.js app.css index.html library.json books/_lib/img_sizes.json tools/playwright-check/check_libhome.js tools/playwright-check/check_motifs.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=317/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "317"/' app.js
git add app.js app.css index.html library.json books/_lib/img_sizes.json tools && git commit -m "Откат к backup-before-camerarius" && git push origin main
```

Репозиторий данных при откате можно оставить: без записи в `library.json` сайт его не читает.

### backup-before-grosson-open

Состояние `nfhours/library` `main` перед кнопкой листания вещей Гроссона, возвратом трёх последних тире и открытием книги для всех (app.js v306, `= 632c0eca`). Метка есть локально и в `origin`. Три отката независимы, каждый новым коммитом. Скрытие книги и текст версию кода не меняют; для листания версию поднять (в примере 308; если занята — следующую).

```sh
# СКРЫТЬ КНИГУ СНОВА: status "wip" (в клоне nfhours/library на ветке main)
git pull --ff-only origin main
python3 -c 'import re; s=open("library.json",encoding="utf-8").read(); n,k=re.subn(r"(\"slug\": \"grosson\".*?\"status\": \")ready", r"\1wip", s, count=1, flags=re.S); assert k==1; open("library.json","w",encoding="utf-8").write(n)'
git add library.json && git commit -m "Гроссон: книга снова скрыта" && git push origin main

# ПРЕЖНЕЕ ЛИСТАНИЕ: ряд «Предыдущая» и «Следующая» (там же)
git fetch origin --tags
git checkout backup-before-grosson-open -- app.js app.css index.html tools/playwright-check/check_grosson.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=308/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "308"/' app.js
git add app.js app.css index.html tools && git commit -m "Откат листания Гроссона к backup-before-grosson-open" && git push origin main

# ТЕКСТ: три тире (там же)
git fetch origin --tags
git restore --source=backup-before-grosson-open --staged --worktree -- books/grosson/entries.json books/grosson/book.json
git commit -m "Откат текстов Гроссона к backup-before-grosson-open" && git push origin main
```

### backup-before-grosson-tekst2

Состояние `nfhours/library` `main` перед вторым возвратом тире в русском тексте Гроссона (36 мест) и правкой «Находки дровосека» (app.js v306, `= 95ba9723`). Метка есть локально и в `origin`. Код не менялся, версию не поднимать. Откат новым коммитом:

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git restore --source=backup-before-grosson-tekst2 --staged --worktree -- books/grosson/entries.json books/grosson/book.json books/grosson/finds.json
git commit -m "Откат текстов Гроссона к backup-before-grosson-tekst2" && git push origin main
```

### backup-before-grosson-tekst

Состояние `nfhours/library` `main` перед правкой русских текстов Гроссона: возвращены тире вместо вставленного «это», семь правок в «Находках» (app.js v306, `= 4c700b24`). Метка есть локально и в `origin`. Код не менялся, версию не поднимать. Откат новым коммитом:

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git restore --source=backup-before-grosson-tekst --staged --worktree -- books/grosson/entries.json books/grosson/book.json books/grosson/finds.json
git commit -m "Откат текстов Гроссона к backup-before-grosson-tekst" && git push origin main
```

### backup-before-grosson-40

Состояние `nfhours/library` `main` перед лентой Гроссона из 40 вещей и заменой длинных тире в его переводе (app.js v305, `= c8b82630`). Метка есть локально и в `origin`. Данные и код откатываются независимо, новым коммитом; версию кода поднять (в примере 307; если занята — следующую). Описание книги и подзаголовок лежат в `book.json` и откатываются вместе с данными. Картинки `books/grosson/img/finds/` можно оставить.

```sh
# ДАННЫЕ: русский перевод, «О книге», описание книги (в клоне nfhours/library на ветке main)
git fetch origin --tags
git restore --source=backup-before-grosson-40 --staged --worktree -- books/grosson/entries.json books/grosson/book.json
git commit -m "Откат перевода Гроссона к backup-before-grosson-40" && git push origin main

# КОД И ЛЕНТА: снова 12 вещей (там же)
git fetch origin --tags
git checkout backup-before-grosson-40 -- app.js app.css index.html books/grosson/finds.json books/_lib/img_sizes.json tools/playwright-check/check_grosson.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=307/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "307"/' app.js
git add app.js app.css index.html books/grosson/finds.json books/_lib/img_sizes.json tools && git commit -m "Откат ленты Гроссона к backup-before-grosson-40" && git push origin main
```

### backup-before-grosson-nahodki

Состояние `nfhours/library` `main` перед новой подачей Гроссона: «Находки», страница вещи, «О книге» (app.js v304, `= 40bff7ae`). Метка есть локально и в `origin`. `entries.json` и старые картинки Гроссона не менялись. Откат новым коммитом; версию поднять (в примере 306; если занята — следующую). Файлы `books/grosson/finds.json` и `books/grosson/img/finds/` старый код не читает, их можно оставить.

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-grosson-nahodki -- app.js app.css index.html books/_lib/img_sizes.json tools/build_img_sizes.py tools/playwright-check/check_grosson.js
sed -i '' 's/app.js?v=[0-9]*/app.js?v=306/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "306"/' app.js
git add app.js app.css index.html books/_lib/img_sizes.json tools && git commit -m "Откат к backup-before-grosson-nahodki" && git push origin main
```

### backup-before-melochi

Состояние `nfhours/library` `main` перед правкой четырёх фраз в описаниях Рипы 1677 (p1-56, p1-143, p1-165, p2-142) и размера гравюры в статьях Рипы 1603 (app.js v303, `= fcacd995`). Метка есть локально и в `origin`. Фразы и код откатываются независимо, новым коммитом; версию кода поднять (в примере 305; если занята — следующую).

```sh
# ФРАЗЫ (в клоне nfhours/library на ветке main)
git fetch origin --tags
git restore --source=backup-before-melochi --staged --worktree -- books/iconologie/entries.json
git commit -m "Откат описаний 1677 к backup-before-melochi" && git push origin main

# КОД (там же)
git fetch origin --tags
git checkout backup-before-melochi -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=305/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "305"/' app.js
git add app.js app.css index.html && git commit -m "Откат кода к backup-before-melochi" && git push origin main
```

### backup-before-iconologie-tire

Состояние `nfhours/library` `main` перед заменой длинных тире в описаниях Рипы 1677 и правкой размера гравюры в её статьях (app.js v302, `= 4cf02d7b`). Метка есть локально и в `origin`. Описания и код откатываются независимо, новым коммитом; версию кода поднять (в примере 304; если занята — следующую).

```sh
# ОПИСАНИЯ (в клоне nfhours/library на ветке main)
git fetch origin --tags
git restore --source=backup-before-iconologie-tire --staged --worktree -- books/iconologie/entries.json
git commit -m "Откат описаний 1677 к backup-before-iconologie-tire" && git push origin main

# КОД (там же)
git fetch origin --tags
git checkout backup-before-iconologie-tire -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=304/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "304"/' app.js
git add app.js app.css index.html && git commit -m "Откат кода к backup-before-iconologie-tire" && git push origin main
```

### backup-before-attrs-tire

Описания «Что изображено» Рипы 1603 до замены длинных тире. Метка в `nfhours/ripa-1603` (локально и в `origin`) = `7257cbb`. Код сайта не менялся (app.js v302), сайт берёт данные без номера версии.

```sh
# в клоне nfhours/ripa-1603 на ветке main
git fetch origin --tags
git restore --source=backup-before-attrs-tire --staged --worktree -- entries.json
git commit -m "Откат описаний к backup-before-attrs-tire" && git push origin main
```

Исходники описаний: в клоне `nfhours/library` откатить (`git revert`) коммит «Рипа 1603: исходники описаний без длинных тире».

### backup-before-r3-nomera

Состояние `main` обоих репозиториев перед удалением пробы `?verh=1`, правкой номеров страниц 19 статей Рипы 1603 и размера гравюры в статье. Метки есть локально и в `origin`: `nfhours/library` = `ff48e686` (app.js v300, проба в нём ещё есть), `nfhours/ripa-1603` = `70c8e0d`. Код и данные откатываются независимо, новым коммитом; версию поднять (в примере 303; если занята — следующую).

```sh
# НОМЕРА СТРАНИЦ (в клоне nfhours/ripa-1603 на ветке main)
git fetch origin --tags
git restore --source=backup-before-r3-nomera --staged --worktree -- entries.json
git commit -m "Откат номеров страниц к backup-before-r3-nomera" && git push origin main

# КОД (в клоне nfhours/library на ветке main); без пробы и без правки гравюры — 40c8a62f (v299) вместо метки
git fetch origin --tags
git checkout backup-before-r3-nomera -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=303/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "303"/' app.js
git add app.js app.css index.html && git commit -m "Откат к backup-before-r3-nomera" && git push origin main
```

### backup-before-r3-stranicy

Состояние `nfhours/library` `main` перед страницами под гравюрами Рипы 1603 и пробой начала страницы (app.js v298, `= d5a55838`). Метка есть локально и в `origin`. Данные книг не менялись. Проба `?verh=1` убрана в v301. Откат новым коммитом; версию поднять (в примере 303; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-r3-stranicy -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=303/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "303"/' app.js
git add app.js app.css index.html && git commit -m "Откат к backup-before-r3-stranicy" && git push origin main
```

### backup-before-podlozhka2

Состояние `nfhours/library` `main` перед подложкой под меню для всех и удалением проб (app.js v296, `= 21cf04af`). Метка есть локально и в `origin`. Данные книг не менялись. Вернуть только старое меню в рамке (v297) — та же команда с `4caed57c` вместо метки. Откат новым коммитом; версию поднять (в примере 299; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-podlozhka2 -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=299/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "299"/' app.js
git add app.js app.css index.html && git commit -m "Откат к backup-before-podlozhka2" && git push origin main
```

### backup-before-proba

Состояние `nfhours/library` `main` перед диагностикой `?proba=1` (app.js v295, `= f01ab8ca`). Метка есть локально и в `origin`. Без параметра сайт тот же; после отката вернутся `?verh=1` и `?verh=2`. Откат новым коммитом; версию поднять (в примере 297; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-proba -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=297/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "297"/' app.js
git add app.js app.css index.html && git commit -m "Откат к backup-before-proba" && git push origin main
```

### backup-before-menu-podlozhka

Состояние `nfhours/library` `main` перед подложкой под меню и пробой `?verh` (app.js v294, `= 32ad32b0`). Метка есть локально и в `origin`. Данные книг не менялись. Откат новым коммитом; версию поднять (в примере 296; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-menu-podlozhka -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=296/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "296"/' app.js
git add app.js app.css index.html && git commit -m "Откат к backup-before-menu-podlozhka" && git push origin main
```

### backup-before-menu-all

Состояние `nfhours/library` `main` перед включением нового меню у всех (app.js v293, `= 6c8fe3ae`). Метка есть локально и в `origin`. Данные книг не менялись. После отката новое меню снова только по `?menu=1`, остальные видят прежнее. Откат новым коммитом; версию поднять (в примере 295; если занята — следующую). Пробные страницы `shchel.html` и `shchel2.html` при этом остаются.

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-menu-all -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=295/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "295"/' app.js
git add app.js app.css index.html && git commit -m "Откат к backup-before-menu-all" && git push origin main
```

### backup-before-menu-soft

Состояние `nfhours/library` `main` перед мягкими переходами при `?menu=1` (app.js v292, `= 0e0988d9`). Метка есть локально и в `origin`. Данные книг не менялись; без параметра сайт тот же. Откат новым коммитом; версию поднять (в примере 294; если занята — следующую). Пробная страница `shchel.html` при этом остаётся; убрать её — `git rm shchel.html`.

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-menu-soft -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=294/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "294"/' app.js
git add app.js app.css index.html && git commit -m "Откат к backup-before-menu-soft" && git push origin main
```

### backup-before-menu-motifs

Состояние `nfhours/library` `main` перед закреплённым меню «Мотивов» и правками по двум записям владельца при `?menu=1` (app.js v291, `= 51ba04f5`). Метка есть локально и в `origin`. Данные книг не менялись; без параметра сайт тот же. Откат новым коммитом; версию поднять (в примере 293; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-menu-motifs -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=293/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "293"/' app.js
git add app.js app.css index.html && git commit -m "Откат к backup-before-menu-motifs" && git push origin main
```

### backup-before-menu-owner

Состояние `nfhours/library` `main` перед правками владельца при `?menu=1` (app.js v290, `= 04cc93a3`). Метка есть локально и в `origin`. Данные книг не менялись; без параметра сайт тот же. Откат новым коммитом; версию поднять (в примере 292; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-menu-owner -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=292/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "292"/' app.js
git add app.js app.css index.html && git commit -m "Откат к backup-before-menu-owner" && git push origin main
```

### backup-before-menu-calm

Состояние `nfhours/library` `main` перед спокойными переходами при `?menu=1` (app.js v289, `= d28af3e1`). Метка есть локально и в `origin`. Данные книг не менялись; без параметра сайт тот же. Откат новым коммитом; версию поднять (в примере 291; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-menu-calm -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=291/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "291"/' app.js
git add app.js app.css index.html && git commit -m "Откат к backup-before-menu-calm" && git push origin main
```

### backup-before-menu-fade

Состояние `nfhours/library` `main` перед `?menu=1` и удалением `?scroll=1` (app.js v288, `= c1d8f23e`). Метка есть локально и в `origin`. Данные книг не менялись. Откат новым коммитом; версию поднять (в примере 290; если занята — следующую). Вернётся и `?scroll=1`; чистый v287 — тот же порядок с `6cd78208` вместо метки.

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-menu-fade -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=290/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "290"/' app.js
git add app.js app.css index.html && git commit -m "Откат к backup-before-menu-fade" && git push origin main
```

### backup-before-inner-scroll

Состояние `nfhours/library` `main` перед прокруткой внутри окна (`?scroll=1`) и удалением вариантов фона `?bg=` (app.js v287). Метка есть локально и в `origin` (= `2c2de12f`). Данные книг не менялись. Откат новым коммитом; версию поднять (в примере 289; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git checkout backup-before-inner-scroll -- app.js app.css index.html
sed -i '' 's/app.js?v=[0-9]*/app.js?v=289/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "289"/' app.js
git add app.js app.css index.html && git commit -m "Откат к backup-before-inner-scroll" && git push origin main
```

Проверка: `curl -s https://library.94hours.com/index.html | grep -o 'app.js?v=[0-9]*'` (в метке `v=287`, после выкладки `v=288`).

### backup-before-smooth2

Состояние `main` перед доработкой переходов (место под картинки, картинки первого экрана, плашка меню, варианты фона `?bg=`; app.js v286). Метки есть локально и в `origin`: `nfhours/library` = `2efa0bc3`, `nfhours/ripa-1603` = `70c8e0d` (данные не менялись).

Варианты фона `?bg=` с v288 убраны; откаты ниже проверены на v287 — после v288 сначала откат `backup-before-inner-scroll`.

Каждый пункт — отдельный коммит, откатывается новым коммитом (проверено во временной копии: каждый по отдельности и все сразу). После отката версию поднять (в примере 288; если занята — следующую).

```sh
# в клоне nfhours/library на ветке main. Выбрать одну строку revert:
git fetch origin --tags
git revert --no-commit 2e288bac                                      # только варианты фона ?bg=1|2|3
# git revert --no-commit cd07a259                                    # только плашка меню (снова проявляется из прозрачной)
# git revert --no-commit c23a4612                                    # только ожидание картинок первого экрана
# git revert --no-commit a249d550                                    # только место под картинки
# git revert --no-commit 2e288bac cd07a259 c23a4612 a249d550         # всё сразу
git checkout HEAD -- tools                                           # проверки остаются (конфликт «modified/deleted» в tools — это они)
sed -i '' 's/app.js?v=[0-9]*/app.js?v=288/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "288"/' app.js
git add index.html app.js && git commit -m "Откат: доработка переходов" && git push origin main
```

Проверка: `curl -s https://library.94hours.com/index.html | grep -o 'app.js?v=[0-9]*'` (в метке `v=286`, после выкладки `v=287`).

### backup-before-smooth

С v298 выключателей `SOFT_NAV` и `PIN_MENU` и этого кода в `app.js` нет: команды ниже годятся только после отката к `4caed57c` (v297) или раньше.

Состояние `main` обоих репозиториев перед тремя правками: гравюра `0122_1` (r137), меню при переходах, мягкие переходы (app.js v285). Метки есть локально и в `origin`: `nfhours/library` = `97e90413`, `nfhours/ripa-1603` = `1e253ac`.

Каждая правка откатывается сама, новым коммитом (проверено во временной копии). После отката кода версию поднять (в примере 287; если занята — следующую).

```sh
# ГРАВЮРА. Данные (в клоне nfhours/ripa-1603 на ветке main):
git fetch origin --tags && git revert --no-edit 70c8e0d && git push origin main
# рамка и сборщик (в клоне nfhours/library на ветке main):
git fetch origin --tags && git revert --no-edit ebe237b3 && git push origin main

# КОД (в клоне nfhours/library на ветке main). Выбрать одну строку:
git fetch origin --tags
sed -i '' 's/var SOFT_NAV = true;/var SOFT_NAV = false;/' app.js      # только переходы (страницы снова меняются мгновенно)
# sed -i '' 's/var PIN_MENU = true;/var PIN_MENU = false;/' app.js    # только закрепление меню (переходы остаются)
# git revert --no-commit c5e9426e                                      # убрать код переходов целиком (меню остаётся)
# git revert --no-commit c5e9426e && git revert --no-commit dea0663f   # убрать и переходы, и меню (оба сразу, в этом порядке)
sed -i '' 's/app.js?v=[0-9]*/app.js?v=287/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "287"/' app.js
git add index.html app.js && git commit -m "Откат: переходы/меню" && git push origin main
```

`git revert dea0663f` без отката переходов не применяется (переходы стоят поверх меню) — для этого случая выключатель `PIN_MENU`. Проверка: `curl -s https://library.94hours.com/index.html | grep -o 'app.js?v=[0-9]*'` (в метке `v=285`, после выкладки `v=286`).

### backup-before-menu-air

Состояние `nfhours/library` `main` перед правкой меню «все промежутки по 9» и двух мельканий (app.js v284). Метка есть локально и в `origin` (= `7bb96d8b`). Данные книг не менялись.

Отступы и мелькания — отдельные коммиты, откатываются по одному новым коммитом (проверено во временной копии). После отката версию поднять, чтобы телефон не взял старое из кэша (в примере 286; если 286 уже занята — следующую).

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git revert --no-commit 69c89c3a    # только отступы (меню снова 11 / 4 / 13 / 8)
# git revert --no-commit 0d83160f  # только мелькания
sed -i '' 's/app.js?v=[0-9]*/app.js?v=286/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "286"/' app.js
git add index.html app.js
git commit -m "Откат меню"
git push origin main
```

Откатить оба — две строки `git revert --no-commit` подряд, дальше так же. Проверка: `curl -s https://library.94hours.com/index.html | grep -o 'app.js?v=[0-9]*'` (в метке `v=284`, после выкладки `v=285`).

### backup-before-ripa1603-4img

Состояние `main` обоих репозиториев перед возвратом прежних кадров четырёх гравюр Рипы 1603 (r245, r524, r592, r363: файлы `0195_1`, `0443_1`, `0490_1`, `0308_1`). Метки есть локально и в `origin`. Код сайта не менялся (app.js v284).

- `nfhours/library`: метка `backup-before-ripa1603-4img` = `bf0c4002`.
- `nfhours/ripa-1603`: метка `backup-before-ripa1603-4img` = `6db66f9`.

```sh
# данные (в клоне nfhours/ripa-1603 на ветке main) — этого достаточно: вернутся кадры Heidelberg
git fetch origin --tags
git restore --source=backup-before-ripa1603-4img --staged --worktree -- img/{0195_1,0443_1,0490_1,0308_1}{,_display}.webp thumb/{0195_1,0443_1,0490_1,0308_1}_t.webp engravings.json
git commit -m "Откат гравюр к backup-before-ripa1603-4img"
git push origin main
# рамки и сборщик (в клоне nfhours/library на ветке main), если нужно
git fetch origin --tags
git restore --source=backup-before-ripa1603-4img --staged --worktree -- books/ripa1603/_crops tools/build_ripa1603.py
git commit -m "Откат рамок к backup-before-ripa1603-4img"
git push origin main
```

### backup-before-ripa1603-ready

Состояние `main` обоих репозиториев перед выпуском Рипы 1603 (тёмный фон под страницей во всех книгах, кнопка «Буква», 29 гравюр, точные названия, «Мотивы», статус «готово»). Метки есть локально и в `origin`; конец выпуска — метка `ripa1603-ready`.

- `nfhours/library`: `backup-before-ripa1603-ready` = `66f2e014` (app.js v283). Общий код меню — отдельный коммит `ba6e1620`.
- `nfhours/ripa-1603`: `backup-before-ripa1603-ready` = `eb88122`.

**Откатить всё** (новые коммиты, история не переписывается; проверено во временной копии):

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git revert --no-commit backup-before-ripa1603-ready..ripa1603-ready
git restore --source=HEAD --staged --worktree -- CLAUDE.md
git commit -m "Откат к backup-before-ripa1603-ready"
git push origin main
# в клоне nfhours/ripa-1603 на ветке main
git fetch origin --tags
git revert --no-commit backup-before-ripa1603-ready..ripa1603-ready
git commit -m "Откат данных к backup-before-ripa1603-ready"
git push origin main
```

**Откатить только меню** (книга, «Буква», «Мотивы» и гравюры остаются):

```sh
# в клоне nfhours/library на ветке main
git fetch origin --tags
git revert --no-commit ba6e1620
sed -i '' 's/app.js?v=[0-9]*/app.js?v=285/' index.html
sed -i '' 's/APP_VER = "[0-9]*"/APP_VER = "285"/' app.js
git add index.html app.js
git commit -m "Откат меню: фон под страницей как до v284"
git push origin main
```

**Вернуть одну гравюру** (пример — r357, файлы `0292_1`; имена и статьи — `books/ripa1603/_crops/crops_before_ready.json`):

```sh
# в клоне nfhours/ripa-1603 на ветке main
git restore --source=backup-before-ripa1603-ready --staged --worktree -- img/0292_1.webp img/0292_1_display.webp thumb/0292_1_t.webp
git commit -m "Гравюра 0292_1: прежний кадр"
git push origin main
```

Проверка: `curl -s https://library.94hours.com/index.html | grep -o 'app.js?v=[0-9]*'` (в метке `v=283`, после выкладки `v=284`, после отката меню `v=285`).

### backup-before-ripa1603-attrs-live

Состояние `main` обоих репозиториев перед выкладкой описаний фигур (attrs), мотивов и правок текста Рипы 1603 (этапы 4а–4в). Метки есть локально и в `origin`. Код сайта не менялся (app.js v283).

- `nfhours/library`: метка `backup-before-ripa1603-attrs-live` = `ba08910c`.
- `nfhours/ripa-1603`: метка `backup-before-ripa1603-attrs-live` = `48a18e5` (attrs нет).

```sh
# данные (в клоне nfhours/ripa-1603 на ветке main) — этого достаточно, сайт показывает данные отсюда
git fetch origin --tags
git restore --source=backup-before-ripa1603-attrs-live --staged --worktree -- .
git commit -m "Откат данных к backup-before-ripa1603-attrs-live"
git push origin main
# исходники и словарь мотивов (в клоне nfhours/library на ветке main), если нужно
git fetch origin --tags
git restore --source=backup-before-ripa1603-attrs-live --staged --worktree -- books/ripa1603 books/_motifs _docs
git commit -m "Откат исходников Рипы 1603 к backup-before-ripa1603-attrs-live"
git push origin main
```

Проверка: `curl -s https://nfhours.github.io/ripa-1603/entries.json | grep -c '"attrs"'` (в метке `0`, после выкладки `635`).

### backup-before-ripa1603-crops4

Состояние `main` обоих репозиториев перед заменой четырёх гравюр Рипы 1603 (r362, r227, r350, r592: рамки, для r362 — кадр Heidelberg). Метки есть локально и в `origin`.

- `nfhours/library`: метка `backup-before-ripa1603-crops4` = `55a8c8a2` (код сайта не менялся: app.js v283).
- `nfhours/ripa-1603`: метка `backup-before-ripa1603-crops4` = `cab402e`.

```sh
# данные (в клоне nfhours/ripa-1603 на ветке main) — этого достаточно
git fetch origin --tags
git restore --source=backup-before-ripa1603-crops4 --staged --worktree -- img thumb engravings.json
git commit -m "Откат гравюр к backup-before-ripa1603-crops4"
git push origin main
# рамки и сборщик (в клоне nfhours/library на ветке main), если нужно
git restore --source=backup-before-ripa1603-crops4 --staged --worktree -- books/ripa1603/_crops tools/build_ripa1603.py
```

### backup-before-ripa1603-tone-2026-12-23

Состояние `main` обоих репозиториев перед выкладкой гравюр Рипы 1603 в тоне библиотеки (`_display`, прозрачные миниатюры). Метки есть локально и в `origin`.

- `nfhours/library`: метка `backup-before-ripa1603-tone-2026-12-23` = `a9127a64` (app.js v282).
- `nfhours/ripa-1603`: метка `backup-before-ripa1603-tone-2026-12-23` = `41a5c0e` (миниатюры на бумаге скана, файлов `_display` нет).

Откат новым коммитом. Сначала код сайта, затем данные: код v283 без файлов `_display` покажет пустые гравюры, а код v282 с новыми данными работает.

```sh
# код сайта (в клоне nfhours/library на ветке main)
git fetch origin --tags
git checkout backup-before-ripa1603-tone-2026-12-23 -- app.js app.css index.html
git commit -m "Откат кода сайта к backup-before-ripa1603-tone-2026-12-23"
git push origin main

# данные Рипы 1603 (в клоне nfhours/ripa-1603 на ветке main), если нужны прежние миниатюры
git fetch origin --tags
git restore --source=backup-before-ripa1603-tone-2026-12-23 --staged --worktree -- img thumb
git commit -m "Откат гравюр к backup-before-ripa1603-tone-2026-12-23"
git push origin main
```

Проверка: `curl -s https://library.94hours.com/index.html | grep -o 'app.js?v=[0-9]*'` (в метке `v=282`, после выкладки `v=283`); `curl -sI https://nfhours.github.io/ripa-1603/img/0161_1_display.webp | head -1` (в метке `404`, после выкладки `200`).

### backup-before-ripa1603-align-2026-12-23

Состояние `main` обоих репозиториев перед выкладкой этапа 3в Рипы 1603 (сверка RU/EN/FR, cedro = цитрон). Метки есть локально и в `origin`.

- `nfhours/library`: метка `backup-before-ripa1603-align-2026-12-23` = `2f7ef4d1` (app.js v282; код сайта в 3в не менялся).
- `nfhours/ripa-1603`: метка `backup-before-ripa1603-align-2026-12-23` = `6b0ed7b` (EN/FR этапа 3б; r406 «кедр / cedar / cédrat»).

Откат — как для меток ниже, новым коммитом, с подстановкой имени этой метки:

```sh
# данные Рипы 1603 (в клоне nfhours/ripa-1603 на ветке main) — этого достаточно, сайт показывает данные отсюда
git fetch origin --tags
git restore --source=backup-before-ripa1603-align-2026-12-23 --staged --worktree -- .
git commit -m "Откат данных к backup-before-ripa1603-align-2026-12-23"
git push origin main

# исходники перевода в библиотеке (в клоне nfhours/library на ветке main), если нужно
git fetch origin --tags
git restore --source=backup-before-ripa1603-align-2026-12-23 --staged --worktree -- books/ripa1603 _docs
git commit -m "Откат исходников Рипы 1603 к backup-before-ripa1603-align-2026-12-23"
git push origin main
```

Проверка: `curl -s https://nfhours.github.io/ripa-1603/entries.json | grep -c 'branch of citron'` (в метке `0`, после выкладки `2`).

### backup-before-ripa1603-enfr-2026-12-23

Состояние `main` обоих репозиториев перед выкладкой EN/FR Рипы 1603 (этап 3б). Метки есть локально и в `origin`.

- `nfhours/library`: метка `backup-before-ripa1603-enfr-2026-12-23` = `a550f363` (app.js v281).
- `nfhours/ripa-1603`: метка `backup-before-ripa1603-enfr-2026-12-23` = `30fa6b0d` (EN/FR ещё не переведены, «О книге» — прежний третий абзац).

Откат — так же, как для метки ниже, новым коммитом, с подстановкой имени этой метки:

```sh
# библиотека (в клоне nfhours/library на ветке main)
git fetch origin --tags
git diff --stat backup-before-ripa1603-enfr-2026-12-23 HEAD
git restore --source=backup-before-ripa1603-enfr-2026-12-23 --staged --worktree -- .
git commit -m "Откат библиотеки к backup-before-ripa1603-enfr-2026-12-23"
git push origin main
# только код сайта: git checkout backup-before-ripa1603-enfr-2026-12-23 -- app.js app.css index.html

# данные Рипы 1603 (в клоне nfhours/ripa-1603 на ветке main)
git fetch origin --tags
git restore --source=backup-before-ripa1603-enfr-2026-12-23 --staged --worktree -- .
git commit -m "Откат данных к backup-before-ripa1603-enfr-2026-12-23"
git push origin main
```

Проверка: `curl -s https://library.94hours.com/index.html | grep -o 'app.js?v=[0-9]*'` (в метке `v=281`, после выкладки `v=282`); `curl -s https://nfhours.github.io/ripa-1603/entries.json | grep -c '"text_en"'` (в метке `0`).

### backup-before-ripa1603-2026-12-22

Состояние `main` обоих репозиториев перед выкладкой Рипы 1603 (этап 2, шаг 6). Метки есть локально и в `origin`.

- `nfhours/library`: метка `backup-before-ripa1603-2026-12-22` = `26490837` (v279; тот же коммит, что `backup-before-seo-2026-12-13`).
- `nfhours/ripa-1603`: метка `backup-before-ripa1603-2026-12-22` = `337456d4` (данные без полей сайта и без `text_ru`).

Откат делается новым коммитом, история не переписывается. Перед откатом проверить `git status`: в рабочей копии не должно быть нужных незакоммиченных правок.

```sh
# библиотека (в клоне nfhours/library на ветке main)
git fetch origin --tags
git diff --stat backup-before-ripa1603-2026-12-22 HEAD        # что изменится

# вариант 1: весь репозиторий к метке (файлы, добавленные позже, тоже удаляются)
git restore --source=backup-before-ripa1603-2026-12-22 --staged --worktree -- .
git commit -m "Откат библиотеки к backup-before-ripa1603-2026-12-22"
git push origin main

# вариант 2: только общий код сайта (Рипа 1603 снова показывается старым кодом, данные книги остаются)
git checkout backup-before-ripa1603-2026-12-22 -- app.js app.css index.html
git commit -m "Откат кода сайта к backup-before-ripa1603-2026-12-22"
git push origin main

# данные Рипы 1603 (в клоне nfhours/ripa-1603 на ветке main)
git fetch origin --tags
git restore --source=backup-before-ripa1603-2026-12-22 --staged --worktree -- .
git commit -m "Откат данных к backup-before-ripa1603-2026-12-22"
git push origin main
```

Принудительный сброс `main` (`git reset --hard` + `git push --force`) без прямой просьбы владельца не делать.

После пуша GitHub Pages обновляется за 1–2 минуты. Проверка библиотеки: `curl -s https://library.94hours.com/index.html | grep -o 'app.js?v=[0-9]*'` (в метке `v=279`). Проверка данных: `curl -s https://nfhours.github.io/ripa-1603/entries.json | grep -c text_ru` (в метке `0`).
