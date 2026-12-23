# Сквозная проверка единообразия EN/FR, b21–b23 (r617–r662 и 15 пилотных), проход 5

Проверяющий: Opus. Дата: 2026-12-23.

**Объём.** 63 статьи × 2 языка (id из `batches.json`):
- b21: r617–r646, включая r624a, r624b;
- b22: r647–r662;
- b23 (пилотные): r49, r58, r136, r184, r188, r191, r204, r209, r210, r242, r249, r345, r527, r546, r589.

Сравнение шло со всем корпусом r1–r664 (664 статьи).
- Нормой служат решения проходов 1–4 (`sweep-enfr-1.md` … `-4.md`) и «Решения основной сессии» из `PROMPT_REVIEW_ENFR.md`. Правки проходов 1–4 уже внесены в файлы (проверено выборочно: r531, r494).
- Названия сверены по `_work/enfr/b22/titles.tsv`. Он одинаков в b20–b23 (md5).

**Метод.** Python по телу статьи (абзацы `[N]`, отдельно служебные разделы), с привязкой абзацев к `_work/enfr/bNN/pK/src/<id>.md`: 493 абзаца, 117 знаков §, 39 цитат ¶. Найденное дочитано вручную. Смысловая сверка с итальянским не повторялась.

**Правки.** `_work/enfr/sweep5_fixes.txt` — **46 строк (EN 34, FR 12)**.
- Каждое «было» проверено скриптом: при последовательном применении всех правок отрывок встречается в своём файле ровно один раз.
- NBSP во французском — настоящие U+00A0. Номеров `[?N]` в «было» нет.
- Названия статей (строка `#`, `[1] §`) не правлю, только сообщаю (п. 1).

---

## 1. Названия статей и заголовки §

**Строка `#` и `[1] §…`** сравнены с таблицей во всех 126 файлах.
- **Строка `#` расходится с таблицей в трёх файлах** (как r252, r317, r386, r411, r579 раньше):
  - fr/r638 `# r638 Verità – Vérité`, в таблице и в `[1] §` — «Verité»;
  - fr/r652 `# r652 Vita inquieta – Vie inquiète`, в таблице и в `[1] §` — «Vie inquiete»;
  - **en/r649** `# r649 Vita attiva – Active Life` — расходится итальянское название: в таблице, в `src` и во fr/r649 стоит «Vita attiua».
- **Точки в конце `[1] §`** нет нигде (EN 0, FR 0).
- **Остаток печатного заголовка (правило 8)** — r191, r204 (EN и FR). Это законно.
  - r204: EN «§Felicity on the medal of Julia Mamaea with this inscription», FR «…de Julia Mammaea, avec cette inscription» — во FR есть запятая перед «avec», в EN её нет. Мелочь, не правлю. Mamaea / Mammaea — так в словаре (разные колонки), как r197.
- **Повторные § внутри статьи.** Итальянские заголовки сопоставлены по всему корпусу.
  - **FR r638 «§Vérité» ×4** ([14] [18] [20] [23]) при названии «Verité» → по таблице, как r370 и r494 в проходах 3–4 (4 правки).
  - **FR r654 [18] «§Victoire de la médaille de Titus»** → «sur la médaille» (*della Medaglia*). Так в [35] той же статьи, в r184 [15] [29] и во всём корпусе; EN «on the medal of Titus» (1 правка).
  - **FR r654 [24], r655 [5] «telle que la représentaient…»** — абзац-подзаголовок начинается со строчной. EN здесь пишет «As depicted by…», FR r645 [2] — «Telle qu'elle…». Строчная в начале абзаца встречается в корпусе только там, где продолжается фраза (r170, r237, r494, r634 [2]) → «Telle» (2 правки).
  - Оставлено: r632 [5] «§Aeolus / §Éole» короче названия («Aeolus, King of the Winds»), но итальянский тоже короче («EOLO»), как r530, r567 в проходе 4. Повторные § r184 «Eternité», r249 «Fureur», r345 «Ire», r645 «Vertu Heroïque», r660, r662 идут по таблице.
