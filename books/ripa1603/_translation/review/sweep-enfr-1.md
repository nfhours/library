# Сквозная проверка единообразия EN/FR, r1–r170 (b01–b05), проход 1

Проверяющий: Opus. Дата: 2026-12-22.
Объём: 167 статей × 2 языка (r49, r58, r136 в партиях отсутствуют). В `en/` и `fr/` уже лежат файлы r171–r202 (b06 в работе). Все счёты ниже сделаны только по 167 id из `batches.json` b01–b05.
Метод: скрипты Python по телу статьи (без строки `#` и без служебных разделов, если не сказано иное), с параграфной привязкой к `_work/enfr/bNN/pK/src/<id>.md`. Сомнительные места дочитаны вручную.
Правки: `_work/enfr/sweep1_fixes.txt` — **65 строк (EN 39, FR 26)**. Каждое «было» проверено скриптом: в своём файле встречается ровно один раз, NBSP во французском настоящие.

---

## 1. Названия статей и заголовки §

- **Строка `#` и `[1] §…`** сравнены с `_work/enfr/b01/titles.tsv` (во всех партиях он одинаковый). Колонка english для EN, français для FR, итальянское название — колонка italiano.
  - Расхождений нет: 334 из 334 файлов.
  - В 7 статьях есть остаток печатного заголовка по правилу 8: r47, r48, r52, r103–r106. Это законно.
  - r52 EN «§Blame, vicious» (FR «§Blâme vicieux», RU «§Хула порочная») — по форме допустимо, оставлено.
- **Повторные § внутри статьи.** Одинаковый итальянский заголовок везде переведён одинаково, во всех статьях. Расхождений нет.
- **Число абзацев** EN и FR = `src` во всех 334 файлах. Позиции абзацев с `§` совпадают.
- **Отсылки «Vedi …».** В r1–r170 одна такая отсылка: r109 [16] «Vedi Sebastiano Erizzo», это автор, а не статья.
  - FR: перед «Voir» пропущена точка → правка.
  - Отсылка на статью в помете r109 [?1] верна: EN “Concord of the Ancients”, FR « Concorde des Anciens » = titles r111.

## 2. Имена и названия сочинений

**Способы проверки:**
- (а) Для строк словаря типов «автор / авторы / сочинения / бог / герой / место / народ / …» проверено: если итальянская форма есть в `src`, то в EN/FR должна быть форма из словаря. Найдено 243 «отсутствия», все разобраны вручную. Почти всё — омонимы: Amore = «любовь», Pane = «хлеб», Pierio = Pierio Valeriano, а не Pierus; Imagine = «образ»; Morali = «нравственные» и т. п.
- (б) Поиск итальянских форм, оставшихся в EN/FR без перевода. Нашлись только законные: Pluto-бог, Cesare Caporali, Isidoro Ruberti, «Jupiter (Gioue)» в этимологии.
- (в) Попарное сходство всех слов с прописной: не нашлось ни одного варианта написания одного имени.
- (г) Счёт ключевых авторов по вариантам.

**Единообразно:**
- Pierio Valeriano: EN 22+2, FR 22+2, как в итальянском.
- Без вариантов: Pliny/Pline, Ovid/Ovide, Boccaccio/Boccace, Petrarch/Pétrarque, Natale Conti, Horapollo/Horapollon, Phornutus, Martianus Capella, Alciato, Giraldi, Gellius/Aulu-Gelle.
- Cicero/Cicéron. «Marcus Tullius» r61 — по оригиналу.
- Названия сочинений:

  | EN | FR | Мест (EN / FR) |
  |---|---|---|
  | Genealogy of the Gods | Généalogie des dieux | 11 / 12 |
  | Metamorphoses | Métamorphoses | 7 / 8 |
  | Hieroglyphica | Hiéroglyphiques | 5 / 6 |
  | Aeneid | Énéide | 4 |
  | Art of Love | Art d'aimer | 4 |
  | Letters from Pontus | Pontiques | — |
  | Inferno | Enfer | — |
  | On Temperament | Tempérament | — |

  Расхождение в «Hieroglyphica» 5/6 — только из-за «Book 44» в r28.
- FR «saint X» строчными везде; «Saint» только в начале фразы.

