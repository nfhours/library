# Рипа 1603, этап 4б: описания фигур (attrs) и мотивы для всей книги

23.12.2026. Готова вся книга: 664 статьи, из них **635 с описаниями (1161 вариант фигуры)** и 29 без описаний (отсылки «Vedi» и общие заголовки). Осталось 0. Всё лежит в ветках `ripa1603-stage2` и `stage2-texts`; на живой сайт выложен только пункт 0 (четыре гравюры). Книга остаётся «в работе».

## 0. Четыре гравюры — выложены

| статья | что сделано |
|---|---|
| r362 Сардиния | кадр из копии Heidelberg (`H/0306_285.jpg`), рамка без колонтитула и текста; имя файла `0306_1` и привязка прежние; текст с оборота больше не мешает, отдельная настройка тона снята |
| r227 Философия | рамка начинается под заголовком: печатного текста сверху нет |
| r350 Умбрия, r592 Надежда | рамка заканчивается над строкой текста снизу |

- Пересобраны только эти четыре (`img`, `_display`, `thumb`), остальные файлы побайтно прежние. В сборщик добавлен режим `build_ripa1603.py only <гравюры>`.
- Выложено отдельной веткой `ripa1603-crops4`: ripa-1603 `48a18e5`, library `ba08910c`. На живом сайте все 456 файлов совпадают с локальными, attrs туда не попали.
- Метки `backup-before-ripa1603-crops4`: library `55a8c8a2`, ripa-1603 `cab402e`; команды отката — в `CLAUDE.md`.
- Было/стало: `_review/ripa1603-live-tone/crops4.jpg` (не в git).

## 1. Правки перевода

- **r569, абзац 5:** «ясный знак» → «яснейший знак».
- **r304:** добавлена помета о ненапечатанном номере статьи. Она стоит в абзаце 3 (так же в EN и FR), а не во втором.
- **Пометы [?N] по всей книге:** наборы различались в 74 абзацах 54 статей. Почти все расхождения одного вида: сомнение относится к итальянскому тексту, а отмечено было не на всех языках. Недостающие пометы с пояснениями добавлены (104 пометы), ни одна не снята. Теперь на каждом языке 310 помет, расхождений 0. Проверка — `tools/check_qm.py`, она же сверяет, что пояснения с одним номером говорят об одном слове.
- **r171 FR:** «effets» → «affections»: RU и EN уже читали affetti, французский расходился с ними.

## 2. Ответы по пилоту

- Правила — `ATTRS_RULES.md`, пилот приведён к ним.
- **Из 16 предложенных мотивов приняты 8:** три головы, голова в руке, медвежий нашлемник, голова носорога, кинокефал, тело в перьях, талары (теперь «таларии», см. раздел 5), молоко. Не приняты 8: поднятый палец, полукруги вместо бёдер, пена у рта, всклокоченные волосы, связанные руки, сидящая фигура, полёт, мальчик. «Три головы» и «тело в перьях» приняты как «подобные атрибуты»: в словаре уже есть «две головы», «три лика».
- **Фигура без толкования:** у Рипы 1677 такая запись есть (p2-257, «в тексте не толкуется»), поэтому взята эта формула: «В тексте не толкуется / Not explained in the text / Non expliqué dans le texte». Таких вариантов 163. Карточка выглядит нормально.
- **Вооружённая фигура** — `armor`. Если назван шлем или нагрудник, пишется он: сайт сам досчитывает родителя.
- **«Стул»** привязывается к `chair`; в сам словарь синоним не вписан, потому что прежние записи менять нельзя.
- README и HANDOFF исправлены: словарь мотивов — `books/_motifs/`.

## 3. Партии

| партия | статей | вариантов | без описаний | замечаний проверки |
|---|---|---|---|---|
| b01 | 34 | 53 | 0 | 62 |
| b02 | 24 | 47 | 1 | 70 |
| b03 | 39 | 53 | 1 | 90 |
| b04 | 38 | 51 | 1 | 59 |
| b05 | 32 | 49 | 1 | 55 |
| b06 | 29 | 51 | 0 | 82 |
| b07 | 40 | 60 | 0 | 55 |
| b08 | 40 | 57 | 2 | 77 |
| b09 | 18 | 51 | 1 | 83 |
| b10 | 40 | 67 | 1 | 57 |
| b11 | 10 | 12 | 0 | 24 |
| b12 | 17 | 29 | 1 | 61 |
| b13 | 25 | 35 | 0 | 48 |
| b14 | 13 | 51 | 1 | 69 |
| b15 | 36 | 87 | 4 | 68 |
| b16 | 25 | 54 | 1 | 46 |
| b17 | 38 | 59 | 3 | 79 |
| b18 | 33 | 56 | 0 | 66 |
| b19 | 38 | 63 | 3 | 32 |
| b20 | 32 | 62 | 2 | 62 |
| b21 | 32 | 58 | 2 | 48 |
| b22 | 16 | 33 | 2 | 32 |
| b23 (пилот) | 15 | 23 | 2 | — |