- **Число абзацев** EN и FR = `src` во всех 126 файлах. Позиции § и число ¶ в каждом абзаце совпадают.
- **Отсылки «Vedi …»** (r527, r624 [11], r624b, r653, r659) — EN “…”, FR « … » точно по таблице (Fury / Fureur, Security / Seureté, Grief at Another's Good / Dépit du bien d'autrui, Wickedness, or Vice / Scélératesse, ou vice, Habituation / Accoustumance). Остальные «vedi» отсылают к авторам: Erizzo в r184 и r191, Pierio в r345.

## 2. Имена и названия сочинений

**Способы проверки:**
- (а) Строки словаря всех типов имён, мест, сочинений, медалей, цветов и терминов: если итальянская форма есть в абзаце `src`, форма словаря должна быть в EN/FR того же абзаца. Промахов — 60 по именам и 147 по терминам, все разобраны. Почти всё — омонимы:
  - Pierio = Pierio Valeriano;
  - Scorpione — животное;
  - ancora = «якорь / ещё»;
  - corona = «корона», а не «чётки»;
  - celata = «скрытая»;
  - breue = «краткий»;
  - Cigno = лебедь;
  - Leuante = восток;
  - Francesi = французы;
  - Maria — Мария, сестра Марфы.
- (б) Все слова с прописной внутри фразы в EN и FR дочитаны.
- (в) «Новые термины» сверены со словарём.

**Единообразно:**
- **Pierio Valeriano.** В `src` 3 полных, 1 «Pier. Valer.» и 3 «(il) Pierio». EN и FR одинаковы во всех 7 местах: «Pier. Valer.» и r639 «il Pierio» раскрыты, r630, r645, r345 [4] — «Pierio».
- **Строка автора после ¶.** Формы по словарю: Virgil / Virgile, Ovid / Ovide, Alciato / Alciat, Petrarch / Pétrarque, Horace, Claudian / Claudien, Statius / Stace, Martial, Catullus / Catulle, Boccaccio / Boccace, Dante, Anacreon / Anacréon, Ariosto, Giulio Camillo, Filippo Alberti. Расхождения — см. правки.
- **Христос.**
  - EN «Christ our Lord» (r622, r638 ×2); FR «le Christ Notre-Seigneur» (r622, r638 ×2, r646).
  - «Christ our Saviour / le Christ notre Sauveur» (r649, *Saluator nostro*) — как r475.
  - «Christ the Saviour / le Christ Sauveur» (r662, *Christo Saluatore*) — дословно, оставлено.
- **Писание:** Holy Scripture / l'Écriture sainte (r646).
- **Saint:** EN «Saint James», «Saint Martha»; FR «saint Jacques», «sainte Marthe», «saint Elme».
- **Названия сочинений** — по словарю:
  - Aeneid / Énéide; Metamorphoses / Métamorphoses; Genealogy of the Gods / Généalogie des dieux; Hieroglyphica / Hiéroglyphiques; Thebaid / Thébaïde; Georgics / Géorgiques; Epigrams / Épigrammes;
  - Tristia / Tristes; Imagines / Images (r634); Poetics / Poétique (Аристотель, r623); Histories / Histoires (Diodorus); Phoenissae / les Phéniciennes; Triumphs / Triomphes; Paradise / Paradis.

