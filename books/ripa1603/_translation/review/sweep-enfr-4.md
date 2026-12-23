# Сквозная проверка единообразия EN/FR, r448–r616 (b16–b20), проход 4

Проверяющий: Opus. Дата: 2026-12-23.

**Объём.** 166 статей × 2 языка (id из `batches.json` b16–b20: r448–r472, r473–r510, r511–r544, r545–r583, r584–r616). Сравнение — со всеми имеющимися EN/FR-файлами r1–r616 (616 статей, включая пилотные b23).
- Решения проходов 1–3 (`sweep-enfr-1.md` … `-3.md`) и «Решения основной сессии» из `PROMPT_REVIEW_ENFR.md` применены как норма.
- Названия сверены по `_work/enfr/b20/titles.tsv` (одинаков во всех партиях, md5).

**Метод.** Python по телу статьи (абзацы `[N]`, отдельно служебные разделы), с привязкой абзацев к `_work/enfr/bNN/pK/src/<id>.md`: 1210 абзацев, 283 знака §, 78 цитат ¶. Найденное дочитано вручную; смысловая сверка с итальянским не повторялась.

**Правки.** `_work/enfr/sweep4_fixes.txt` — **132 строки (EN 47, FR 85)**.
- Каждое «было» проверено скриптом: при последовательном применении всех правок отрывок встречается в своём файле ровно один раз (`\n` в «стало» раскрывался в перевод строки).
- NBSP во французском — настоящие U+00A0. Номеров `[?N]` в «было» нет.
- Названия статей (строка `#`, `[1] §`) не правлю, только сообщаю (п. 1).

---

## 1. Названия статей и заголовки §