Журналы — `review/attrs-bNN.md`, ход работы — `PROGRESS_ATTRS.md`.

**Замечания проверки (Opus).** 562 исправленных места в описаниях, примерно поровну в «что изображено» и в толкованиях; правки были в 311 статьях из 649.

- Чаще всего уточнялись слова: по переводу статьи, по грамматике, до одинакового смысла на трёх языках.
- Примерно в трети случаев дописано пропущенное: предмет, цвет или часть объяснения Рипы.
- В 33 местах убрано лишнее или сокращено.
- Перепутанных правой и левой руки не найдено.
- Вариантов добавлено 10, снято 8 (части одной фигуры слиты вместе).
- Мотивов добавлено 167, снято 81.

**Сквозные проверки** — четыре, по всем партиям (`review/attrs-cross.md`): правки в 74 статьях, правила единообразия внесены в `ATTRS_RULES.md`, раздел 7.

**Сравнение с Рипой 1677** — в журналах, строка «с Рипой 1677» у 277 статей. Привязка пар по названиям в двух местах неточна: пара r159 по фигуре соответствует r160, пара r502 — r503.

## 4. Мотивы

- Привязок 3729, использовано около 670 разных мотивов.
- В словарь добавлено **230 новых** (было 532, стало 762). Прежние записи не изменены, проверено скриптом.
- Список `children` у прежних мотивов не дополнялся: сайт строит вложенность по `parent`.
- Без мотивов две статьи, r507 и r591: в описании нет предметов.
- Книга на странице «Мотивы» не появилась: `index.json` не тронут, файл привязок не создан.