**Расхождения (в правках):**
- **EN «St. Elmo» — 3 места в r624** (текст [9] и «Новые термины») → «Saint Elmo»: EN пишет «Saint X», и точка у «St.» американская; FR «saint Elme». Исключение прохода 3 «St George's mushrooms» — устойчивое английское название гриба. «Light of St Elmo» таким названием не является.
- **EN r646 [30] «Christ Our Lord»** → our.
- **EN r632 [3] «the poets call him King of the Winds»** → строчные, как [8] той же статьи и FR «roi des vents» в обоих местах.
- **Силий Италик, *Guerra Cartaginese*:** EN r646 «the Punica» → «the Punic War», как r350 ×3 (*de bello Punico*) и FR «la Guerre punique» везде. Строка словаря «Guerra Cartaginese = Punica / La Guerre punique» помечена «как в r350», но в r350 стоит Punic War. Нужна правка словаря, см. вопрос 3. Если владелец предпочтёт «Punica», правка отклоняется, а r350 ×3 правится в обратную сторону.
- **FR r645 [25] «du signe du lion»** → «Lion». Это знак зодиака: EN той же фразы «the sign of the Lion», FR r399 «le signe du Lion», и все знаки во FR корпуса с прописной (Bélier, Verseau, Capricorne…).
- **Строка автора:**
  - **EN, пилотные r49, r136, r184 — 9 мест без « / »:** «… woes. (Dante)» вместо «… woes. / (Dante)». Это r49 [2], r136 [6] [7] [8] [10] [12] [13], r184 [3] [10]. Во FR тех же абзацев « / » есть, как и во всём корпусе (И4.16) → 9 правок.
  - **EN r188 [3] нет строки автора**, во FR есть «/ (Virgile)». Автор назван в [2] («Virgil described her … ¶…/ (Virgil)»), [3] начинается словами «And a little later he adds» — случай как r180 [7] и r181 [4] (проход 2) → добавить «/ (Virgil)».
  - **FR r136 [7] «(L'Arioste)»** → «(l'Arioste)» (проходы 3–4).
- **FR r655 [3] «(« Par décret du Sénat »)»** → строчная, как r109, r184, r463, r515 и EN (решение прохода 4).

**Не правлю, отмечаю:**
- **Aurora / Dawn** (вопрос 4 прохода 1 открыт):
  - r631 [3], стих Овидия *verso l'Aurora* (= восток): EN «towards the Dawn» с прописной, FR «vers l'Aurore»;
  - r637 [5], стих Петрарки *ver l'aurora*: EN «towards the dawn», FR «l'aurore» — оба строчные;
  - r136 [7], стих Ариосто: «Aurora» олицетворена, FR «l'Aurore».

  По правилу прохода 2 (в стихах — Aurora) r631 [3] следовало бы писать «towards Aurora». Но там речь о стороне света, а не о богине — тот же случай, что r449 в проходе 4. Оставлено до решения владельца.