**Расхождения (в правках):**
- EN «St X» — 10 мест в r35, r41, r42 (3), r101, r119, r126, r159 (2). «Saint X» — 33 места, и словарь даёт S. Agostino = Saint Augustine и т. п. → везде Saint.
- EN r42 «in the Morals» → «Moralia» (решение основной сессии; r12 и r90 уже Moralia).
- EN/FR r42 «second book of Stilicho / de Stilicon» → In Praise of Stilicho / l'Éloge de Stilicon, как в r16 и в словаре (Stilicon. laudem).
- EN r18 «book 3 of Letters from Pontus» → «of the Letters from Pontus», как в r96.
- FR «Notre Seigneur» без дефиса — 4 места (r89 ×2, r145, r157); «Notre-Seigneur» — 10 мест → дефис. В r89 [9] вдобавок «et Christ …» без артикля → «et le Christ».

## 3. Повторяющиеся формулы

**«Кто изображён».** Проверены первые слова всех 186 абзацев, идущих за `§`.
- Все соответствуют таблице И3.9, с учётом прилагательных («A graceful woman», «Un vieillard maigre»): Donna → A woman / Une femme, Huomo → A man / Un homme, Giouanetto → A youth / Un adolescent, Giouane (жен.) → A girl / Une jeune fille, Fanciullo → A boy / Un jeune garçon, Fanciulla → A girl / Une fillette, Vecchio(a) → An old man / Un vieillard, An old woman / Une vieille femme, Matrona → A matron / Une matrone.
- Вне таблицы:
  - Giouanetta → A young girl / Une jeune fille — 5 мест, единообразно;
  - Verginella → A young maiden / Une jeune vierge (r4) — так в словаре.
- Расхождений нет.

**«vestita di…».** В `src` 98 вхождений в абзацах фигур; EN «dressed» — 92, FR «vêtu-» — 97.
- Остальное — законные отклонения: «ill-clad» (mal vestita, r88), «il vestito» = «одежда» (r45, r53, r157), стих r60.
- EN «clothed» — одно место (r42 [7], «clothed in rags»), допустимо.

**Изображение (si dipinge / si rappresenta).**
- EN: «is depicted» 134, «is represented» 30. «Painted» (6) — только о буквально нарисованном: на щите (r33, r55, r103, r138), на ткани (r12), r68 «usually painted». **EN единообразен.**
- FR — **массовое расхождение**, см. вопрос владельцу 1:
  - формы с «peindre» — 65 (on la/le peint, on peint, est peinte, se peint);
  - формы с «représenter» — 76.
- Модальные «si potrà / si deue» единообразны: EN should/may/can be depicted, FR on pourra / on doit.

**Руки.**
- EN: «in her/his right hand» — 84+, «in her/his left (hand)» — 61. «with her/his right/left» — 43, и всё это там, где в итальянском con la destra/sinistra или где речь о жесте.
- FR: «dans la (main) droite/gauche» — 111, «de la (main) droite/gauche» — 68. «De la» практически везде соответствует итальянскому *con la destra*. Это законное различение: держит в руке / делает рукой.
- Исключения, где «de la» стоит при *nella*: r152 [2] (×2) и r153 [2] → правки на «dans la».

**Время.** Описание фигуры в настоящем времени. EN «will / should / let» в описаниях фигур встречаются только как перевод модального итальянского (r9 «She should stand» = deue stare, r60 «will be»). Это смысл, а не единообразие; не трогал.

**Отсылки к авторам.**
- EN: «as X says» 29, «relates» 20, «according to» 17, «reports» 8.
- FR: «comme le dit X» 32, «le raconte» 15, «le rapporte» 12, «selon» 13.
- Соответствуют итальянским dice / racconta / riferisce / narra. Единообразно. FR r160 «comme dit un poète» — единичный оборот без «le», допустим.

**Надписи и девизы.**
- Формат “LATIN” (“…”) / « LATIN » (« … ») соблюдён везде: нет ни одной латинской надписи прописными без перевода в скобках.
- «with the motto / avec la devise», «with an inscription / avec l'inscription» — по итальянскому (motto / lettere).

**Цвета.**

| Итальянский | Мест | EN | FR |
|---|---|---|---|
| berrettino | 9 | grey ×9 | gris / grise ×7, «gris cendré» ×2 |
| turchino | 2 | blue | bleu |
| azurro | 7 | azure | azur |
| celeste (цвет) | 3 | sky-blue | bleu céleste |
| cangiante | 8 | shot colour(s) | changeant(e) |
| incarnato | 3 | flesh-pink | incarnat |

- FR «gris cendré» (r6, r7) → «gris». Это правка: RULES И3 и решение основной сессии.
- «vicino al nero»: EN r6, r7 «close to black», r130 «verging on black» → «close to».
- FR «proche du noir» везде одинаково.

