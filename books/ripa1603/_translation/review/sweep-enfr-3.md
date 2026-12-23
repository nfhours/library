# Сквозная проверка единообразия EN/FR, r347–r447 (b11–b15), проход 3

Проверяющий: Opus. Дата: 2026-12-23.

**Объём.** 101 статья × 2 языка (id из `batches.json` b11–b15: r347–r356, r357–r373, r374–r398, r399–r411, r412–r447). Сравнение — со всем корпусом r1–r447 (435 статей).
- Решения проходов 1–2 (`sweep-enfr-1.md`, `sweep-enfr-2.md`) и «Решения основной сессии» из `PROMPT_REVIEW_ENFR.md` применены как норма.
- Названия сверены по `_work/enfr/bNN/titles.tsv`: он одинаковый во всех партиях (md5), колонки english / français. В `_text/titles_1603.tsv` для статей «=» колонки en/fr пусты.

**Метод.** Python по телу статьи (абзацы `[N]`, отдельно служебные разделы), с привязкой абзацев к `_work/enfr/bNN/pK/src/<id>.md`: 1035 абзацев, 212 заголовков §, 121 цитата ¶. Всё найденное дочитано вручную.

**Правки.** `_work/enfr/sweep3_fixes.txt` — **83 строки (EN 36, FR 47)**.
- Каждое «было» проверено скриптом: при последовательном применении всех правок отрывок встречается в своём файле ровно один раз.
- NBSP во французском — настоящие U+00A0.
- Номеров `[?N]` в «было» нет.

---

## 1. Названия статей и заголовки §

**Строка `#` и `[1] §…`** сравнены с таблицей во всех 202 файлах. Правок по названиям не предлагаю, только сообщаю.

- **Строка `#` FR не совпадает с таблицей в двух файлах** (как r252 и r317 в проходе 2):
  - fr/r386: `# r386 Mansuetudine – Mansuétude`, в таблице и в `§` — «Mansuetude»;
  - fr/r411: `# r411 America – L'Amérique`, в таблице и в `§` — «L'Amerique».
- **Точка в конце `[1] §…`** — по правилу 8 её нет, в таблице её тоже нет. Текст названия совпадает, лишняя только точка. Её надо убрать механически (основная сессия, `build_tr.py --check`).
  - EN, 14 файлов: r408 «§Europe.», r409, r410, r411, r434, r435, r436, r438, r442, r443, r444, r445, r446, r447.
  - FR, 6 файлов: r350 «§Ombrie.», r351, r352, r353, r354, r356.
- **Остаток печатного заголовка (правило 8)** — r365, r373 (EN и FR), r407 [13]. Это законно.
  - FR r365 «§Lassitude ou langueur estivale» — без запятой, а r352 и r373 «…, ou …», как в EN. → Правка.
- **Повторные § внутри статьи.** Итальянские заголовки сопоставлены по всему корпусу, переводы совпадают: месяцы в r399 и r400, музы в r424 (по три цикла), Morte, Musica, Lealtà и др.
  - FR r370 [8] и [11] «§Libéralité» при названии статьи «Liberalité». Во всём корпусе 188 повторных § старого написания идут точно по таблице, это единственное исключение. → 2 правки.
  - Точка в конце повторного § → правки: EN r442 [4], r444 [5] [9] [13], r445 [4], r407 [13] (остаток заголовка); FR r352 [6].
  - FR повторные § в старом написании (Medecine, Memoire, Merite, Necessité, Misericorde, Metaphysique, Mediocrité) — по решению основной сессии, оставлены.
- **Число абзацев** EN и FR = `src` во всех 202 файлах. Позиции § и число ¶ в каждом абзаце совпадают.
- **Отсылки «Vedi …»** (r368, r404, r406, r413) — EN “…”, FR « … » точно по таблице (Cheerfulness / Allégresse, Calamity / Calamité, The Eight Beatitudes / Les huit Beatitudes, Detraction / Detraction).
  - r390 «vedi S. Mattheo al 19» — Писание, не статья.
