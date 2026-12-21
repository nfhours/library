# Рипа 1603, этап 2, шаг 4а: правила перевода, словарь, пробная партия

Дата: 2026-12-21. Переведены 15 статей (22 тыс. знаков), остальные не тронуты. Поле `text_ru` есть только у этих 15.

## Что решить владельцу

**До массового перевода**

1. **Исправить транскрипцию?** Сверка нашла ошибки в самом итальянском тексте, в том числе искажающие смысл (раздел 4). Самая частая – долгое s, принятое за f: «farà» вместо «sarà». По всей книге «farà / faranno» стоит 124 раза, и примерно в сотне мест по смыслу нужно «sarà / saranno». Предлагаю сначала пройти книгу поиском таких мест со сверкой по снимкам. Сам я `text_it` не менял: этого не было в задании.
2. **Пометы `[?N]` на сайте.** У Картари они превращаются в значок °. Статьи Рипы сайт выводит другим путём, и там читатель увидит «[?1]» прямо в тексте, без пояснения. Нужна доработка сайта, либо пометы оставить только в рабочих файлах. Книга пока «wip», это не срочно.
3. **Оригинал итальянских стихов в переводе.** Сделано по заданию: сначала оригинал, под ним перевод. У Картари в тексте стоит только перевод, а у Рипы оригинал есть и в итальянском тексте статьи. Оставить так или давать в переводе оригинал только для латыни?

**Стиль и термины**

4. **Животные и предметы – со строчной** («медвежья голова», «кадуцей»). У Картари с прописной, но у Рипы прописные в печати случайны.
5. **Предписания – настоящим временем:** «hauerà», «terrà» → «держит», а не «должна держать».
6. **Mondo в руке Вечности (r184):** «держит мир» можно понять как «покой». Оставлено с пометой и пояснением. Вариант: «шар мира», но слова «шар» у Рипы нет.
7. **Fama – «Молва»**, но «вечность славы столь великого государя» (r184), где речь явно о славе.
8. **Pierio Valeriano – «Пьерио Валериано»**, как у Картари; в книге 1677 – «Пиерий».
9. **Talari – «талары»**, как у Картари. Понятнее было бы «крылатые сандалии», но у Рипы они и на голове.

## 1. Названия

r188 Fama – «Молва» / Fame / Renommée; r546 Rumore – «Смута» / Uproar / Tumulte. Внесены в `titles_1603.tsv`, `entries.json` и [таблицу названий](ripa1603-titles.md).

## 2. Правила и словарь

Папка `books/ripa1603/_translation/`:

- **`RULES.md`** – 25 правил на основе правил Картари. Добавлено своё: точность фигуры, заголовки и варианты, цитаты «оригинал + перевод», формат файла, порядок работы.
- **`GLOSSARY.tsv`** – 1382 записи: 1030 взяты у Картари, 352 добавлены для Рипы (авторы, сочинения, медали и императоры, атрибуты, цвета, животные, понятия). Редкие имена, которые встречаются один-два раза, внесены не все: их добавляют по ходу партий.
- **`ru/`** – переводы, **`review/`** – журналы проверки с решением по каждому замечанию.
- **`tools/build_ru.py`** – проверяет перевод и собирает `text_ru`: абзацы 1 к 1, название, оригиналы цитат дословно, число строк стиха, нумерация помет.

## 3. Какие 15 статей и почему