- **предмет** (97): голова в руке (`head-in-hand`), медвежий нашлемник (`bear-crest`), таларии (`talaria`), молоко (`milk`), шёлковые коконы (`cocoon`), плуг (`plough`), медовый сот (`honeycomb`), рычаг (`lever`), рукоять (`crank`), квадрант (`quadrant`), клещи (`pincers`), литуус (`lituus`), ростр корабля (`rostrum`), патера (`patera`), бумаги, рукопись (`papers`), венок из бирючины (`privet-wreath`), венок из кипариса (`cypress-wreath`), башенный венец (`mural-crown`), коса (`scythe`), костыль (`crutch`), пемза (`pumice`), консульские фасции (`fasces`), тибия (`tibia`), алмаз (`diamond`), огниво (`fire-steel`), кремень (`flint`), нож (`knife`), стрекало (`goad`), парус (`sail`), венок из тростника (`reed-wreath`), коралл (`coral`), мёртвое тело (`corpse`), клетка (`cage`), кифара (`cithara`), персидская тиара (`persian-tiara`), лесбосское правило (`lesbian-rule`), барабан (`drum`), цеп (`flail`), веретено (`spindle`), венок из горчицы (`mustard-wreath`), яйцо (`egg`), ложе (`bed`), венок из бука (`beech-wreath`), венок из тополя (`poplar-wreath`), венок из ивы (`willow-wreath`), мачта (`mast`), удочка (`fishing-rod`), отмычка (`picklock`), лестница (`ladder`), венок из платана (`plane-wreath`), венок из орнитогала (`ornithogalum-wreath`), ожерелье (`necklace`), таз (`basin`), яшма (`jasper`), клепсидра (`clepsydra`), орудия жрецов (`priestly-instruments`), венок из ясеня (`ash-wreath`), манна (`manna`), венок из льна (`flax-wreath`), соль (`salt`), венок из руколы (`rocket-wreath`), льняное полотно (`linen-cloth`), ворот (`windlass`), венок из анемона (`anemone-wreath`), тюрбан (`turban`), бумажная вертушка (`pinwheel`), флюгер (`weathervane`), гвидонова рука (`guidonian-hand`), котурн (`buskin`), плектр (`plectrum`), барбитон (`barbiton`), дудка (`fife`), губка (`sponge`), сера (`sulphur`), трут (`tinder`), подсвечник (`candlestick`), пастушья свирель (`shepherd-pipe`), чан (`vat`), венок из проса (`millet-wreath`), бочка (`barrel`), дощечка живописца (палитра) (`palette`), вышивка (`embroidery`), паутина (`cobweb`), ступа (`mortar`), штемпели для чеканки монет (`coin-dies`), мета (`turning-post`), венок из сельдерея (`celery-wreath`), гирлянда (`festoon`), орудия живописи (`painting-instruments`), сундук (`chest`), ножницы (`shears`), ковёр (`carpet`), перчатка (`glove`), венок из зизифуса (`jujube-wreath`), венок из вечноживущей травы (`houseleek-wreath`), очки (`spectacles`), изумруд (`emerald`)
- **растение** (46): оливки (`olive`), конопля (`hemp`), ветка дрока (`broom-branch`), полынь (`wormwood`), огуречник (`borage`), капуста (`cabbage`), просо (`millet`), водоросли (`seaweed`), ветвь ивы (`willow-branch`), оливковое дерево (`olive-tree`), ветка коричного дерева (`cinnamon-branch`), ветка лавра (`laurel-branch`), оливковые листья (`olive-leaf`), тыква (`gourd`), цикута (`hemlock`), ветвь липы (`linden-branch`), ветвь миндаля (`almond-branch`), ветвь люпина (`lupin-branch`), ветвь боба (`bean-branch`), цикорий (`chicory`), гиацинт (`hyacinth`), ветвь тополя (`poplar-branch`), ветвь хлопчатника (`cotton-branch`), сахарный тростник (`sugar-cane`), шафран (`saffron`), марена (`madder`), чумиза (`foxtail-millet`), стручки бобов (`bean-pod`), камыш (`rush`), сардония (`sardonia`), анемон (`anemone`), крапива (`nettle`), душица (`oregano`), ветвь можжевельника (`juniper-branch`), куст (`bush`), ветвь вербены (`vervain-branch`), лунария (`moonwort`), ветвь цитрона (`citron-branch`), ветвь пряных растений (`spice-branch`), папоротник (`fern`), лавр (`laurel-tree`), трилистник (`trefoil`), каменный дуб (`holm-oak`), вечноживущая трава (`houseleek`), пальма (`palm-tree`), крестовник (`groundsel`)
- **животное** (45): носорог (`rhinoceros`), голова носорога (`rhinoceros-head`), кинокефал (`cynocephalus`), улитка (`snail`), коршун (`kite`), ласка (`weasel`), мул (`mule`), дятел (`woodpecker`), кит (`whale`), морской конь (`sea-horse`), рысь (`lynx`), корова (`cow`), овца (`sheep`), цапля (`heron`), каландра (`calandra-lark`), попугай (`parrot`), медведь (`bear`), саранча (`locust`), гиена (`hyena`), страус (`ostrich`), лысуха (`coot`), гусь (`goose`), барсук (`badger`), соня (`dormouse`), муфлон (`mouflon`), леопард (`leopard`), ибис (`ibis`), гиппопотам (`hippopotamus`), осьминог (`octopus`), минога (`lamprey`), пиявка (`leech`), угорь (`eel`), паук (`spider`), тарантул (`tarantula`), телёнок (`calf`), галка (`jackdaw`), щегол (`goldfinch`), эгитал (`aegithus`), морской скорпион (`sea-scorpion`), бобр (`beaver`), трясогузка (`wagtail`), жук (`beetle`), белка (`squirrel`), удод (`hoopoe`), кролик (`rabbit`)
- **персонаж** (21): Александр Великий (`alexander-the-great`), Нарцисс (юноша) (`narcissus-youth`), Тантал (`tantalus`), Герион (`geryon`), евангелисты (`evangelists`), Орфей (`orpheus`), Амфион (`amphion`), ангел (`angel`), Плутос (`plutus`), По (`po`), Фавн (`faun`), Харибда (`charybdis`), Зефир (`zephyrus`), Цирцея (`circe`), Флора (`flora`), Эол (`aeolus`), Сизиф (`sisyphus`), Эвр (`eurus`), Борей (`boreas`), Австр (`auster`), Беллерофонт (`bellerophon`)
- **место и постройка** (12): река (`river`), здание (`building`), башня (`tower`), остров (`island`), дорога (`road`), город (`city`), хижина (`hut`), дверь (`door`), стена (`wall`), кузница (`forge`), развалины (`ruins`), яма (`grave-pit`)
- **небесное** (5): снег (`snow`), туман (`fog`), ветры (`wind`), сосулька (`icicle`), знак планеты (`planet-sign`)
- **черта фигуры** (3): три головы (`three-heads`), тело в перьях (`feathered-body`), отсечённая рука (`severed-hand`)
- **оружие** (1): корсека (`corsesca`)