**Термины И3.12** (сверка по абзацам):
- ghirlanda — 41 абзац, везде wreath / guirlande;
- hasta — 11 абзацев, везде spear / lance; r108 «pole / hampe» — по словарю;
- cimiero — 6, везде crest / cimier;
- acconciatura — 5, везде headdress / coiffure;
- scettro — 19, везде sceptre;
- cornucopia — 12/12, везде cornucopia / corne d'abondance.
- Расхождение одно: *stocco* — см. вопрос 5.
- ignudo: EN naked — 45, nude — 2 (только r18, о Грациях) → naked.

## 4. Типографика

**EN:**
- Орфография британская, без исключений в тексте статей:
  - colour 111 (color — только в цитате итальянского «color perso»), honour 29, armour, vigour, splendour, rigour, valour, ardour, neighbour 5;
  - centre, theatre, sceptre 20, grey 15, plough, offence, pretence, marvellous, skilfully;
  - practice (сущ.) / practise (глаг.) — верно;
  - **-ise:** recognised 9, recognise 2, characterised, symbolised. **-ize нет ни одного** → -ise оставлено как норма.
- Мелкие расхождения (правки):
  - toward 4 места в тексте против towards 34 → towards;
  - judgment 1 против judgement 5 → judgement;
  - «Book 44 / Book 6» с прописной (r28, r29) против 60 мест «book N»;
  - «Canto 3» ×3 (r29) → строчная, как book и chapter.
- Кавычки:
  - в тексте только “ ” и ‘ ’, баланс сходится во всех строках;
  - **в пометах 10 мест с « »** (r39, r45 ×2, r76, r103 ×2, r106, r109, r116, r134) → “ ”;
  - r100, «Новые термины» — прямые "Poetica" → “ ”.
- Апостроф: прямой ' — 58, типографский ’ — 4 (r71, r75, r89 ×2) → прямой.
- Тире: только « — » с пробелами; нет ни « – », ни « - ».

**FR:**
- Прямых кавычек 0, типографских апострофов 0, коротких тире 0. Длинное тире с обычными пробелами, NBSP перед тире нет.
- NBSP перед : ; ! ? и внутри « » — нарушений в тексте статей нет. Нарушения есть только в пометах:
  - r39: «tempo d'horologio»: и « balancier d'horloge » — обычные пробелы;
  - r116: « ; » ×2 с обычным пробелом.
- «chap. N» в 4 статьях (r42 ×2, r165, r167 ×2, r168) против «chapitre N» — 20 мест → chapitre. В EN везде chapter; «ch. 26» в r51 — цитата искажённого оригинала, оставлено.
- «les Anciens» с прописной — 6 мест (r35, r42, r60 ×2, r134, r169), «les anciens» — 31 место, EN везде ancients → строчная. Прописная остаётся в названии r111 «Concorde des Anciens» (titles).
- Заголовки § без акцентов (Authorité, Clemence, Connoissance, Comedie, Colerique, Melancolique, Consideration, Desir, Detraction, Desespoir, Beatitudes, Des quatre Elemens) — по решению основной сессии, только в `#` и `§`. В тексте статей таких форм нет: проверено по корням connoiss-, authorit-, -oist- и т. п.

## 5. Пометы и служебные разделы

- Во всех 334 файлах ровно два раздела: `## Сомнительные места` и `## Новые термины`.
- Номера `[?N]` в тексте и в пометах совпадают, нумерация сплошная, повторов нет.
- Каждый `[?]` итальянского покрыт.
- Формат помет: FR — 38 помет `- [?N] « … » :`, все в одном формате; EN — 28 `“…”` и 10 `«…»` (правки выше).
- Для основной сессии, не в правках:
  - **fr/r46: раздел «Новые термины» пуст** (нет даже «нет»). Правка через «было => стало» невозможна: нужен перевод строки.
  - fr/r45: «- нет» — основная сессия приводит сама.
  - Строки «Новых терминов» без третьего поля (пояснения): EN r81, r90 ×2, r95; FR r56 ×2, r86, r88 ×3, r89 ×2, r125, r126, r127 ×2, r131. На перенос в словарь не влияет, но формат `italiano = english = пояснение` не выдержан.
- **Противоречий между «Новыми терминами» и словарём нет**, кроме случаев из вопросов 4 и 6. Gioseffo = Joseph в r88 уже есть в словаре как «Gioseffo (patriarca)». «scoglio» в FR: rocher (r39) / écueil (r169) — по контексту, допустимо.

## 6. Сводка правок `sweep1_fixes.txt`