- **Zephyr / Zephyrus.** Словарь (cartari) даёт Zephyrus. Текст r634 [4] и стихи r399 — «Zephyr», как в названии r634 «Favonius, or Zephyr»; r180, r423, r636 — «Zephyrus». Текст r634 следует названию, не трогаю.
- **r637 [5] «the Breeze»** (стих Петрарки, *l'Aura* — игра с именем Лауры) — в EN с прописной, во FR «la brise» строчными. Это не формула, не правлю.
- **r637 [6]** «Et nel Sonetto 162» — строки автора нет ни в EN, ни во FR. Петрарка назван в [5]. По образцу r180 и r181 (проход 2) можно добавить «/ (Petrarch)» / «/ (Pétrarque)». Языки между собой согласованы, поэтому в правки не включаю.
- **r136 [12]–[13]** (Анакреонт): EN берёт заглавие «“To the Swallow.”» и начало [13] «“Do you snatch Bathyllus from me?”» в кавычки, FR — без кавычек, [13] со строчной («m'enlèves-tu Bathylle ?»). Это продолжение стиха вне ¶. Оформление разное, смысл тот же.
- **r136 [10]** *nel cap. 23. del Paradiso*: EN «chapter 23 of Paradise» (дословно), FR «chant 23 du Paradis». Сама ссылка Рипы ошибочна (стих — Purgatorio IX). Не трогаю.

## 3. Повторяющиеся формулы

**«Кто изображён».** Проверены первые слова всех 117 абзацев после §. Все по таблице И3.9:
- Donna → A woman / Une femme (с прилагательными);
- Donna giouane → A young woman / Une jeune femme (r656 [11], r184 [27], r345 [2]);
- Huomo → A man / Un homme;
- Vecchio / Vecchia → An old man / Un vieillard, An old woman / Une vieille femme;
- Giouane (муж.) → A young man / Un jeune homme (r634);
- Giouane (жен.) → A girl / Une jeune fille (r643, r646 [26], r656);
- Giouanetta → A young girl / Une jeune fille (r626, r638 [24], r643 ×2, r646 [20]);
- Giouinetto → A youth / Un adolescent (r58);
- Fanciullo → A boy / Un jeune garçon (r136, r242);
- Fanciulla → A girl / Une fillette (r637, r638 [19]).

«Si dipinge donna» (r620 [2], r654 [10]) → «A woman is depicted» / «On représente une femme», как в корпусе (2 таких места в старой части). **Расхождений нет.**

**Изображение.**
- EN: depicted 63, represented 18. «Painted» — только буквальная живопись (r626 лицо, накрашенное косметикой; r654 [16] знамёна). «Is made» при *si fa* (r645 [6], r654 [13], r184 [21]) — как в старой части, не трогаю.
- FR: représent- 84. «peint» — только буквальная живопись (r647 щит, r654 [16] знамёна); r249 [9] «le même poète l'a dépeinte» — автор-описатель, по правилу прохода 2. Формульных «on la peint / on la fait» — **0**.
- Старая часть, только сообщаю: формульные «on la (le) fait» при *si fa* остались в r63, r129, r138 ×2, r170, r197, r211, r226 (последнее уже отмечено в проходе 4).

**Руки.**
- В `src` сверены все абзацы, где FR «de la (main) droite/gauche» или «de l'autre» больше, чем *con la / dalla* в итальянском.
- **«de la» при *nella* — 2 места:** r646 [26] «tient de la main droite une lance» (*nella destra mano tenghi*), r654 [13] «et de la gauche une palme» (*nella sinistra*) → «dans la». Вторая рука в тех же фразах (*con la*) — «de la», верно.
- r630 [8], r635 [2], r654 [36], r136 [3] — «de l'autre main / de l'autre côté» при *dall'altra*: верно.

**Время.** Будущего в описаниях фигур нет. «They will denote» / «elles désigneront» в r622 [8] — у самого Рипы (*noteranno*); r49 [3] «She should therefore be depicted» / «On la représentera donc» — формула И3.11.

**Цвета и термины.**
- berrettino (r620) → grey / gris; giallolino → yellow / jaune; cangiante → shot colours / vêtue de changeant (словарь); azzurro celeste (r184) → «sky-blue azure» / «azur céleste».
- ghirlanda, hasta, cimiero, acconciatura, scettro, cornucopia, facella (torch / flambeau) — везде по норме. FR «torche» только в r249 (*face, torchio*) — не *facella*.
- **ignudo — 4 правки EN:**
  - *spada ignuda* — EN r619 [2] и [7] «drawn sword» → «bare sword» (22 места корпуса; решение прохода 2 для r231, r239);
  - *pugnale ignudo* — r623 [2], r630 [2] «drawn dagger» → «bare dagger», как r125, r147, r336.

  FR везде «épée nue / poignard nu». Старая часть, только сообщаю: r424 ×2 «drawn dagger», r505 и r588 «naked sword».
- **«in atto di».** EN везде «in the act of». FR по всему корпусу разнобой: «en acte de» 26, «dans l'attitude de» 24, «en train de» 20, «en attitude de» 6. Нормы нет, не трогаю.

## 4. Типографика

**EN:**
- **Британская орфография.** В тексте статей colour, valour, vigour, defence, offence, marvellous, practice, -ise — американских форм 0. Американские формы только в названиях из таблицы: r624 Tranquility (в тексте той же статьи tranquillity), r625 Valor (в тексте valour), r640 «Vigilance in Defense and Attack». См. вопрос 6.
- **Прописные:**
  - **Book N — 4 места в r345** ([4] [9] [11] [12]) → book;
  - **r654 [14] «for the benefit of the Fatherland»** → fatherland: в корпусе строчных 6, FR «patrie». Старая часть, только сообщаю: r275, r412 «the Fatherland»;
  - Ancients 0, Chapter 0, toward 0, judgment 0;
  - Sonnet (r637, r345) — с прописной, как решено в проходе 4;
  - оставлены: Heaven в r650 [6] [8] (FR «Ciel», христианское небо, как r528, r549), Sun / Moon (r651, FR так же), Tragedy (r623, олицетворение статьи, FR так же), the Way, the Truth and the Life (Евангелие), Lamb, Angels (FR Agneau, Anges), Clerk of the Chamber (r184 [19], FR «clerc de la Chambre») — мелочь.
- **Кавычки.** “ ” сбалансированы во всех строках; « » и прямых " — 0.
- **Типографский ’ — 9 мест:** r634 и r636 в «Новых терминах», r635, r645 ×5, r646 → ' (9 правок). Во всём остальном корпусе ’ остался только как вложенная кавычка ‘…’ (r289, r410).
- Тире — только « — ». «…» — только в пометах-цитатах.

**FR:**
- Прямых кавычек, ’, “ ” — 0. NBSP перед `: ; ! ?` и внутри « » — нарушений 0, включая пометы и «Новые термины».
- «les Anciens» с прописной — 0; chap. — 0; «Notre Seigneur» без дефиса — 0.
- Заглавные с акцентом — нарушений 0. Старое написание (Verité, Heroïque, inquiete, Vsure, Zele, Eternité, Seureté, Accoustumance) — только в `#`, `§` и отсылках «Voir», по таблице.
- «Ciel» с прописной в r650 ×2, r49 (стихи), r184 [21]. EN там heaven(s): r650 «Heaven», r184 «the heavens». Как в старой части, не трогаю.
- Старая часть, только сообщаю: fr/r1, помета [?1] — «chap.»; fr/r457 «Notre Sauveur» при «notre Sauveur» в r475, r649.

**Пробел перед `[?N]`** не трогаю (решается механически отдельно).

## 5. Цитаты ¶

- Число ¶ = `src` во всех абзацах. Пробела после ¶ нет нигде.
- Число строк стиха EN = FR = итальянскому во всех 39 цитатах.
- Строка автора — см. п. 2: 9 пропущенных « / » в EN пилотных статей и 1 пропущенная строка (r188 [3]). Без автора в обоих языках:
  - r621 [8] — Апокалипсис;
  - r645 [6] — надпись на мраморе;
  - r49 [4] — стих без автора у Рипы;
  - r345 [13] — «dicesi»;
  - r637 [6] — см. п. 2.

## 6. Пометы и служебные разделы

- Во всех 126 файлах ровно по одному разделу `## Сомнительные места` и `## Новые термины`, ни одного пустого. «- нет» — 0. Пустые разделы — «нет» (EN 38 + 42, FR 37 + 46).
- Номера `[?N]` в тексте и в пометах совпадают, нумерация сплошная. В `src` этих статей `[?]` нет. Помет: EN 35, FR 35. Пояснения в EN-пометах по-английски, во FR — по-французски.
- Число помет в EN и FR одной статьи расходится в r634 (2 / 1), r646 (3 / 2), r650 (0 / 1), r656 (2 / 3). Это решения переводчиков о неясных местах, а не вопрос единообразия; при смысловой сверке их можно выровнять.
- **Русские пояснения в EN-«Новых терминах» — 7 строк:** r617, r626, r627, r628, r629, r630, r647; во FR — 0. Вопрос 4 прохода 2 по-прежнему открыт.
- Без третьего поля: EN r345 «Prouerbio = proverb». FR r184 «armata = armée ; armatura = armure» — две пары в одной строке. На сборку не влияет.
- «Новые термины» и словарь: противоречий нет, кроме Punica (п. 2). Glossary Geta / Géta — две строки словаря расходятся (r444 «Geta», «Antonino Geta» = Antonin Géta); текст r645 «Geta» соответствует строке r444.

## 7. Сводка правок `sweep5_fixes.txt`

| Тип | EN | FR |
|---|---|---|
| Повторные § (Verité, «sur la médaille», «Telle que») | — | 7 |
| Руки: dans la | — | 2 |
| Имена: Saint Elmo, our Lord, king of the winds, Lion | 5 | 1 |
| Сочинения: Punic War | 1 | — |
| Строка автора: « / », (Virgil), (l'Arioste) | 10 | 1 |
| Надписи: par décret du Sénat | — | 1 |
| Формулы: bare sword / bare dagger | 4 | — |
| Строчные: book, fatherland | 5 | — |
| Апостроф ' | 9 | — |
| **Итого** | **34** | **12** |

**Не включено в правки** (описано выше, решает основная сессия):
- строка `#`: FR r638, r652, EN r649;
- запятая в `[1] §` FR r204;
- r637 [6] — строка автора в обоих языках (по желанию);
- Aurora / Dawn в стихах r631 [3].

Старая часть, только сообщаю:
- EN: r424 ×2 «drawn dagger», r505 и r588 «naked sword», r275 и r412 «the Fatherland», r327 «toward God» (в тексте);
- FR: формульные «on la (le) fait» в r63, r129, r138 ×2, r170, r197, r211, r226; r1 «chap.» в помете; r457 «Notre Sauveur».

---

## Вопросы владельцу

1. **Строка `#`**:
   - FR r638 («Vérité» при таблице «Verité») и FR r652 («Vie inquiète» при таблице «Vie inquiete») — тот же вопрос, что о r252, r317, r386, r411, r579;
   - EN r649 — расходится итальянская часть («Vita attiva» при «Vita attiua» в таблице и в `src`). Это, видимо, опечатка, её надо привести к таблице.
2. **Aurora / Dawn** (вопрос 4 прохода 1) — по-прежнему открыт.
   - В этой части только стихи: r631 [3] EN «towards the Dawn» (сторона света, с прописной), r637 [5] «towards the dawn», r136 [7] «Aurora».
   - Если решение — «Aurora в стихах всегда», то r631 [3] → «towards Aurora».
   - Если «Dawn, кроме олицетворения богини», всё остаётся как есть.
3. **Словарь: «Guerra Cartaginese = Punica».** Строка ссылается на r350, но в r350 (*de bello Punico*) EN трижды «the Punic War», FR везде «la Guerre punique».
   - Предлагаю en-колонку → «Punic War» (правка r646 уже в файле).
   - Если нужно «Punica», правка r646 отклоняется, а r350 ×3 правится на «the Punica».
4. **r637 [6]** (сонет 162 Петрарки, автор назван в [5]): добавить ли строку автора «/ (Petrarch)» / «/ (Pétrarque)» по образцу r180, r181? Сейчас её нет в обоих языках.
5. **FR «in atto di»** — четыре формы по корпусу («en acte de», «dans l'attitude de», «en train de», «en attitude de»), EN везде «in the act of». Нужна ли единая форма? Если да — это отдельный механический проход по ≈ 75 местам с проверкой глаголом.
6. Открытые вопросы прошлых проходов касаются и этой части:
   - американская орфография EN-названий в таблице: r624 Tranquility, r625 Valor, r640 Defense (в тексте тех же статей tranquillity, valour);
   - язык пояснений в EN-«Новых терминах» (7 строк по-русски);
   - stocco — в этой части не встречается.
