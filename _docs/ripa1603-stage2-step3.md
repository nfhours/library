# Рипа 1603, этап 2, шаг 3: отчёт

Дата: 2026-12-21. Сделаны пункты 1–3: гравюры, транскрипция, названия всех 664 статей. Дальше не шёл.

## Что решить владельцу

1. **Названия.** Таблица: [ripa1603-titles.md](ripa1603-titles.md). Сверху 27 спорных среди «та же», 81 «похожая» и 8 замечаний к своим переводам. Важнее всего:
   - r188 Fama: дословно по 1677 это «Молва, как её обычно изображают», хотя у Рипы просто Fama. Короткий вариант: «Молва».
   - r546 Rumore: по 1677 «Смута, или раздор», «раздор» добавил Бодуэн. Короткий вариант: «Смута».
   - r49, r54, r206: фигура та же, но Бодуэн переименовал понятие. Дал свои названия: «Красота», «Ложь», «Недолгое счастье».
2. **Рамки гравюр.** Лист `books/ripa1603/_work/review_engr/crops_fix.jpg` (0066, 0304, 0462); он лежит только на диске, в git не входит.

## 1. Гравюры

- 0409 (PENITENTIA) перенесена с r474 на r475. Туда же перешёл текст под заголовком «PENITENTIA»; у r474 остался только раздел «PENA».
- 0536 перенесена на r552, у r653 гравюры нет.
- Новые рамки: 0304 (r361, Корсика) и 0462 (r549). Рамка 0066 исправлена.
- Итог: 152 гравюры у 149 статей; привязка однозначная у 145, по описанию у 7, сомнительных нет. Остальные 149 файлов гравюр не изменились ни на байт.

## 2. Транскрипция

- **Стыки страниц:** исправлены 60 повторов, каждый сверен со снимком (приложение 1). Попутно убран 61-й, на стыке 0547/0548.
- **0070 и 0280:** пропущенное возвращено.
- **0161:** поставлена пометка `[ГРАВЮРА: без подписи]`.
- **Стихи в две колонки:** просмотрены 153 страницы, порядок строк исправлен в 39 местах на 30 сканах (приложение 2).
- **Найдено по ходу:**
  - возвращены две пропущенные строки: 0131 «Leggiero aprendo, ch'erano sdruscite,» и 0254 «D'Aletto, è di Satan figlia, & herede.»;
  - исправлены чтения на 0131, 0155, 0157, 0192, 0207, 0227, 0229, 0233, 0234;
  - слова, вынесенные в печати за скобкой на соседнюю строку, присоединены к своим стихам (13 сканов);
  - лишние удвоенные буквы вида «cōō» убраны на 8 сканах. По снимкам проверены 0082, 0107, 0182, 0269; **не проверены 0180, 0325, 0401, 0448**.

## 3. Названия

| совпадение с 1677 | статей |
|---|---|
| та же | 292 |
| похожая | 81 |
| нет | 291 |
| всего | 664 |

- **Поля** как у Картари: `fr` – итальянский оригинал, `name_fr` – французский, `ru`, `en`. В `book.json` добавлен тот же флаг `frIsTranslation: true`, обновлена строка `stage`.
- **`title_printed`:** исправлены 19 неверных, заполнен 61 пустой. Поле `title` не менялось.
- **Итальянское название** в 22 случаях отличается от Tavola: опечатки оглавления, запятые, пробелы. Список в конце таблицы.
- **Французский:** свои названия современные, взятые у Бодуэна – в орфографии 1677 года.
- **Одинаковые русские названия у разных статей:** r10/r604, r90/r519, r292/r293, r338/r528, r339/r341, r534/r536.
- **Как сверялось:** большинство пар «та же» – по описанию фигур, часть очевидных – только по началу описания.
- **Как обновлять:** решения лежат в `books/ripa1603/_text/titles_1603.tsv`. После правки запустить `tools/titles.py`, он обновит данные и таблицу; повторный запуск ничего не меняет.

## 4. Проверки

**check.py:** ошибок синтаксиса 0, повторов на стыке 0 (было 23 по его счёту), дублей маргиналий 0. Остаются 75 пометок `[?]`, 12 расхождений печатных номеров и несовпадения кустодов: они были и раньше.

**check_articles.py:**

| проверка | итог |
|---|---|
| статей / пустых | 664 / 0 |
| необъяснённых расхождений со страницами | 0 в обоих слоях |
| объяснённых | 25 надписей на гравюрах, 14 заголовков из колонтитулов |
| вводная и заключительная части | расхождений 0 |
| служебные пометки в тексте | 0 |
| прежние поля, кроме намеренно изменённых | не изменены |
| статей без какого-либо из четырёх названий | 0 |