## 5. Ошибки текста, найденные по ходу

Список — `review/attrs-text-fixes.md`. Большинство мест — расхождение одного языка с итальянским. Самые заметные:

- **talari** в r61, r191, r453, r629: «талары» → «таларии» («талар» — это мантия), словарь исправлен;
- **r350:** на храм смотрит сама фигура, а не лучи;
- **r48:** pietà — «жалость», а не «благочестие»;
- **r192, r206, r363, r390, r407, r485:** неверно связанные слова в фразе;
- **r298 EN, FR:** sfera у часов — стрелка, а не сфера;
- **r147 FR:** offendere — «ранить», а не «оскорбить»;
- **r636 RU, FR:** molle — «мокрая» туча, а не «мягкая»;
- **r301, итальянский:** «nocie» → «nociue», проверено по скану 0238.

Предложение по r51 отклонено: это место уже отмечено в книге как сомнительное.

## 6. Проверки

| проверка | итог |
|---|---|
| `check_ripa1603.js` (390 и 1180, RU/EN/FR) | ALL OK |
| `check_motifs.js` | все 194 проверки пройдены |
| `check_qm.py` | 310 помет, расхождений 0 |
| `build_attrs.py` по всем 664 статьям | ошибок нет |
| словарь мотивов | 532 прежние записи без изменений, повторов id нет, новых без статей нет |
| эталоны (Картари, Рипа 1677, «Мотивы», главная), 120 кадров, старый словарь против нового | разметка: 0 отличий. Пиксели: в прогоне 1180×820 совпали 59 кадров из 60, в прогоне 390×844 — 59 из 60; отличались сетка Картари и обложка Рипы 1677, оба с тем же двойным сглаживанием картинки, что описано в отчёте о тоне. До этого два прогона 1180 отличались сглаживанием шрифта сразу на всех кадрах; контроль на четырёх серверах со старым и новым словарём дал одинаковые кадры, значит, это не от словаря |
| файлы эталонов, `app.js`, `app.css`, `index.html`, `library.json`, корневой `motifs.json`, `books/_motifs/index.json` | от `origin/main` не отличаются |

## 7. Вопросы к вам

1. **Длина описаний.** Они в 2–3 раза длиннее, чем у Рипы 1677: толкование обычно 280 знаков против 81, потому что Рипа 1603 года сам объясняет подробнее. В больших статьях блок «Что изображено» отодвигает перевод далеко вниз: r399 «Месяцы» — 24 варианта, r424 «Музы» — 36, r297 «Часы» — 12. Оставить так, сократить самые длинные или потом сворачивать блок на сайте?
2. **Новые мотивы.** Посмотрите список в разделе 4. Есть редкие, на одну статью: эгитал, лесбосское правило, гвидонова рука, штемпели для монет. Оставить?
3. **«Стул»** вписать синонимом в прежнюю запись `chair`, чтобы его находил поиск?
4. **r424, абзац 54:** в RU греческие слова исправлены по смыслу, в EN и FR даны с опечаткой книги; пояснение есть везде. Сделать одинаково? Предлагаю исправленное чтение на всех трёх.
5. **Выкладка.** Выложить описания и правки перевода на сайт сейчас? И подключать ли тогда книгу к странице «Мотивы» или ждать выхода из «в работе»?

## 8. Изменения относительно `origin/main`

**library** (`ripa1603-stage2`):