- **«Come dipinto/rappresentato …»** (подзаголовок о росписи):
  - r347, r369 «As represented / Comme elle(s) est (sont) représentée(s)» — верно;
  - r407 [2], r399 [71] «As depicted by» / «Tel(s) que le(s) représente…» — верно;
  - r424 [101] «As painted by … / Telles que les a peintes» — буквальная живопись, верно;
  - **FR r398 [9] «Comme peint dans la salle»** → «Comme il est peint», как r33, r34, r39, r174. Правка.

## 2. Имена и названия сочинений

**Способы проверки:**
- (а) Строки словаря типов автор / сочинения / бог / герой / место / народ / медали / астрономия: если итальянская форма есть в абзаце `src`, форма словаря должна быть в EN/FR того же абзаца. 130 промахов, все разобраны вручную. Почти всё — омонимы или законные случаи:
  - lettere = «буквы»;
  - Pierio — отец Пиерид;
  - Maria — в составе имени;
  - Tito Liuio;
  - Ecclesiastico = «церковный»;
  - Adriano V — папа, не император;
  - Gemini — фигуры Близнецов в r350, а не знак;
  - Morali в r370 — «моралисты» (так в словаре, enfr).
- (б) Попарное сходство слов с прописной по корпусу (EN 93 пары, FR 45 пар, все с участием r347–r447) — дочитаны.
- (в) Сверка «Новых терминов» r347–r447 со словарём.

**Единообразно:**
- **Pierio Valeriano.** В `src` 10 полных и 2 «il Pierio», EN/FR — так же (r364 «il Pierio» раскрыт, как в проходе 2). r424 [46] Pierio — отец Пиерид: EN Pierus (словарь), FR — см. правки.
- **Saint в EN** — все «Saint X» (около 25 мест — Anselm, Augustine, Benedict, Clare, Francis, Gregory, Jerome, John, Matthew, Paul, Peter, Thomas). FR везде «saint X» строчными.
- **Названия сочинений.** Все EN = FR = словарь, кроме перечисленных ниже:
  - Aeneid / Énéide;
  - Metamorphoses / Métamorphoses;
  - Fasti / Fastes;
  - Georgics / Géorgiques;
  - Genealogy of the Gods / Généalogie des dieux;
  - Hieroglyphica / Hiéroglyphiques;
  - Natural History / Histoire naturelle;
  - Thebaid / Thébaïde;
  - Art of Love / Art d'aimer;
  - Physiognomy / Physiognomonie;
  - Meteorology / Météorologiques;
  - Punic War / Guerre punique;
  - Universal Relations / Relations universelles;
  - On Rural Affairs / Économie rurale (r400 ×5).
- **Строка автора после ¶** («/ (Автор)»). Есть в EN и FR одновременно во всех абзацах. 38 разных пар, все = словарь, кроме трёх случаев ниже.
- **Христос и Писание:** «le Christ Notre-Seigneur» (r349, r366), «l'Écriture sainte» (r406, r412). FR «Notre Seigneur» без дефиса — 0.
- **Поправки ранних решений соблюдены:**
  - Aurora / Dawn — в r347–r447 нет;
  - Ignazio — нет;
  - Moralia — нет;
  - nude 0, drawn sword 0, gris cendré 0;
  - «verging on black» (r399) = *che tiri al negro*, а не *vicino al nero* — как r63, r298, FR «tirant sur le noir»; не трогаю.

**Расхождения (в правках):**
- **EN «St X» — 5 мест:** r358 «church of St Peter», r390 «See St Matthew», r398 «St Thomas», «St Paul» ×2 (включая строку автора «(St Paul)»).
  - r399 «St George's mushrooms» (prugnoli) — это английское название гриба, оставлено.