- Поправки на маргиналии и повторы на стыке из проверки убраны, они больше не нужны.
- Порядок статей расходится со страницами в 3 местах (r108/r109, r241/r242, r340/r341), как и раньше.
- `title_printed` не совпадает с первым заголовком текста у 9 статей: r145, r244, r337, r347, r391, r441, r475, r547, r575. В список на исправление они не входили, кроме r244: там оставлена печатная опечатка «Fragilitd», в тексте для чтения она исправлена.

## 5. Коммиты и ветки

| репозиторий | ветка | коммиты шага 3 |
|---|---|---|
| nfhours/library | `ripa1603-stage2` | `43c092b6` (транскрипция, гравюры), `1e6e6f5f` (названия) и коммит этого отчёта |
| nfhours/ripa-1603 | `stage2-texts` | `7aa23af` (данные) |

main не тронут ни в одном репозитории. `books/iconologie`, `books/cartari`, `app.js`, `app.css`, `index.html`, `library.json`, `motifs.json` и общие `tools/` от `origin/main` не отличаются.

## 6. `git diff --stat origin/main`

Вывод до добавления этого отчёта, за все шаги этапа 2 в этой ветке:

```
 _docs/ripa1603-stage2-articles.md             |  485 ++++++
 _docs/ripa1603-stage2-engravings.md           |  153 ++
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
 books/ripa1603/_text/tools/titles.py          |  134 ++
 116 files changed, 7514 insertions(+), 576 deletions(-)
```


## Приложение 1. Исправленные стыки страниц (60 + 1)

Слово или обрывок слова стояли дважды: в конце страницы и в начале следующей (кустод попал в текст). «Стало» – чем теперь кончается страница; прочерк – лишнее слово убрано целиком.

| скан | было в конце | стало |
|---|---|---|
| 0082 | , & sta | , |
| 0086 | queste | – |
| 0095 | , & diuer- | , |
| 0135 | acerbità | acer- |
| 0139 | reggimento- | reg- |
| 0144 | venti, che | ven- |
| 0152 | segni, | se- |
| 0153 | che | – |
| 0155 | acosta- | ac- |
| 0161 | doue si | do- |
| 0162 | nutritori | nutri- |
| 0164 | mondo, | mon- |
| 0166 | massime | – |
| 0170 | necessa- | – |
| 0173 | sua mo- | – |
| 0174 | sbranate | sbra- |
| 0175 | felicità | – |
| 0176 | che sor- | – |
| 0179 | Dipin- | – |
| 0188 | spettanti | spet- |
| 0195 | ascoso , | as- |
| 0201 | amaranto | ama- |
| 0207 | esser molto | essere |
| 0239 | superbia | super- |
| 0252 | auaritia | aua- |
| 0253 | adoperauano | adope- |
| 0260 | allora | – |
| 0262 | core | – |
| 0263 | cap.8. | – |
| 0264 | mano vna | ma- |
| 0267 | e all'al- | – |
| 0287 | dice esser- | di- |
| 0308 | come | – |
| 0310 | che | – |
| 0314 | conforme à | confor- |
| 0315 | corpo, & | cor- |
| 0321 | benefitio | bene- |
| 0323 | volte in- | vol- |
| 0324 | perche | – |
| 0325 | cicatrici | – |
| 0326 | tenendo | – |
| 0328 | manifestarla | ma- |
| 0344 | nondimeno | nondi- |
| 0367 | ghirlande | ghir- |
| 0381 | più | – |
| 0386 | pensie- | – |
| 0387 | che | – |
| 0414 | nostro | – |
| 0433 | riposare | ripo- |
| 0436 | mano | ma- |
| 0437 | alcuno | al- |
| 0453 | destra | – |
| 0463 | virtuosa- | vir- |
| 0502 | haueua, | ha- |
| 0505 | l'animo | – |
| 0280 | di bel- | – |
| 0285 | chi | – |
| 0295 | fertile, | – |
| 0483 | mente | – |
| 0487 | dipinge | – |
| 0547 | vertice | – (стык с 0548, оборотная часть книги) |

## Приложение 2. Исправленные стихи (39 мест, 30 сканов)

Строки двух колонок были перемешаны. Указаны первая и последняя строки места после исправления.