```
 HANDOFF.md                                               |    3 +-
 README.md                                                |    4 +-
 _docs/ripa1603-attrs-pilot.md                            |  383 ++++++
 books/_motifs/motifs_vocab.json                          | 2870 ++++++++++++++++++++++++++++++++++++++++++++
 books/ripa1603/_text/TEXT_diplomatic.md                  |    2 +-
 books/ripa1603/_text/TEXT_reading.md                     |    2 +-
 books/ripa1603/_text/pages/0238.md                       |    2 +-
 books/ripa1603/_translation/ATTRS_RULES.md               |   88 ++
 books/ripa1603/_translation/GLOSSARY.tsv                 |   13 +-
 books/ripa1603/_translation/PROGRESS_ATTRS.md            |   29 +
 books/ripa1603/_translation/PROMPT_ATTRS.md              |   29 +
 books/ripa1603/_translation/PROMPT_ATTRS_CROSS.md        |   12 +
 books/ripa1603/_translation/PROMPT_ATTRS_REVIEW.md       |   33 +
 books/ripa1603/_translation/RULES.md                     |   14 +
 books/ripa1603/_translation/motifs_alias.tsv             |   23 +
 books/ripa1603/_translation/motifs_new.tsv               |  232 ++++
 books/ripa1603/_translation/review/align4a-ru-applied.md |    9 +
 books/ripa1603/_translation/review/attrs-b01.md          |  303 +++++
 books/ripa1603/_translation/review/attrs-b02.md          |  241 ++++
 books/ripa1603/_translation/review/attrs-b03.md          |  354 ++++++
 books/ripa1603/_translation/review/attrs-b04.md          |  302 +++++
 books/ripa1603/_translation/review/attrs-b05.md          |  278 +++++
 books/ripa1603/_translation/review/attrs-b06.md          |  300 +++++
 books/ripa1603/_translation/review/attrs-b07.md          |  300 +++++
 books/ripa1603/_translation/review/attrs-b08.md          |  331 +++++
 books/ripa1603/_translation/review/attrs-b09.md          |  217 ++++
 books/ripa1603/_translation/review/attrs-b10.md          |  311 +++++
 books/ripa1603/_translation/review/attrs-b11.md          |   97 ++
 books/ripa1603/_translation/review/attrs-b12.md          |  187 +++
 books/ripa1603/_translation/review/attrs-b13.md          |  229 ++++
 books/ripa1603/_translation/review/attrs-b14.md          |  162 +++
 books/ripa1603/_translation/review/attrs-b15.md          |  276 +++++
 books/ripa1603/_translation/review/attrs-b16.md          |  212 ++++
 books/ripa1603/_translation/review/attrs-b17.md          |  335 ++++++
 books/ripa1603/_translation/review/attrs-b18.md          |  269 +++++
 books/ripa1603/_translation/review/attrs-b19.md          |  238 ++++
 books/ripa1603/_translation/review/attrs-b20.md          |  274 +++++
 books/ripa1603/_translation/review/attrs-b21.md          |  250 ++++
 books/ripa1603/_translation/review/attrs-b22.md          |  143 +++
 books/ripa1603/_translation/review/attrs-cross.md        |  151 +++
 books/ripa1603/_translation/review/attrs-pilot.md        |  310 +++++
 books/ripa1603/_translation/review/attrs-text-fixes.md   |  113 ++
 books/ripa1603/_translation/review/owner4a-fixes.txt     |   58 +
 books/ripa1603/_translation/review/owner4b-fixes.txt     |  222 ++++
 books/ripa1603/_translation/review/owner4b-ru-applied.md |  111 ++
 books/ripa1603/_translation/tools/add_motifs.py          |   48 +
 books/ripa1603/_translation/tools/apply_attrs.py         |   87 ++
 books/ripa1603/_translation/tools/build_attrs.py         |   67 ++
 books/ripa1603/_translation/tools/check_qm.py            |   34 +
 books/ripa1603/_translation/tools/cross_attrs.py         |   45 +
 books/ripa1603/_translation/tools/finish_attrs.sh        |   26 +
 books/ripa1603/_translation/tools/it_fix.py              |   17 +
 books/ripa1603/_translation/tools/post_fix.py            |   10 +-
 books/ripa1603/_translation/tools/prep_attrs.py          |   41 +
 books/ripa1603/_translation/tools/textfix.py             |   61 +
 tools/playwright-check/check_ripa1603.js                 |    8 +-
 … _translation/attrs/: 664 файлов; ru/: 82; en/: 65; fr/: 67 (вместе с этапом 4а)
 934 files changed, 36293 insertions(+), 392 deletions(-)
```

**ripa-1603** (`stage2-texts`): `entries.json`, 1 file changed, 16120 insertions(+), 328 deletions(-).