**Строка `#` и `[1] §…`** сравнены с таблицей во всех 332 файлах.
- **Строка `#` FR расходится с таблицей в одном файле** (как r252, r317, r386, r411 ранее): fr/r579 `# r579 Sincerità – Sincérité`, в таблице и в `[1] §` — «Sincerité».
- **Точка в конце `[1] §`** (в таблице её нет) — только FR, 10 файлов: r461 «§Obstination.», r462 «§Oisiveté.», r464, r465, r466, r609 «§Temperance.», r610 «§Tempête, nymphe de l'air.», r611, r612, r614. EN — 0. Убрать механически, как предложено в проходе 3.
- **Остаток печатного заголовка (правило 8)** — r517, r547, r574, r575, r606 (EN и FR). Законно, но формула «автор варианта» расходится с решением прохода 2 («after X» / «d'après X»: r160, r190, r245, r311, r343):
  - r547 `SALVTE DI PAVSANIA` — EN «§Well-Being of Pausanias», FR «§Salut de Pausanias» → по образцу «Well-Being, after Pausanias» / «Salut, d'après Pausanias»;
  - r575 `SILENTIO APPVLEIO` — EN «§Silence according to Apuleius», FR «§Silence d'Apulée» → «Silence, after Apuleius» / «Silence, d'après Apulée».
  - Это `[1] §` — не правлю, сообщаю. Повторный § того же типа (r502 [13]) — правка, см. ниже.
  - r606 «§Supplication. On the medals of Nero» / «Sur les médailles de Néron» — с точкой внутри и прописной; в корпусе «§… on the medal of …» без точки (r109, r170, r296). Сообщаю.
- **Повторные § внутри статьи.** Итальянские заголовки сопоставлены по всему корпусу.
  - **FR r494 «§Piété» ×6** (включая [23] «Piété des enfants») при названии «Pieté» → по таблице, как r370 в проходе 3 (6 правок).
  - **FR r579 [5] «§Sincérité»** → «Sincerité» (1 правка).
  - **Времена года r598–r601:** FR повторные § «Printemps», «Été», «Automne», «Hiver» при названиях «Le Printemps», «L'Esté», «L'Automne», «L'Hyver» → по таблице (4 правки). EN Spring/Summer/Autumn/Winter совпадают с [1]. Если владелец сочтёт, что повторный § может быть короче названия (итальянский «PRIMAVERA.» без артикля), эти 4 правки отклоняются.
  - **Точка в конце повторного §** → правки: FR r462 [9] [12] [14] [17], r463 ×11 (кроме [37]), r466 [6] [8] [12] (18 правок; EN без точки).
  - **r502 [13] «POVERTA' DEL DONI»** — EN «§Poverty, by Doni», FR «§Pauvreté de Doni» → «after Doni» / «d'après Doni» (2 правки).
  - **FR r483 [7] «§Perseverance, comme peinte au Palais…»** → «comme elle est peinte» (как r33, r34, r39, r174, r398).
  - **FR r597 [8] «§Les saisons. Comment elles furent représentées»** → «Comme elles…»: *Come rappresentate* = «как», а не «каким образом» (EN «As represented»).
  - Оставлено: r489 [9] [14] «Pleasure / Plaisir» при названии «Pleasure, or Voluptuousness»; r530 [6], r567 [7], r569 [8] — короче названия, но итальянский заголовок тоже короче («Piacere.», «Rammarico.», «SENSI.», «Seruitù.»).
- **Число абзацев** EN и FR = `src` во всех 332 файлах. Позиции § и число ¶ в каждом абзаце совпадают.
- **Отсылки «Vedi …»** (12 мест) — EN “…”, FR « … » по таблице, кроме **FR r504 « Les huit Béatitudes »** → «Beatitudes» (таблица r48; r406, r464, r493, r570). Правка.
  - Мелочь, не правлю: EN r493, r570 «the third / fourth Beatitude», r464, r504 «the seventh / the first» (FR везде без существительного).

## 2. Имена и названия сочинений

**Способы проверки:**
- (а) Строки словаря типов автор / сочинения / бог / герой / место / народ / медали / астрономия: если итальянская форма есть в абзаце `src`, форма словаря должна быть в EN/FR того же абзаца. 109 промахов, все разобраны. Почти всё — омонимы: Pierio = Pierio Valeriano, Cancro / Capricorno — знаки в r584–r585, Iride = радуга, Amore = любовь, Pane = хлеб, Tasso = барсук, Ruscello = ручей, Inferno = ад, Galli = петухи, Teatri = театры.
- (б) Попарное сходство слов с прописной по корпусу (EN 44 пары, FR 35 пар) — дочитаны.
- (в) Сверка «Новых терминов» r448–r616 со словарём.

**Единообразно:**
- **Pierio Valeriano.** В `src` 13 полных (вкл. r582 «PierioValeriano») и 5 «(il) Pierio». EN/FR одинаково, кроме r489 [10]: EN раскрыл «il Pierio», FR нет → правка FR (раскрытие, как r364, r592).
- **Строка автора после ¶.** Есть в EN и FR одновременно во всех абзацах. 26 пар, все по словарю, кроме **FR r495 «(L'Arioste)»** → «(l'Arioste)» (решение прохода 3).
- **Христос и Писание.**
  - «Christ our Lord» — 16 мест; **EN r568 «as Our Lord Jesus Christ»** → our.
  - FR «le Christ Notre-Seigneur» — 11 мест; отклонения → правки: r460 [11] «Notre Seigneur», r477 «Christ notre Seigneur», r576 «le Christ, notre Seigneur,», r595 «le Christ notre Seigneur». «Dieu notre Seigneur» (r505) — как r378, оставлено.
  - Sacra Scrittura: EN «Holy Scripture» везде; FR «l'Écriture sainte» (r547, r614), но **r451 «des saintes Écritures»**, **r516 «la sainte Écriture»** → правки. r536 «divine Scriptures / divines Écritures» — *diuine scritture*, по смыслу, оставлено.
- **Названия сочинений** — все по словарю: Aeneid / Énéide, Metamorphoses / Métamorphoses, Odyssey, On the Nature of Things / la Nature des choses, On the Nature of the Gods / la Nature des dieux, Politics / Politique, On the Heavens, History of Animals и др. r544 «On the Civil War / la Guerre civile» = *de bello ciuili* (иное печатное название, чем «Farsaglia» в r297) — законно.

**Расхождения (в правках):**
- **EN «St X» — 11 мест** (r462, r472, r531 ×2 вкл. «Новые термины», r536 ×3, r542, r544, r614 ×2 вкл. «Новые термины») → Saint.
- **Фома, «Secunda secundae».** EN r531 «St Thomas, Secunda secundæ, q. 66, art. 8» → «Saint Thomas, Secunda Secundae, question 66, article 8» (как r293, r473). FR r473 и r531 «q. 63, art. 4», «q. 66, art. 8» → «question …, article …» (как EN и FR r460, r536; проход 3 r378). FR r536 «dans la IIa IIae» — форма, нигде больше в корпусе не встречающаяся; *nella 2. della 2. parte* → «dans la seconde partie de la seconde partie», как EN.
- **Медали r515.**
  - FR «« PROVIDENTIA DEORUM »» ×2 → «« Prouidentia Deorum »»: надпись — как напечатано (И4.17), как EN.
  - FR [18] «et « S. C. ».» без перевода → «(« par décret du Sénat »)», как EN и r109, r463.
  - EN «(“By decree of the Senate”)» → строчная, как r109, r463.
- **FR r453 «Métanoïa»** → «Métanoia» (словарь; «Новые термины» r453; r475).
- **Названия сочинений внутри фразы** — со строчным артиклем:
  - EN r472 «book 2 of The Art of Love» → «the Art of Love» (r46, r71, r103, r170, r193, r424);
  - FR r472 «de L'Art d'aimer», r568 «dans Le Soldat fanfaron», «dans Les Troyennes» → l', le, les (корпус: l'Art d'aimer 9, les Troyennes r16, r103).
  - Не правлю: EN r568 «in The Trojan Women» — так же в r16; r103 — «the Trojan Women». В старой части разнобой (r18, r50 «in The Art of Love»).
- **Aurora / Dawn.** EN r592 [11] — проза, олицетворение: «Aurora is dressed…», «called Aurora hope» → Dawn (2 правки по образцу прохода 2, r260). Правки зависят от открытого вопроса 4 прохода 1. EN r449 [7] «call Dawn» — стих Лукреция (рассвет, который зовёт петух), FR «l'Aurore»; по правилу прохода 2 в стихах — Aurora, но здесь не олицетворение. Не правлю, отмечаю.
- **Не правлю, отмечаю:**
  - EN r460 «Новые термины»: «Gio. Goropio = John Goropius», а в тексте и в словаре — «Johannes Goropius Becanus». Строка уже перенесена в словарь в правильной форме.
  - FR r470 «nottola = chouette» при словаре «nottola = chauve-souris» (r137). По тексту (совы Афин на монетах) chouette верно; в словаре у «ciuetta» есть пометка «nottola — сова или летучая мышь, по тексту». Противоречия нет.
  - Старая часть: FR r387 «Saint-Esprit» при 8 «l'Esprit saint».

## 3. Повторяющиеся формулы

**«Кто изображён».** Проверены первые слова всех 281 абзаца после §. Все по таблице И3.9:
- Donna → A woman / Une femme (139, с прилагательными);
- Huomo → A man / Un homme;
- Giouane (муж.) → A young man / Un jeune homme;
- Giouane (жен.) → A girl / Une jeune fille (r463, r494, r497, r528 ×2, r549, r555, r568, r599, r609);
- Giouanetta → A young girl / Une jeune fille;
- Giouinetto → A youth / Un adolescent;
- Fanciullo → A boy / Un jeune garçon;
- Fanciulla → A girl / Une fillette;
- Puttino → An infant / Un petit enfant;
- Verginella → A young maiden / Une jeune vierge;
- Matrona → A matron / Une matrone;
- Vecchio/Vecchia → An old man / Un vieillard, An old woman / Une vieille femme.

**Расхождений нет.** r601 [8] «portaient» — прошедшее время у самого Рипы (*portauano*).

**Изображение.**
- EN: depicted 145, represented 27; painted 20 — щиты, ткань, «as painted in the Palace / on a wall» (r483, r517), стихи. EN «is made» при *si fa* (r463 [26], r489 [16], r496 [4], r502 [11], r596 [5], r611 [10]) — так же в старой части (r65, r109, r129, r131, r144, r309), не трогаю.
- FR: représent- 187. «peint» — только буквальная живопись (щиты r454, r462, r489, r531, r561, r588, r609; r517 роспись).
- **FR формульные «fait / se mettent» при *si fa(nno)* об образе — 3 места** → représenter: r454 [5] «Les oiseaux du cimier se mettent», r489 [16] «on les fait bouclés», r496 [4] «On fait les cheveux». В старой части то же в r226 [3] «on fait les rayons» — не правлю, сообщаю.

**Руки.**
- В `src` сверены все абзацы, где FR «de la (main) droite/gauche» больше, чем *con la / dalla* в итальянском.
- **«de la» при *nella* — 2 места:** r515 [18] «et de la droite une massue», r564 [2] «et de la gauche une pêche» → «dans la». r498, r579 — *la destra tenghi*, *cõ la* — верно.

**Время.**
- **FR r519 [6] «qui aura au cou un collier»** → «qui a» (EN «which has»).
- Прочие будущие — цитаты из Евангелия, стихи, рассуждения.
- EN r600 [7] «a Bacchante will be depicted» — модальное (вариант изображения), оставлено.

**Цвета и термины.**
- turchino 7, azzurro, incarnato, paonazzo 2, verderame 3 → по словарю;
- ghirlanda 29, cimiero 8, acconciatura 13, scettro 11, facella 7, cornucopia 16, ignudo 46 — везде по норме. FR «torche» только в r466 [7] — там *torchio* (восковой факел), верно.
- **cangiante 13:** EN r577 [3] «the changing colour of the dress» при «shot colours» в [2] той же статьи и в 20 местах корпуса → «shot colour».
- **FR r609 [18] «où est peinte un compas»** → «peint» (согласование).

## 4. Типографика

**EN:**
- Британская орфография: color/honor/-ize/toward/judgment — 0 в тексте статей, кроме **r536 «recognizing»** → recognising. Американские формы — только в названиях из таблицы: r532 Candor, r542 Rigor (в тексте той же статьи Rigour), r548 «See “Vigor”», r573 Tranquility, r593 Labors (см. вопрос 2 прохода 1).
- **Прописные:**
  - **Ancients — 10 мест** (r456, r459, r528, r547, r548, r549, r551, r558, r564, r575) → ancients;
  - **Book N — 7 мест** (r463 ×2, r465 ×3, r586, r592) → book;
  - Epistle 5 (r594), Homily 1 (r473), Ode 9 (r601) → строчные, как в старой части. Psalm — с прописной во всём корпусе, не трогаю. Sonnet — в старой части 6 с прописной и 1 строчная, не трогаю;
  - r467 «contempt of the World» (и FR «du Monde») → строчные (как «princes of the world» в проходе 3);
  - r489 [6] «suits Youth and pleasure» → youth.
  - Оставлено: Heaven (r528, r549, r582 — христианское небо, как r126, r162), Hell, Death (r469 — олицетворение рядом с Hell, FR так же), the Philosopher, the Wise Man, Siren (r489, FR «sirène»), Kingdom / City / Republic (r502 [15], FR тоже с прописной).
- Кавычки “ ” и ‘ ’ сбалансированы во всех строках. « » — только в русских пояснениях «Новых терминов» (r478, r531, r532, r553).
- **Типографский ’ — 1 место** (r544, «Новые термины») → '.
- Тире — только « — ». «…» и «...» — 0.

**FR:**
- Прямых кавычек, ’, “ ” вне « » — 0. NBSP перед : ; ! ? и внутри « » в тексте статей — нарушений 0.
- **Пометы без NBSP — 4 строки** (r613, r614, r615, r616, по всей строке) → 4 правки.
- **Лишний пробел перед точкой:** r515 [16] «Dieu » . Et», r522 [5] «racine . Et» → 2 правки.
- **«les Anciens» с прописной — 20 мест в 18 статьях** → строчная (проходы 1–3).
- chap. — 0, chapitre везде.
- Заглавные с акцентом — нарушений 0. Старое написание названий (Pieté, Esperance, Temperance, Poësie, Theologie…) в тексте статей вне § — 0.
- «Ciel» с прописной в 10 статьях (взгляд к небу у молящихся, r460 и др.), EN там «heaven». Так и в старой части (41 место), не трогаю.
- Месяцы с прописной в r598–r601 — олицетворения (фигуры месяцев), верно.

**Пробел перед `[?N]`.** В новой части EN 26 с пробелом / 38 без, FR 29 / 34. В старой части EN 113 / 77, FR 78 / 104. Номера в «было» запрещены, поэтому в правки не включаю. **Предложение:** основная сессия механически заменяет `\s+\[\?(\d+)\]` → `[?\1]` во всех en/fr (только в абзацах `[N]`; в пометах «marked [?1]» и «voir [?1]» — ссылки, их не трогать). Затронет 55 мест в r448–r616 и 191 в r1–r447.

## 5. Цитаты ¶

- Число ¶ = `src` во всех абзацах. Пробела после ¶ нет нигде.
- Строка автора есть в EN и FR одновременно во всех абзацах.
- Знак в конце последней строки перед « / (Автор)» (точка или её нет) — разнобой во всём корпусе (r1–r447: EN 166 с точкой, FR 154), правила нет, не трогаю.

## 6. Пометы и служебные разделы

- Номера `[?N]` в тексте и в пометах совпадают, нумерация сплошная, каждый `[?]` из `src` покрыт. Помет: EN 64, FR 63.
- **EN r498, r499, r500, r501, r510: нет обоих служебных разделов.** Во всех прочих файлах корпуса они есть; FR тех же статей — «нет». → 5 правок: в конец абзаца добавляются `## Сомнительные места / нет / ## Новые термины / нет`.
- Пустые разделы — везде «нет» (EN 110 + 105, FR 116 + 128). «- нет» — 0.
- Пояснения в EN-пометах — по-английски, во FR — по-французски.
- **Русские пояснения в EN-«Новых терминах» — 17 строк в 13 статьях** (r478, r483, r497, r526, r529 ×2, r531, r532, r534 ×3, r547, r549, r550, r552, r553 ×2); во FR — 0. Вопрос 4 прохода 2 открыт.
- «Новые термины» и словарь — расхождения только Goropius и nottola (п. 2), оба безвредны.

## 7. Сводка правок `sweep4_fixes.txt`

| Тип | EN | FR |
|---|---|---|
| Повторные § (Pieté, Sincerité, времена года, точка, after/d'après, «comme elle est peinte», «Comme elles», Beatitudes) | 1 | 33 |
| Формулы: représenter, dans la, настоящее время, shot colour, согласование | 1 | 7 |
| Имена и надписи: Saint, Pierio Valeriano, Métanoia, l'Arioste, Prouidentia, S. C. | 11 | 6 |
| Сочинения и Писание: Art of Love, Soldat, Troyennes, Écriture sainte, Notre-Seigneur, our Lord, question/article, seconde partie, Dawn | 4 | 12 |
| Строчные: ancients/anciens, book, epistle, homily, ode, world/monde, youth | 23 | 21 |
| Орфография: recognising | 1 | — |
| Апостроф, NBSP в пометах, пробел перед точкой | 1 | 6 |
| Пропущенные служебные разделы | 5 | — |
| **Итого** | **47** | **85** |

Правка EN r531 «St Thomas, Secunda secundæ, q. 66, art. 8» — одна строка на три типа (учтена в «Именах»).

**Не включено в правки** (описано выше, решает основная сессия):
- точка в `[1] §` — FR 10 файлов;
- строка `#` FR r579;
- остаток заголовка `[1] §` r547, r575 (after / d'après), r606;
- пробел перед `[?N]` — 55 мест в новой части, механическая замена.

Старая часть, только сообщаю: FR r226 «on fait les rayons» (формула), FR r387 «Saint-Esprit».

---

## Вопросы владельцу

1. **Строка `#` FR r579** («Sincérité» при таблице «Sincerité»). Это тот же вопрос, что о r252, r317 (проход 2) и r386, r411 (проход 3): модернизировать таблицу или привести `#` к ней.
2. **Повторные § времён года (r598–r601).** Итальянский повторный заголовок без артикля («PRIMAVERA.»). По норме «повторный § = название по таблице» предложено «§Le Printemps», «§L'Esté», «§L'Automne», «§L'Hyver». Если повторный § может следовать короткому итальянскому, правки отклоняются, а норму стоит записать в RULES.
3. **Формула «автор варианта» в `[1] §`** r547 («of Pausanias / de Pausanias») и r575 («according to Apuleius / d'Apulée»). По решению прохода 2 — «after X» / «d'après X». Править ли эти `[1] §` (основная сессия, вместе с таблицей остатков)?
4. **Пробел перед `[?N]`.** Задание этого прохода называет нормой «без пробела». Если подтверждаете — механическая замена по всем en/fr (≈ 300 мест, п. 4), лучше одним коммитом после прохода.
5. **Aurora / Dawn** (вопрос 4 прохода 1) — по-прежнему открыт. В этом проходе предложено Dawn в прозе r592 (2 правки); стих r449 оставлен «Dawn» (не олицетворение).
6. Открытые вопросы прошлых проходов касаются и этой части:
   - американская орфография EN-названий в таблице (Candor, Rigor, Vigor, Tranquility, Labors);
   - точка в `[1] §` (FR 10 файлов здесь);
   - язык пояснений в EN-«Новых терминах» (17 строк по-русски).