| скан | строка файла | строк стало | начало | конец |
|---|---|---|---|---|
| 0068 | 8 | 4 | Forma bonū fragile est, quantūq; accedit ad annos | Et riget, amissa, spina, relicta Rosa. |
| 0093 | 5 | 3 | O miseras hominum mentes,& pectora cæca, | Degitur hoc aeui quodcumque est. |
| 0101 | 5 | 4 | Alceam veteres caudam dixere leonis | Felle dolor furias excitat indomitas. |
| 0101 | 8 | 6 | Est humor cholera, qui competit impetuosis | Astutus,gracilis,siccus,croceiq;coloris . |
| 0102 | 5 | 8 | Natura pingues isti sunt , atq;rocantes | Cantus,carnosus,satis audax,atq;benignus. |
| 0104 | 4 | 6 | Phlegma dabit vires modicas,latosq;breuesq; | Est huic sēsus hebes pinguis facie color albus |
| 0105 | 8 | 6 | Restat adhuc tristis choleræ substantia nigra | Non expers fraudis,timidus luteiq;coloris. |
| 0107 | 13 | 6 | *Illi robur, & æs triplex* | Con quel, che segue . |
| 0108 | 8 | 8 | Pria che'l ciel fosse,il mar, la terra, e'l foco | Nel mar,nel foco,e nella terra il cielo. |
| 0131 | 11 | 8 | La conobbe al vestir di color cento | Molti alle spalle,alcuni al petto sciolti. |
| 0131 | 23 | 7 | [ИНИЦИАЛ: I]Ntremuent tubę,ac scisso discordia crine | Sāguineā tremula quatiebat lāpade dextra |
| 0182 | 25 | 3 | Hinc via Tartarei,quę fert Acherontis ad vndas | Aestuat,atque omnē Cocyti eructat arenā. |
| 0192 | 16 | 4 | Nudus Amor vidē,vt ridet placidūq;tuetur? | Scilicet vt terræ iura,det,atque mari. |
| 0205 | 27 | 4 | Gaudet equis,canibusq;et aprici gramine cāpi | Sublimis,cupidusq;et amata relinquere pernix. |
| 0226 | 15 | 4 | Et iam Mygdonijs elata cubilibus alto | Sole rubens . |
| 0227 | 7 | 5 | Donec flammiferum tollētes æquore currum | Mollis erat tellus rorata mane pruina. |
| 0227 | 11 | 5 | Nondū pura dies tremulis vibratur in vndis | Roranti prouectus æquo . |
| 0227 | 15 | 3 | Iā præmit astra dies humilisq;ex equore titā | Sublatum curru pelagus cadit |
| 0229 | 5 | 3 | Iam prono Phætonte sudat Aethon | Interiungit equos meridiana. |
| 0230 | 18 | 3 | Iamque diem ad metas defessis Phæbus olympo. | Paulatim infusa properantem ad littora currum. |
| 0231 | 5 | 3 | Frangebat radios humili iampronus olympo. | Promittebat equis. |
| 0233 | 18 | 3 | Modo nox magis ipsa tacebat. | Cum graue nocturna cœlum subtexitur vmbra. |
| 0233 | 24 | 6 | Nox erat, & placidū carpebant fessa soporem | Cuncta per & terras, & lati stagna profundi condiderat. |
| 0234 | 2 | 6 | Iamq;per emeriti surgens confinia Phœbi | Grata laboratæ referens obliuia vitæ. |
| 0234 | 19 | 9 | Vbi Oceani perfusus lucifer vnda | Quam cœpisse diem. |
| 0237 | 3 | 3 | E tutti gli altri modi erano scarsi | Non fosse humiliato ad incarnarsi. |
| 0239 | 8 | 3 | Pandolfo mio quest'opere son frali | Che fà per fama gl'huomin'immortali. |
| 0243 | 10 | 3 | Sopra al ricco Monton varcando il Mare | Col ignoranza sua si fà portare. |
| 0250 | 6 | 6 | Ama il sargo la capra; e'l Pescatore, | Prende l'amante cieco à proprij danni. |
| 0254 | 8 | 14 | O di colpe, & d'errori albergo, & sede, | Ch'è de vitij il peggior l'essere ingrato. |
| 0263 | 27 | 3 | L'inuidia figliuol mio se stessa macera | Che non gli vale ombra di cerro, ò d'acera . |
| 0263 | 30 | 8 | [ИНИЦИАЛ: P]Allido hà'l volto,il corpo magro,e asciutto, | E sempre all'altrui mal vigila ,e desta. |
| 0266 | 19 | 9 | Che spinge l'huomo à furor empio , e presto | Spesso à vergogna , e à morte tal'hor mena . |
| 0267 | 11 | 4 | Est locus,Hesperiam Graij cognomine dicunt | Italiam dixisse, Ducis de nomine gentem . |
| 0268 | 4 | 3 | Salue cara Deo tellus sanctissima,salue | Tellus nobilibus multum generosior oris . |
| 0269 | 5 | 7 | An mare,quod supra,memorē quodq; alluit infra | Tyrrhenusq;fretis immittitur æstus auernis? |
| 0269 | 16 | 6 | Hæc genus acre virū Marsos,pubēq;Sabellā | Imbellem auertis Romanis arcibus Indum . |
| 0269 | 20 | 4 | Sed neque Medorum syluæ,ditissima terra, | Totaq;turiferis Banchaia pinguis arenis . |
| 0270 | 2 | 6 | Hinc bellator equus campo se se arduus infert: | Bis grauidæ pecudes, bis pomis vtilis arbos. |