| id | статья | знаков | гравюра | 1677 | зачем взята |
|---|---|---|---|---|---|
| r184 | Вечность | 6523 | да | та же | длинная; 7 вариантов фигуры, медали, надписи, Петрарка |
| r345 | Гнев | 3114 | да | та же | 2 варианта, латинские цитаты, пословица, итальянские стихи |
| r49 | Красота | 3094 | да | похожая | рассуждение, Данте, сонет |
| r136 | Утренние сумерки | 2845 | да | нет | пять итальянских цитат, латинский Анакреонт |
| r249 | Неистовство | 1617 | да | та же | 3 варианта, Вергилий |
| r188 | Молва | 1195 | нет | та же | по заданию; Вергилий итальянскими стихами |
| r191 | Славная молва | 1163 | да | та же | медаль |
| r204 | Счастье | 897 | да | нет | медаль с надписью в заголовке |
| r58 | Каприз | 847 | да | та же | средняя, отвлечённое толкование |
| r242 | Сила любви на море и на суше | 372 | да | та же | латинская эпиграмма Альциато |
| r209 | Твёрдость любви | 214 | да | та же | короткая, девиз |
| r589 | Сущность | 152 | да | та же | короткая, без толкования |
| r546 | Смута | 90 | да | та же | самая короткая с гравюрой |
| r527 | Ярость | 23 | нет | нет | отсылка «Vedi…» |
| r210 | Реки | 7 | нет | нет | общий заголовок раздела |

С гравюрой – 12. Самая длинная превышает 5000 знаков.

## 4. Проверка Opus

Перевод делали три субагента Sonnet, сверку – три отдельных субагента Opus, фраза за фразой. Замечаний **103**, у трёх статей (r210, r527, r546) их нет. Правая и левая рука верны везде, пропущенных фраз нет.

| тип | замечаний |
|---|---|
| стихи | 26 |
| стиль | 24 |
| смысл | 21 |
| ошибка в итальянском тексте | 16 |
| фигура (поза, предмет) | 5 |
| имя, термин | 4 |
| помета | 4 |
| пропуск (надпись или заголовок без перевода) | 3 |

Решения: принято 75, принято в другой редакции 12, отклонено 15, принято к сведению 1. Из отклонённых 14 касаются итальянского текста и ждут решения владельца. При внесении я сделал ещё около 50 мелких правок, они тоже записаны в журналах. После них повторной сверки отдельным агентом не было: я перечитал тексты сам.

**Пять характерных примеров**

| статья | итальянский | было | стало |
|---|---|---|---|
| r191, поза | vn cauallo Pegaseo, che s'erga con i piedi in alto | «поднимается ногами вверх» (то есть вниз головой) | «встаёт на дыбы, подняв ноги» |
| r184, фигура | fino sopra alla testa, doue si vniscono | полукруги «обходят эту женщину вплоть до головы» | «обходят эту женщину и поднимаются выше головы» |
| r184, смысл | quella quiete, che è correlatiua del moto, & senza il quale non si può esso intendere | покой, без которого нельзя понять движение (смысл перевёрнут) | покой, который «без движения не может быть понят» |
| r345, пословица | Fumantem visi nasum ne tetigeris | «Не касайся дымящегося носа» (потерян медведь, ради которого она приведена) | «Не трогай дымящийся нос медведя» |
| r242, стихи | nec quæ cornua flectat habet | «ни того, чем он гнул бы рога» | «ни лука, который он сгибал бы» |

**Ошибки в итальянском тексте этих статей.** Исправления не внесены; перевод сделан по печати или по смыслу.

| статья, абзац | сейчас | должно быть |
|---|---|---|
| r136 [13] | Te, che io pianga | Perche io pianga |
| r136 [12] | beatus; Tercus; olim ?? | beatis; Tereus; olim ? |
| r49 [4] | cresse | eresse |
| r188 [2], [3] | farà; tanti lingue | sarà; tante lingue |
| r58 [2] | faranno | saranno |
| r345 [2] | farà armata | sarà armata |
| r184 [10] | две строки стиха слиты | quando restare / Vidi in vn piè… |
| r345 [4] | visi – опечатка печатника | {visi\|vrsi} |
| r345 [9] | feribus – буква залита краской | foribus |
| r191 [6] | quella delle lingue; del gl'huomini – опечатки печатника | dalle lingue; de gl'huomini |

Места r136 [12] и [13] я проверил по снимкам сам, остальные – по сверке Opus. Отдельно нужно решить, раскрывать ли в слое для чтения титлы (horrẽdo, quāte): сейчас они не раскрыты.

## 5. Расход на всю книгу

Фактический расход пилота и пересчёт по знакам: вся книга – 1 052 тыс. знаков, это в 47,5 раза больше пилота.