- **EN r357** «On Agriculture» для *de re rustica* → On Rural Affairs (словарь, r400 ×5).
  - r400 [27] «On Agriculture» = *de Agricoltura* у Колумеллы — другое итальянское название, оставлено.
- **EN r430 «the Praises of Stilicho»** → «In Praise of Stilicho», как r16 и r42 (решение прохода 1), и строка «Новых терминов». См. вопрос 2.
- **EN r400 [40] «all the sacred writings»** → «throughout Holy Scripture» (как r251 в проходе 2). FR той же фразы «toutes les Écritures saintes» → «toute l'Écriture sainte».
- **FR r424 [28] «l'Art poétique»** → «la Poétique». Это словарь «Poetica (Horatio)» FR = Poétique, так же в r100 и r261.
  - В EN Horace — «Art of Poetry» (r100, r424), но **r261 — «the Poetics»** (старая часть, не правлю, сообщаю).
- **FR r424 «Piérus»** (текст и «Новые термины») → Piéros (словарь: Pierio, padre delle Pieridi).
- **FR r351 «au quatrième livre des Argonautes»** → «des Argonautiques» (сочинение; EN Argonautica; помета FR r420 «auteur des Argonautiques»). Та же правка — в «Новых терминах» r351.
- **FR r423 «Eunome» ×2 + «Новые термины»** → Eunomos (словарь Eunomio: Eunomus / Eunomos).
- **Строка автора:**
  - FR r420 «(L'Arioste)» → «(l'Arioste)»: в корпусе 6 мест со строчной;
  - FR r350 [9] «(Francesco Mauro de Spello)» → «(Francesco Mauro)», как [19] той же статьи и EN.
- **Не правлю, отмечаю:**
  - словарь даёт Euripe = Euippe / Euippé, но текст r424 по правилу 4 оставляет напечатанное «Euripe» с пометой [?7] (как RU «Эврипа»). Колонки en/fr словаря расходятся с правилом — см. вопрос 3;
  - FR r352 «Pétrarque» при EN «Francesco Petrarch» — в итальянском «Francesco Petrarca»; по смыслу верно, не трогаю.

## 3. Повторяющиеся формулы

**«Кто изображён».** Проверены первые слова всех (около 90) абзацев фигур после §. Все по таблице И3.9:
- Donna → A woman / Une femme;
- Donna giouane → A young woman / Une jeune femme;
- Giouane (жен., r377 [13], r389) → A girl / Une jeune fille;
- Giouane (муж., r390, r399, r400) → A young man / Un jeune homme;
- Giouanetta → A young girl / Une jeune fille (r370, r437, r441);
- Fanciulla → A girl / Une fillette (r436, r439);
- Vecchio/Vecchia → An old man / Un vieillard, An old woman / Une vieille femme;
- Matrona → A matron / Une matrone (r378);
- Donzella → A maiden / Une demoiselle (r424).

«This is» в начале описания нет (r360 [9], r372 [8], r437 [4] — не описания фигур). **Расхождений нет.**

**«vestita di…».** В `src` 84 вхождения vestit-, EN dressed/clothed/clad 94, FR vêtu- 92 (сверх итальянского — описательные места). Единообразно.

**Изображение.**
- EN: depicted 108, represented 43. Painted 12 — только о буквальной живописи (щит r348, ткань r352, овал r381, роспись r398 [9], r424 [81] и [101], r407 [8] и [18], r412 [6] и [8] — живописец Камилло, стихи r436, r439). **Единообразно.**
- FR: représent- 151. Формульные peindre/dépeindre/«on la peint/fait» — **0**. Оставшиеся peindre — буквальная живопись (r348, r381, r407 [18] «peignaient» о египтянах, r412 [8] «il lui peignit», r437 [4] «est peinte en maints endroits», как r253) — по правилу прохода 1.
- «Si fà à questa prouincia la ghirlanda» (r357 [7]) — FR «On fait à cette province une guirlande», EN «The wreath … is made of flax». Это не формула изображения, оставлено.