| Тип | EN | FR |
|---|---|---|
| Имена: Saint, Notre-Seigneur | 9 | 4 |
| Названия сочинений (Moralia, Stilicho, Letters from Pontus) | 2 (+1 в строке Saint) | 1 |
| Формулы: цвета, руки, naked, «close to black» | 3 | 5 |
| Орфография: towards, judgement | 5 | — |
| Строчные: book, canto, anciens | 5 | 6 |
| chapitre вместо chap. | — | 5 |
| Кавычки и апострофы | 15 | — |
| NBSP, пунктуация | — | 5 |
| **Итого** | **39** | **26** |

Правка r42 EN «And St Gregory in the Morals» → «And Saint Gregory in the Moralia» — одна строка на два типа.

---

## Вопросы владельцу

1. **FR: «on la peint» или «on la représente» (≈ 58 формульных мест).**
   - RULES И3.11 требует « on la (le) représente », « est représentée ». В корпусе 65 форм с «peindre» в 42 статьях против 76 с «représenter»; часто обе формы в одной статье.
   - EN везде «is depicted», так что французский расходится с правилом и с английским.
   - Из 65 оставить надо около 11 мест буквальной живописи и цитат: r12 [2] «ce vêtement est peint de feuillages», щиты (r33 [3], r55 [2], r103 [3], r138 [9]), «Comme elle(s) est (sont) peinte(s) à Florence / dans la salle» (r33 [2], r34 [2], r39 [2]), r71 [2], r74 [2], стих r134 [11]. Ещё r60 [6], [10] «Les Anciens la peignaient» — прошедшее время, по смыслу можно оставить.
   - **Предложение:** основная сессия заменяет формульные «On la/le peint» → «On la/le représente», «on peint X» → «on représente X», «se peint» → «se représente» в остальных ≈ 50 местах. Список всех 70 вхождений с абзацами можно получить регэкспом `(?i)\bon (la |le |les |l')?peint\b|est peinte?\b|se peint\b` по fr/r1–r170.
   - Альтернатива: признать «peindre» допустимым синонимом (Ripa сам пишет *dipingere*, у Бодуэна «on la peint») и дописать это в RULES И3.11. Тогда правки не нужны.
2. **Американская орфография в EN-названиях `titles_1603.tsv`.**
   - В r1–r170: r23 «Love of One's Neighbor», r22 «Love toward God», r145 «Desire toward God». В тексте статей neighbour и towards.
   - Дальше по корпусу: r196 Favor, r254 Vigor, r264–r266 Judgment, r276 и r291 Honor(s), r296 Honor, r542 Rigor, r593 Labors, r625 Valor.
   - RULES И2.4 требует британскую орфографию. Предлагаю поправить колонку en: Neighbour, towards, Favour, Vigour, Judgement, Honour(s), Rigour, Labours, Valour. После этого заголовки r22, r23, r145 пересобрать.
3. **FR-названия без акцентов** (Desir envers Dieu, Desespoir, Connoissance …) — уже в `_work/enfr/owner_questions.txt`, не дублирую.
4. **Aurora или Dawn (EN).**
   - Словарь: Aurora = Aurora. Название r76 по titles — «Chariot of Dawn»; в тексте r76 и r78 — Dawn (олицетворение); в стихе r46 — Aurora.
   - Предлагаю: богиня-олицетворение в EN — Dawn, в согласии с названием, и в словарь добавить «Aurora (in Ripa's titles and descriptions) = Dawn». Либо переименовать r76 в «Chariot of Aurora».
5. ***stocco*: rapier (RULES И3.12) или estoc (словарь).** EN r149 [2] и [5] — «estoc» по словарю; FR estoc. Если RULES важнее словаря (как в случае с berrettino), в EN нужно «rapier» в 2 местах. Учтите, что у Рипы клинок «колет и режет с обеих сторон», а rapier обычно колющий.
6. ***De gradibus superbiae* (r141).**
   - В словаре EN «On the Steps of Humility and Pride», FR «Des degrés de l'orgueil» — разный объём названия.
   - В тексте: EN «On the Steps of Pride», FR «dans son livre sur les degrés de l'orgueil» (описательно).
   - Предлагаю в словаре EN → «On the Steps of Pride» (Рипа цитирует только *superbiae*), а во FR-тексте → «dans son livre Des degrés de l'orgueil».
7. **Чистка словаря** (для основной сессии):
   - «S. Gio: Grisostomo = St John Chrysostom» и «Girolamo = St Jerome» → Saint (как S. Agostino и S. Girolamo);
   - «Christo Signor Nostro» FR «Christ Notre Seigneur» и «Christo N. S.» FR «le Christ Notre-Seigneur» → единая форма «le Christ Notre-Seigneur»;
   - строка «Paolo IV, Pio V, Sisto V» повторена трижды.