| | Sonnet, перевод | Opus, проверка |
|---|---|---|
| пилот: написано токенов | 49 тыс. | 47 тыс. |
| пилот: запись в кэш | 224 тыс. | 271 тыс. |
| пилот: чтение из кэша | 1,30 млн | 1,60 млн |
| **книга: написано токенов** | **2,3 млн** | **2,2 млн** |
| **книга: запись в кэш** | **10,7 млн** | **12,9 млн** |
| **книга: чтение из кэша** | **62 млн** | **76 млн** |

- **Время субагентов:** пилот – 12,7 минуты в сумме, книга – около 10 часов, при трёх параллельных около 3,5 часа.
- **Не вошло:** внесение правок в основной сессии. Его расход я отдельно не измерял, а для книги он заметный: при той же частоте это около 4900 замечаний.
- **Как удешевить:** каждый субагент заново читает правила и ищет по словарю, поэтому кэш растёт с числом субагентов. В пилоте на одного пришлось 5–9 тыс. знаков; при 15–20 тыс. кэш заметно сократится, но качество таких партий надо проверить на первой.
- **Точность:** пилот мал, а статей со стихами в нём больше обычного. Считать это порядком величины.

## 6. Коммиты и `git diff --stat origin/main`

| репозиторий | ветка | коммиты |
|---|---|---|
| nfhours/library | `ripa1603-stage2` | `52e82593` (названия), `24e31d7e` (правила, словарь, пилот) и коммит этого отчёта |
| nfhours/ripa-1603 | `stage2-texts` | `96d3516` (данные) |

main не тронут. `books/iconologie`, `books/cartari`, другие книги, `app.js`, `app.css`, `index.html`, `library.json`, `motifs.json` и общие `tools/` от `origin/main` не отличаются. Ниже – все изменения этапа 2 в ветке, без самого отчёта:

```
 _docs/ripa1603-stage2-articles.md             |  485 ++++++
 _docs/ripa1603-stage2-engravings.md           |  153 ++
 _docs/ripa1603-stage2-step3.md                |  315 ++++
 _docs/ripa1603-titles.md                      |  813 ++++++++++
 books/ripa1603/_crops/crops.json              |   34 +-
 books/ripa1603/_text/ENGRAVINGS.md            |    1 +
 books/ripa1603/_text/PROVENANCE.md            |   11 +
 books/ripa1603/_text/TEXT_diplomatic.md       |  459 +++---
 books/ripa1603/_text/TEXT_reading.md          |  459 +++---
 books/ripa1603/_text/engravings_bind.json     | 1992 +++++++++++++++++++++++++
 books/ripa1603/_text/pages/0027.md            |    4 +-
 books/ripa1603/_text/pages/0068.md            |    6 +-
 books/ripa1603/_text/pages/0070.md            |    3 +-
 books/ripa1603/_text/pages/0080.md            |    2 +-
 books/ripa1603/_text/pages/0082.md            |    4 +-
 books/ripa1603/_text/pages/0083.md            |    4 +-
 books/ripa1603/_text/pages/0086.md            |    2 +-
 books/ripa1603/_text/pages/0093.md            |    3 +-
 books/ripa1603/_text/pages/0095.md            |    2 +-
 books/ripa1603/_text/pages/0101.md            |   15 +-
 books/ripa1603/_text/pages/0102.md            |   12 +-
 books/ripa1603/_text/pages/0104.md            |    9 +-
 books/ripa1603/_text/pages/0105.md            |    9 +-
 books/ripa1603/_text/pages/0107.md            |   13 +-
 books/ripa1603/_text/pages/0108.md            |   12 +-
 books/ripa1603/_text/pages/0131.md            |   22 +-
 books/ripa1603/_text/pages/0135.md            |    2 +-
 books/ripa1603/_text/pages/0139.md            |    2 +-
 books/ripa1603/_text/pages/0144.md            |    2 +-
 books/ripa1603/_text/pages/0147.md            |    8 +-
 books/ripa1603/_text/pages/0152.md            |    2 +-
 books/ripa1603/_text/pages/0153.md            |    2 +-
 books/ripa1603/_text/pages/0155.md            |    2 +-
 books/ripa1603/_text/pages/0157.md            |    4 +-
 books/ripa1603/_text/pages/0158.md            |   12 +-
 books/ripa1603/_text/pages/0161.md            |    3 +-
 books/ripa1603/_text/pages/0162.md            |    2 +-
 books/ripa1603/_text/pages/0164.md            |    2 +-
 books/ripa1603/_text/pages/0166.md            |    2 +-
 books/ripa1603/_text/pages/0170.md            |    2 +-
 books/ripa1603/_text/pages/0173.md            |    2 +-
 books/ripa1603/_text/pages/0174.md            |    2 +-
 books/ripa1603/_text/pages/0175.md            |    2 +-
 books/ripa1603/_text/pages/0176.md            |    2 +-
 books/ripa1603/_text/pages/0179.md            |    2 +-
 books/ripa1603/_text/pages/0180.md            |    2 +-
 books/ripa1603/_text/pages/0182.md            |    5 +-
 books/ripa1603/_text/pages/0188.md            |    2 +-
 books/ripa1603/_text/pages/0192.md            |    6 +-
 books/ripa1603/_text/pages/0195.md            |    2 +-
 books/ripa1603/_text/pages/0201.md            |    2 +-
 books/ripa1603/_text/pages/0205.md            |    5 +-
 books/ripa1603/_text/pages/0207.md            |    2 +-
 books/ripa1603/_text/pages/0209.md            |    4 +-
 books/ripa1603/_text/pages/0226.md            |    6 +-
 books/ripa1603/_text/pages/0227.md            |   15 +-
 books/ripa1603/_text/pages/0229.md            |    5 +-
 books/ripa1603/_text/pages/0230.md            |    5 +-
 books/ripa1603/_text/pages/0231.md            |    3 +-
 books/ripa1603/_text/pages/0233.md            |   13 +-
 books/ripa1603/_text/pages/0234.md            |   21 +-
 books/ripa1603/_text/pages/0237.md            |    3 +-
 books/ripa1603/_text/pages/0239.md            |    5 +-
 books/ripa1603/_text/pages/0243.md            |    5 +-
 books/ripa1603/_text/pages/0250.md            |    9 +-
 books/ripa1603/_text/pages/0252.md            |    2 +-
 books/ripa1603/_text/pages/0253.md            |    2 +-
 books/ripa1603/_text/pages/0254.md            |   19 +-
 books/ripa1603/_text/pages/0260.md            |    2 +-
 books/ripa1603/_text/pages/0262.md            |    2 +-
 books/ripa1603/_text/pages/0263.md            |   17 +-
 books/ripa1603/_text/pages/0264.md            |    2 +-
 books/ripa1603/_text/pages/0266.md            |    4 +-
 books/ripa1603/_text/pages/0267.md            |    8 +-
 books/ripa1603/_text/pages/0268.md            |    3 +-
 books/ripa1603/_text/pages/0269.md            |   26 +-
 books/ripa1603/_text/pages/0270.md            |    9 +-
 books/ripa1603/_text/pages/0280.md            |    4 +-
 books/ripa1603/_text/pages/0285.md            |    1 -
 books/ripa1603/_text/pages/0287.md            |    2 +-
 books/ripa1603/_text/pages/0295.md            |    1 -
 books/ripa1603/_text/pages/0308.md            |    2 +-
 books/ripa1603/_text/pages/0310.md            |    2 +-
 books/ripa1603/_text/pages/0314.md            |    2 +-
 books/ripa1603/_text/pages/0315.md            |    2 +-
 books/ripa1603/_text/pages/0321.md            |    2 +-
 books/ripa1603/_text/pages/0323.md            |    2 +-
 books/ripa1603/_text/pages/0324.md            |    2 +-
 books/ripa1603/_text/pages/0325.md            |    4 +-
 books/ripa1603/_text/pages/0326.md            |    2 +-
 books/ripa1603/_text/pages/0328.md            |    2 +-
 books/ripa1603/_text/pages/0344.md            |    2 +-
 books/ripa1603/_text/pages/0367.md            |    2 +-
 books/ripa1603/_text/pages/0381.md            |    2 +-
 books/ripa1603/_text/pages/0386.md            |    2 +-
 books/ripa1603/_text/pages/0387.md            |    2 +-
 books/ripa1603/_text/pages/0401.md            |    2 +-
 books/ripa1603/_text/pages/0414.md            |    2 +-
 books/ripa1603/_text/pages/0433.md            |    2 +-
 books/ripa1603/_text/pages/0436.md            |    2 +-
 books/ripa1603/_text/pages/0437.md            |    2 +-
 books/ripa1603/_text/pages/0448.md            |    2 +-
 books/ripa1603/_text/pages/0453.md            |    2 +-
 books/ripa1603/_text/pages/0463.md            |    2 +-
 books/ripa1603/_text/pages/0483.md            |    1 -
 books/ripa1603/_text/pages/0487.md            |    1 -
 books/ripa1603/_text/pages/0502.md            |    2 +-
 books/ripa1603/_text/pages/0505.md            |    2 +-
 books/ripa1603/_text/pages/0547.md            |    2 +-
 books/ripa1603/_text/split_log.json           | 1438 ++++++++++++++++++
 books/ripa1603/_text/status.csv               |   12 +-
 books/ripa1603/_text/titles_1603.tsv          |  668 +++++++++
 books/ripa1603/_text/tools/bind.py            |    2 +
 books/ripa1603/_text/tools/bind_engravings.py |  144 ++
 books/ripa1603/_text/tools/check_articles.py  |  215 +++
 books/ripa1603/_text/tools/split_articles.py  |  611 ++++++++
 books/ripa1603/_text/tools/titles.py          |  137 ++
 books/ripa1603/_translation/GLOSSARY.tsv      | 1383 +++++++++++++++++
 books/ripa1603/_translation/RULES.md          |   82 +
 books/ripa1603/_translation/review/r136.md    |   44 +
 books/ripa1603/_translation/review/r184.md    |   43 +
 books/ripa1603/_translation/review/r188.md    |   23 +
 books/ripa1603/_translation/review/r191.md    |   11 +
 books/ripa1603/_translation/review/r204.md    |   14 +
 books/ripa1603/_translation/review/r209.md    |   14 +
 books/ripa1603/_translation/review/r210.md    |    3 +
 books/ripa1603/_translation/review/r242.md    |   18 +
 books/ripa1603/_translation/review/r249.md    |   22 +
 books/ripa1603/_translation/review/r345.md    |   29 +
 books/ripa1603/_translation/review/r49.md     |   30 +
 books/ripa1603/_translation/review/r527.md    |    9 +
 books/ripa1603/_translation/review/r546.md    |    9 +
 books/ripa1603/_translation/review/r58.md     |   18 +
 books/ripa1603/_translation/review/r589.md    |   13 +
 books/ripa1603/_translation/ru/r136.md        |   36 +
 books/ripa1603/_translation/ru/r184.md        |   76 +
 books/ripa1603/_translation/ru/r188.md        |   15 +
 books/ripa1603/_translation/ru/r191.md        |   23 +
 books/ripa1603/_translation/ru/r204.md        |   22 +
 books/ripa1603/_translation/ru/r209.md        |   13 +
 books/ripa1603/_translation/ru/r210.md        |   11 +
 books/ripa1603/_translation/ru/r242.md        |   13 +
 books/ripa1603/_translation/ru/r249.md        |   35 +
 books/ripa1603/_translation/ru/r345.md        |   41 +
 books/ripa1603/_translation/ru/r49.md         |   18 +
 books/ripa1603/_translation/ru/r527.md        |   13 +
 books/ripa1603/_translation/ru/r546.md        |   13 +
 books/ripa1603/_translation/ru/r58.md         |   19 +
 books/ripa1603/_translation/ru/r589.md        |   13 +
 books/ripa1603/_translation/tools/build_ru.py |   99 ++
 150 files changed, 10057 insertions(+), 576 deletions(-)
```