**Руки.**
- В `src`: «nella …» 38, «con la …» 125. FR «dans la …» 66, «de la …» 91.
- Все «de la» сверх «con la» дочитаны: *dalla sinistra mano* (r388, r445), *con li diti della mano destra* (r397), *il dito indice della sinistra* (r408, r424), стих r374. **Ни одного «de la» при *nella*.**

**Время.**
- EN «will hold / let her» в описаниях фигур — 0: «will be said», «let it fall» и т. п. — не описания.
- FR будущее в описании — одно место: **r400 [17] «il y aura une vache»** (*vi sia*, EN «there is») → «il y a». Остальное — стихи и рассуждения автора.

**Отсылки к авторам.** FR: «comme le dit» 30, «le raconte» 25, «le rapporte» 9, «le montre» 7, «l'écrit» 3, «l'atteste» 3; форм без «le» — 0. Единообразно, как в r1–r346.

**Цвета** (по словарю):
- berrettino 2, bertino 2 → grey / gris;
- turchino → blue / bleu;
- azzurro 9 → azure / azur;
- incarnato 3 → flesh-pink / incarnat;
- lionato → tawny / fauve;
- ranciato → orange / orangé;
- paonazzo → violet;
- ceruleo → cerulean / céruléen;
- verderame → verdigris / vert-de-gris.

Расхождение одно: *carnagione fosca* — FR r353, r411, r438 «carnation sombre», а **r433 «au teint brun»** → правка («de carnation sombre», как r353).

**Термины И3.12:**
- ghirlanda — 65, везде wreath / guirlande;
- hasta — 9, spear / lance (r356 «arme d'asta» — древковое оружие, по смыслу);
- cimiero — 4, crest / cimier;
- acconciatura — 10, headdress / coiffure;
- scettro — 23, sceptre;
- cornucopia — 17, cornucopia / corne d'abondance;
- stocco — 2 (r377), estoc / estoc (вопрос 5 прохода 1 открыт);
- **facella** — EN torch везде; FR flambeau по словарю (r383 и 18 мест старой части), но **r424 [38] и [103] «torche»** → flambeau (2 правки).

## 4. Типографика

**EN:**
- Британская орфография без исключений (colour, honour, vigour, neighbour, favour; -ise; color/honor/-ize — 0, vigorous — норма). judgement / Book / Chapter / Canto — 0 нарушений.
- **toward — 3 места** (r370, r417, r423) → towards.
- **Прописные:**
  - r360 «this Province» ×6 и «that City» при 79 местах «province» в корпусе и FR «cette province» в той же статье → строчные (7 правок);
  - r411 «the Ancient Writers», «modern Historians» → строчные;
  - r444 «antiquity of Houses», r408 «Princes of the World» → строчные;
  - r399 [4] «into Hours, Days, Months and Years» (в той же фразе дальше «the hours … the day») → строчные;
  - r349 «Christ Our Lord» → «our» (19 мест «Christ our Lord» против 1).
  - Heaven — только r370 (христианское небо, допустимо, как в проходе 2).
  - **Не правлю.** Religion (r381, r408, r412), Music (r423, 7 мест, это олицетворение статьи), Mercy (r406), Death, Liberty — FR в тех же местах тоже с прописной. Переводчики последовательно отделили олицетворение от понятия, а граница смысловая. Sun / Soleil с прописной (EN 31, FR 29) — так и в старой части (EN 20 строчных); общего правила нет, оставлено.
- **Кавычки:**
  - в тексте статей только “ ” и ‘ ’ (одна ‘…’ в r410 — толкование слова);
  - **« » в служебных разделах — 4 строки:** пометы r371, r372 и русские пояснения «Новых терминов» r347, r397 → “ ” (4 правки, по образцу прохода 2).
- **Типографский апостроф ’ — 27 мест в 11 статьях** (r351 ×3, r352 ×3, r359, r377 ×2, r380 ×6, r383 ×2, r385 ×2, r388, r390 ×2, r391 ×3, r397 ×2). Прямой ' — 61 место. В r1–r346 ’ остался один (r89). Это больше 15 мест, в правки не включено. **Предложение:** основная сессия механически заменяет в en/r347–r447 `’` → `'` во всём файле. Закрывающую ‘…’ трогать не нужно: в r347–r447 одна пара ‘ ’ (r410), и её ’ стоит после слова перед запятой. Поэтому замену делать регэкспом `(?<=\w)’(?=\w|s\b|\s)` и проверить r410 глазами; или просто заменить все ’, кроме r410 [8]. Заодно en/r89 (1 место).
- Многоточие: r352 помета «there ... are found» → «…» (в корпусе 12 «…», «...» только r51). Правка.
- Тире «—» с пробелами. « – » — только в пометах r421 (EN и FR «vento – spauento», пара рифм) и FR r391 [?2] — допустимо, не трогаю.

**FR:**
- Прямых кавычек, ’ — 0. NBSP перед : ; ! ? и внутри « » в тексте статей — нарушений 0. Заглавные с акцентом — нарушений 0 («Eneide» в r424 [?] — итальянская цитата).
- **«les Anciens» с прописной — 3 места** (r357 ×2, r359) против 40 «anciens» → строчная.
- **«chap. N» — 7 мест** (r357 ×2, r358, r378 ×2, r380, r382) против 22 «chapitre» → chapitre.
- r378 «2.2.q.136, art. 5» → «2.2, question 136, article 5», как EN той же статьи и большинство мест корпуса.
- r408 «princes du Monde» → «monde». «Monde» с прописной в r407 — олицетворение статьи, верно.
- **NBSP в пометах — 13 строк без NBSP** внутри « » и перед «:» (r424 [?1]–[?10], r427, r430, r433). В «Новых терминах» — r360 « mère Bérécynthienne », r361 « tempes ». → 15 правок.

**Пробел перед `[?N]`.** В обоих языках смешано и в старой части: EN 37 с пробелом / 64 без, FR 44 / 54. В новой части EN 76 / 12, FR 34 / 49. Правила нет, не трогаю. Если нужно единообразие — см. вопрос 4.

## 5. Цитаты ¶

- Число ¶ = `src` во всех абзацах.
- Перед ¶ двоеточие везде, кроме r356 [5] (EN и FR «but that ¶he trusted» / «mais que ¶il»): цитата внутри фразы у самого Рипы. Допустимо.
- Пробела после ¶ нет нигде.
- Строка автора есть в EN и FR одновременно, формы по словарю (см. п. 2).

## 6. Пометы и служебные разделы

- Во всех 202 файлах ровно два раздела `## Сомнительные места` и `## Новые термины`, пустых нет, «- нет» нет.
- Номера `[?N]` в тексте и в пометах совпадают, нумерация сплошная. Каждый `[?]` из `src` покрыт. Помет: EN 88, FR 83.
- **Формат:**
  - EN: 86 `- [?N] “…”:`, 2 с « » (правки выше);
  - FR: 69 `- [?N] « … » :`, 13 без NBSP (правки выше), 1 с уточнением в скобках (r378 [?1] « tempata » (« attempata » …) :) — допустимо.
- Без третьего поля в «Новых терминах»: EN r350, r352, r353 ×4, r360, r361, r362, r363; FR r352, r353 ×4, r359, r383, r399, r446 ×3. На сборку не влияет, не правлю.
- **Пояснения по-русски в EN-«Новых терминах»: 48 строк в 15 статьях** (r347–r349, r357–r359, r377, r385, r387, r390–r392, r395–r397); во FR — 0. Вопрос 4 прохода 2 по-прежнему открыт.
- «Новые термины» и словарь. Расхождения после правок: только Euripe (вопрос 3) и Morali (r370 «moral philosophers / moralistes» — в словаре это отдельная строка enfr «Morali (de'Morali)», верно). Нормализованные формы словаря (Genoese territory, Janigenae, Tuscus, Ordelaffi, Carraresi, Caminesi, Énètes) в тексте те же.

## 7. Сводка правок `sweep3_fixes.txt`

| Тип | EN | FR |
|---|---|---|
| Заголовки § (точка в конце повторного §, Liberalité, запятая в остатке) | 6 | 4 |
| Формулы: «Comme il est peint», настоящее время, carnation sombre, flambeau | — | 5 |
| Имена: Saint, Piéros, Eunomos, строка автора (l'Arioste, Francesco Mauro, Saint Paul) | 5 | 7 |
| Сочинения: On Rural Affairs, In Praise of Stilicho, Poétique, Argonautiques, Holy Scripture / Écriture sainte | 4 | 4 |
| Строчные: province, city, ancients, historians, houses, princes, hours…, our Lord, anciens, monde | 13 | 4 |
| towards | 3 | — |
| chapitre, question/article | — | 8 |
| Кавычки « » → “ ” в служебных разделах, многоточие | 5 | — |
| NBSP в пометах и «Новых терминах» | — | 15 |
| **Итого** | **36** | **47** |

**Не включено в правки** (описано выше, решает основная сессия):
- точка в `[1] §` — EN 14, FR 6 файлов;
- строка `#` FR r386, r411;
- EN ’ → ' — 27 мест, механическая замена.

Старая часть, только сообщаю: EN r261 Horace «the Poetics» (r100, r424 — «Art of Poetry»); en/r89 — один ’.

---

## Вопросы владельцу

1. **Строка `#` FR r386 и r411** («Mansuétude», «L'Amérique» при таблице «Mansuetude», «L'Amerique»). Вопрос тот же, что о r252 и r317 в проходе 2: модернизировать таблицу или привести `#` к таблице.
2. **Словарь: две строки на «Похвалу Стилихону».**
   - `Stilicon. laudem = In Praise of Stilicho / Éloge de Stilicon` (ripa1603, r16);
   - `Laudi di Stilicone = Praises of Stilicho` (enfr, из r430).
   - В тексте после правки везде In Praise of Stilicho. Предлагаю в строке enfr исправить en на «In Praise of Stilicho».
3. **Euripe / Euippe.** Словарь даёт en Euippe, fr Euippé. Текст r424 по правилу 4 и как RU («Эврипа») оставляет напечатанное «Euripe» с пометой.
   - Предлагаю в словаре en/fr → «Euripe (as printed; Ovid: Euippe)».
   - Либо, если нужно исправленное имя, — правка текста EN/FR r424 [46] и пометы [?7].
4. **Пробел перед `[?N]`.** Смешано во всём корпусе (EN 113 с пробелом / 76 без, FR 78 / 103). Сайт показывает помету значком «°», поэтому пробел, вероятно, лишний («word°»). Если владелец хочет единообразия, это механическая замена `\s+\[\?` → `[?` по всем en/fr. Иначе оставить.
5. **Прописные у олицетворений, совпадающих с понятием** (Music в r423, Mercy в r406, Religion в r381, r408, r412; Sun / Soleil). EN и FR согласованы между собой, но общего правила для «Sun / Soleil» и для понятий вне своей статьи нет. Предлагаю дописать в RULES И2.8: Soleil / Sun, Lune / Moon — с прописной, когда это светило в астрономическом смысле. Тогда текущее состояние законно.
6. Открытые вопросы проходов 1–2 касаются и этой части: stocco (r377 «estoc»), язык пояснений в EN-«Новых терминах» (48 строк по-русски в r347–r447), американская орфография EN-названий в таблице (в r347–r447 таких названий нет).
