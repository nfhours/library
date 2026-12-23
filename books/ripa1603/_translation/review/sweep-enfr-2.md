# Сквозная проверка единообразия EN/FR, r171–r346 (b06–b10), проход 2

Проверяющий: Opus. Дата: 2026-12-23.
Объём: 167 статей × 2 языка (id из `batches.json` b06–b10; r184, r188, r191, r204, r209, r210, r242, r249, r345 в партиях отсутствуют). Сравнение — со всем корпусом r1–r346 (334 статьи), r1–r170 уже выверены (`sweep-enfr-1.md`); решения прохода 1 и «Решения основной сессии» из `PROMPT_REVIEW_ENFR.md` применены как норма.
Метод: Python по телу статьи (абзацы `[N]`, отдельно служебные разделы), с привязкой абзацев к `_work/enfr/bNN/pK/src/<id>.md` (1119 абзацев, 281 заголовок §, 111 цитат ¶). Найденное дочитано вручную.
Правки: `_work/enfr/sweep2_fixes.txt` — **99 строк (EN 36, FR 63)**. Каждое «было» проверено скриптом: в своём файле встречается ровно один раз, и все правки применимы последовательно (ни одна не ломает уникальность следующей). NBSP во французском — настоящие U+00A0.

---

## 1. Названия статей и заголовки §

- **Строка `#` и `[1] §…`** сравнены с `_work/enfr/bNN/titles.tsv` (во всех партиях одинаковый; EN — english, FR — français).
  - `§` в [1] совпадает с таблицей во всех 334 файлах.
  - **Строка `#` FR расходится с таблицей в двух файлах** (правок не предлагаю, только сообщаю; `build_tr.py --check` должен это ловить):
    - fr/r252: `# r252 Furor poetico – Fureur poétique`, в таблице и в `§` — «Fureur Poëtique»;
    - fr/r317: `# r317 Impietà – Impiété`, в таблице и в `§` — «Impieté».
- **Остаток печатного заголовка** (правило 8) — в r187, r190, r198, r208, r272, r311 (EN и FR). Законно.
  - Формула «автор варианта» разнобойна: EN r190 «after Claudian», r311 «after Alciato», но r245 «from Ariosto», r343 «by Alciato»; FR r311, r343 «d'après Alciat», но r190 «Mauvaise renommée de Claudien», r245 «Fraude, de l'Arioste». → 4 правки к «after» / «d'après».
  - Медали: «on the medal of» / «sur la médaille de» (r170, r171, r173, r197, r198, r270), но EN r296 ×2 «on the Medal of» → строчная (2 правки). r109 (b03) «on the Medal of Pupienus» — то же расхождение в старой части, не правлю.
- **Повторные § внутри статьи.** Одинаковый итальянский заголовок сопоставлен по всему корпусу.
  - Расхождение одно, но крупное: **«HORA PRIMA … DVODECIMA»** в r297 (часы дня) и r298 (часы ночи) переведены по-разному: EN r297 «§The First Hour», r298 «§First hour»; FR r297 «§Heure première», r298 «§Première heure». Предложено: EN — как в r297 (с артиклем и прописными, как прочие § в EN), FR — как в r298 (естественный порядок). 12 + 12 правок, механические.
  - FR r346 [7] «§Intérêt» при [1] «§Intérêt propre» (EN оба раза Self-Interest, итальянский одинаков) → правка.
  - Варианты с медалью сохраняют старое написание названия FR («§Equité sur plusieurs médailles», «§Fecondité sur la médaille…», «§Eloquence sur la médaille…») — как r166 в старой части; оставлено.
- **Число абзацев** EN и FR = `src` во всех 334 файлах; позиции § совпадают.
- **Отсылки «Vedi …»** (8 в r171–r346): r262, r263, r288, r318, r319 — EN “…”, FR « … » ровно по titles; r229, r266, r338 (Пьерио), r237 (Erizzo), r327 (Horapollo) — авторы. Расхождений нет.

## 2. Имена и названия сочинений

**Способы:** (а) словарь — для строк типов авторы/сочинения/бог/герой/место/народ/имена/медали/термины: если итальянская форма есть в абзаце `src`, форма словаря должна быть в EN/FR того же абзаца; все промахи (≈60) разобраны, почти всё омонимы (ancora = «также», Cielo = «небо», lettere = «буквы», Luna-светило); (б) попарное сходство всех слов с прописной по корпусу (EN 38 пар, FR 60 пар), все с участием r171–r346 дочитаны; (в) счёт ключевых форм.

**Единообразно:**
- Pierio Valeriano: в r171–r346 итальянский 19 полных + 7 «il Pierio» → EN/FR 22 + 5 (три сокращения «Pier.», «Pierio Val.» раскрыты: r310 ×2, r338). Тот же принцип, что в r1–r170.
- Saint в EN: Augustine, Ambrose, Bernard, Cyprian, Gregory, James, John, Luke, Matthew, Paul, Thomas — все «Saint X»; FR «saint X» строчными. Исключение одно: EN r233 «St Thomas» → правка.
- Названия сочинений (EN / FR, мест в r171–r346): Metamorphoses / Métamorphoses 18/18, Aeneid / Énéide 14/14, Hieroglyphica / Hiéroglyphiques 13/13, Genealogy of the Gods / Généalogie des dieux 7/7, Thebaid / Thébaïde 4/4, Fasti / Fastes 4/4, Summa contra Gentiles / Somme contre les Gentils 3/3, Achilleid, Georgics, Natural History, Moralia / Morales, Inferno / Enfer, Bucolics / Bucoliques. Разница в счётах (Ethics, Republic, Epistle) — только описательные места («the Epistle to the Hebrews» / «aux Hébreux»), смысл тот же.
- Авторы в строке ¶ «/ (Автор)»: 27 разных имён, EN и FR попарно совпадают во всех абзацах, кроме r181 [4] (см. ниже). Formы = словарь (Alciato/Alciat, Silius Italicus, Statius/Stace, Martial, Lucan/Lucain, Ariosto/l'Arioste, Tasso/le Tasse, Sannazaro/Sannazar, Poliziano/Politien).
- «Secondo i Gentili» (подзаголовок) — Gentiles / Gentils (словарь, r237, r256, r257, как r44, r45, r158); в остальных местах gentili — pagans / païens. Согласно словарю.
- Sacra Scrittura / sacre lettere — Holy Scripture / l'Écriture sainte (11 мест корпуса), кроме EN r251 «the sacred writings» → правка.
- Christ: FR «le Christ Notre-Seigneur» — кроме r189 «de Christ Notre Seigneur» (без артикля и дефиса) и r299 «Christ Notre-Seigneur» → 2 правки (как r89 в проходе 1).

**Расхождения (в правках):**
- **Ignazio Danti** (епископ Алатри, родом из Перуджи) — одно лицо в r9, r173, r178.
  - FR: r9 «frère Ignazio Danti» (словарь: Ignatio Danti = Ignazio Danti), r173 «Père Fr. Ignace», «Père Ignace», r178 «frère Ignace de Pérouse». → Ignazio в r173 ×2, r178, и строка «Новых терминов» r173.
  - EN: r9 «Father Friar Ignazio Danti», r173 «Father Fr. Ignazio», r178 «Fra Ignazio» → Friar (2 правки).
- **Aurora / Dawn.** В r76, r78 олицетворение в прозе — Dawn (как в названии r76 «Chariot of Dawn»), в стихах (r46) — Aurora. В r171–r346: стихи r297 ×5 — Aurora (верно), проза r260 [2], [3] «guided by Aurora», «Aurora is said to guide» → Dawn (2 правки). Вопрос владельцу 4 прохода 1 (Aurora/Dawn) формально открыт: если владелец выберет Aurora, эти 2 правки отклоняются, а r76/r78 правятся в обратную сторону.

## 3. Повторяющиеся формулы

**«Кто изображён».** Проверены первые слова всех 280 абзацев после §.
- Donna → A woman / Une femme (≈120, с прилагательными «A beautiful/robust/corpulent woman» / «Une femme …»), Huomo → A man / Un homme, Huomo vecchio → An old man / Un vieillard, Giouane (муж.) → A young man / Un jeune homme (14), Giouane (жен.) → A girl / Une jeune fille (r171, r181, r194, r205), Giouanetta → A young girl / Une jeune fille (r180 ×2, r281, r283, r334), Giouinetto → A youth / Un adolescent (r338), Fanciullo → A boy / Un jeune garçon (r268), Fanciulla → A girl / Une fillette (часы r297/r298, 22), Fanciullette → Three little girls / Trois fillettes (r284), Vecchio/Vecchia → An old man / Un vieillard, An old woman / Une vieille femme, Matrona → A matron / Une matrone, Donzella → A maiden / Une demoiselle (r173), Vergine → A virgin / Une vierge (r199), Verginella → A young maiden / Une jeune vierge (r333, как r4).
- **Расхождений нет.** «This is» в начале — только r315 [2], где так у Рипы («QVESTA è vna delle…»).

**«vestita di…».** В `src` r171–r346 134 вхождения vestit-; EN dressed 125 + clothed 5 + clad 1, FR vêtu- 131. Остальное — законно: стихи (r192, r200, r211), «il vestito» = «одежда» (r190, r309, r335), «il lupo vestito di pelle» (r299, clothed). Единообразно.

**Изображение.**
- EN: depicted 127, represented 35, described 27; painted 19 — только буквальная живопись (щиты r183, r196, r229, r230, r251, r289, r296; ткань r190, r255, r320, r322, r323; «As painted in the Vatican Library» r174; стих r200). **EN единообразен.**
- FR: représent- 139 мест. **Формульные peindre/dépeindre остались в 12 местах** → 12 правок: r171 [28] «nous peindrons Amphion» (dipingeremo), r193 [4] и r194 [3] «On la dépeint jeune», r195 [6] «on dépeint au-dessus de la tête», r205 [3] «On la peint jeune», r211 [4] «On peint les fleuves couchés», r212 [7] «On peut aussi peindre cette figure», r213 [3], [5], [6], r233 [2] «Elle est dépeinte aveugle», r246 [5] «Elle est dépeinte ailée».
- Оставлены по правилу прохода 1 (буквальная живопись, стихи, автор-описатель, прошедшее время о древних): щиты и ткани (как в EN), r200 [4] стих «on peigne», r182 [2] «Ainsi la dépeint Ovide», r211 [9], [12] «Virgile le dépeint», r227 [13] «Telle que la peint Boèce», r227 [5] «peinte par Cicéron et par Macrobe», r233 [2] «Ainsi la dépeint Doni», r240 [2] «dépeint par Alciat», r245 [2] «Dante peint», r346 [8] «le dépeint Girolamo Maffei … peintre», r195 [8] и r196 [2] «ils le dépeignaient» (dipingeuano, о древних — как r60 «Les anciens la peignaient»), r213 [2] «le Pô a été peint … par Probus», r253 [2] «on le voit peint en de nombreux endroits», r225 [7] «tel qu'il est peint dans les obsèques de Michel-Ange».
- Формула «Come dipinta in/nella …» (о росписи): FR r33, r34, r39 «Comme elle(s) est (sont) peinte(s)», но r115 (b04) и r174 «Comme peinte». → правка r174; r115 только сообщаю. «Come depinto da [автор]» переводится по-разному и в старой части («Telle que …», «Tel que …», «Comme peint par …» r178) — смысловых потерь нет, не трогаю.

**Руки.**
- В `src` r171–r346: «nella (man) destra/sinistra» 107, «con la (man) destra/sinistra» 107; FR «dans la …» 135, «de la …» 75.
- FR «de la» при *nella* — 2 места: r243 [5] «tient de la main droite un rameau» (nella destra mano), r290 [2] «et de la gauche un crabe» (nella sinistra) → «dans la» (2 правки). Остальные 30 «tient de la main…» сверены с итальянским: везде *con la*.
- EN «in her right hand» и при *con la* — допускалось в проходе 1, не трогаю.

**Время.** «will hold / let her / tiendra / portera» в описаниях фигур — 0 (r274 «will carry» — стих, r307 «let her» — цитата итальянского в помете).

**Отсылки к авторам.** EN: «as X says» 33, «relates» 8, «writes» 4, «according to» 8, «reports» 1; FR: «comme le dit X» 29 (+8 «comme le dit» без имени после), «comme le raconte» 10, «comme le rapporte» 3, «comme l'écrit» 4, «selon» 4. Формы без «le» («comme dit X») — 0. Единообразно.

**Цвета** (по словарю):
- berrettino в r171–r346 нет; bertino (r299) — grey (EN), как правило.
- turchino 3 → blue / bleu; azzurro 1 → azure / azur; cangiante 10 → shot colour(s) / changeant(e); incarnato 2 → flesh-pink / incarnat; ranciato 3 → orange / orangé; ceruleo 5 → cerulean / céruléen; paonazzo r298 → violet / violet.
- tanè (r220, r222, r322) → tawny / tanné, lionato (r229 ×3, r298 ×2) → tawny / fauve — по словарю. Замечание: в EN tanè и lionato совпадают (tawny), во FR различаются; так в словаре, оставлено.

**Термины И3.12:** ghirlanda 24 — wreath / guirlande (r218 «ghirlandato» — garlanded / enguirlandé); hasta 19 — spear / lance; cimiero 11 — crest / cimier; acconciatura 7 — headdress / coiffure (4 раза EN «hair» — там «acconciatura de' capelli»); scettro 18 — sceptre; stocco 1 (r171) — estoc / estoc, как r149 (вопрос 5 прохода 1 открыт); breue — scroll / cartouche (r279, r291), r286 «brevet» (документ) — по словарю; corona di fiori — wreath / couronne de fleurs.
- spada ignuda: EN bare sword 13, drawn sword 2 (r231, r239) → bare (2 правки); FR везде «épée nue».

## 4. Типографика

**EN:**
- Британская орфография в тексте статей без исключений: colour(s), favour, labour, neighbour, valour, vigour, rigour, splendour, armour, odour, vapours, humour; centre, sceptre, metre, sepulchres; defence, offence; plough; traveller, marvellous; skilful; -ise (ни одного -ize, кроме prize/seize/size).
  - judgement 5 : judgment 2 (r264 ×2) → judgement (2 правки). Названия r264–r266 «Judgment» — из titles, не трогаются (см. вопрос 1).
  - towards — везде, toward 0. book / chapter / canto — строчными везде.
- Прописные: ancients 35, Ancients 0. God 41 (христ.), god 6 (языческие, стихи) — верно. **Heaven** с прописной 16 мест: христианское небо (r274, r282, r283, стих r183) — допустимо, как r126, r162; но r297 ×6 (ворота неба у Ор, «middle of Heaven» в астрономии) → строчная (6 правок, RULES И2.8).
- Кавычки в тексте статей: только “ ” и ‘ ’; ни одной « » и прямых ".
- **Пометы и «Новые термины» с « » — 22 строки в 21 статье** (r175, r176, r181, r182, r203, r206, r208, r217, r219, r220, r223, r227, r228 ×2, r229, r233, r237, r238, r240, r243, r265); в старой части проход 1 привёл их к “ ”. Это больше 15 мест — в правки не включено. **Предложение:** основная сессия механически заменяет в служебных разделах en/r171–r346 `«` → `“`, `»` → `”` (регэксп `«([^»]*)»` → `“\1”`, только ниже строки `## Сомнительные места`; в en/ эти знаки встречаются только там).
- Типографский апостроф ’ — 3 места в пометах (r199 ×2, r200) → прямой (3 правки). r289 ‘cross-piece’ — вложенные кавычки толкования, верно.
- Тире — только « — ». Двойных пробелов, «...», « – », « - » нет.

**FR:**
- Прямых кавычек, ’, «–», “ ” — 0. NBSP перед : ; ! ? и внутри « » — нарушений 0 (ни в тексте, ни в пометах r171–r346).
- **«les Anciens» с прописной — 13 мест** (r171 ×3, r175 ×2, r310, r320, r321, r327 ×2, r334 ×2, r336) против 33 «anciens» → строчная (13 правок, как в проходе 1).
- **«chap. N» — 13 мест** (r199 ×7, r200 ×2, r233, r297 ×3) против 15 «chapitre N» → chapitre (13 правок, как в проходе 1; EN везде chapter).
- Заглавные с акцентом в тексте статей: проверены все слова на E/A/C/O/I/U без акцента, у которых в корпусе есть форма с акцентом, — нарушений нет. Безакцентные формы (Eloquence, Equité, Fecondité, Iustice, Impieté, Poëtique) — только в `#` и `§` названий, по решению основной сессии.
- r203 «par la justice —, le chien» — закрывающее тире перед запятой; допустимо, оставлено.

## 5. Цитаты ¶ и строка автора

- Число ¶ в EN и FR = `src` во всех абзацах r171–r346.
- Строка «/ (Автор)» есть в EN и FR одновременно во всех абзацах, кроме r181 [4]: FR «(Anguillara)», EN без автора. Итальянский: «come appare nella sopradetta autorità … doue dice» — ссылка на Ангвиллару из [3]; так же решено в r180 [7] обоими языками. → EN r181 добавить «/ (Anguillara)».
- r180 [7]: EN «(Ovid, translated by Anguillara)», FR «(Ovide)»; в [5] той же статьи FR «(Ovide, dans la traduction d'Anguillara)» → FR [7] как [5].
- Подписи без « / » перед скобкой — 0.

## 6. Пометы и служебные разделы

- Во всех 334 файлах ровно два раздела `## Сомнительные места` и `## Новые термины`, ни одного пустого. Номера `[?N]` в тексте и в пометах совпадают, нумерация сплошная. Помет в r171–r346: EN 64, FR 61.
- Формат помет: FR — все `- [?N] « … » :`; EN — 47 `“…”`, 16 `«…»` (см. п. 4), 1 без цитаты в начале (r298 [?3], пояснение к предыдущей помете — допустимо; так же во FR).
- Не по формату `italiano = язык = пояснение` (нет третьего поля): EN r298 ×3, r299 ×2; FR r211, r291 ×2, r296 ×2, r299 ×2. Не влияет на сборку; не правлю.
- **Пояснения по-русски в EN-«Новых терминах»**: 15 строк в r171–r346 (r181, r182, r183, r186, r192, r195, r203, r228 ×2, r244, r245, r256, r261, r265, r270) и 13 в r1–r170; во FR — 0 в новой части. RULES И6.23 требует язык перевода, но раздел читают только инструменты и основная сессия; правок не предлагаю (см. вопрос 4).
- Для основной сессии (старая часть, не правлю): fr/r45 «## Сомнительные места» всё ещё «- нет».

## 7. Сводка правок `sweep2_fixes.txt`

| Тип | EN | FR |
|---|---|---|
| Формулы: on la représente (peindre/dépeindre) | — | 12 |
| Формулы: руки (dans la), «Comme elle est peinte», bare sword | 2 | 3 |
| Заголовки §: часы r297/r298 | 12 | 12 |
| Заголовки §: after/d'après, medal, Intérêt propre | 4 | 3 |
| Имена: Saint, Ignazio/Friar, Dawn, Holy Scripture, le Christ Notre-Seigneur | 6 | 6 |
| Строка автора ¶ (Anguillara) | 1 | 1 |
| Строчные: anciens, heaven | 6 | 13 |
| chapitre вместо chap. | — | 13 |
| Орфография: judgement | 2 | — |
| Апострофы | 3 | — |
| **Итого** | **36** | **63** |

Не включено (описано выше, решает основная сессия): EN « » в служебных разделах — 22 строки, механическая замена.

---

## Вопросы владельцу

1. **Строка `#` FR в r252 и r317 не совпадает с titles** («Fureur poétique» вместо «Fureur Poëtique», «Impiété» вместо «Impieté»). Либо модернизировать сами названия (вопрос 1 в `owner_questions.txt`: Poëtique, Impieté, Irresolution, Desir…), либо привести строку `#` к таблице. Пока таблица не изменена, `#` должна быть как в таблице.
2. **Американская орфография EN-названий** (уже в `owner_questions.txt`) теперь видна в r171–r346 на деле: r196 Favor, r254 Vigor, r264–r266 Judgment, r276 и r296 Honor, r291 Honors — при британском тексте тех же статей (favour ×15, honour, vigour, judgement). Предложение прежнее: перевести колонку en на британскую (Favour, Vigour, Judgement, Honour(s)).
3. **Словарь: Ignatio.** Строка `Ignatio — — Ignace (fr: Ignace de Pérouse, évêque d'Alatri)`, внесённая из b06, противоречит строке `Ignatio Danti, Egnatio Danti = Ignazio Danti / Ignazio Danti` (то же лицо, r9). Предлагаю удалить строку «Ignatio = Ignace» или исправить на Ignazio (правки текста r173, r178 уже в файле).
4. **Язык пояснений в «Новых терминах» EN** (28 строк по корпусу по-русски). Оставить как есть (служебный раздел, в словарь идёт колонка comment, где и так есть русский) или требовать английский, как пишет RULES И6.23? Предлагаю дописать в RULES, что третье поле «Новых терминов» может быть по-русски.
5. **Bucolics / Eclogues.** В словаре две строки на одно сочинение Вергилия: «Buccolica, Egloga = Bucolics, eclogue» и «Boccolica = Eclogues (r45)». В тексте: r45 «the Eclogues», r214 и r243 «the Bucolics», отдельные эклоги — «Eclogue 2», «the 4th Eclogue». FR везде Bucoliques / Églogue. Предлагаю в EN название сборника — Eclogues (обычное английское название; «Eclogue 2» уже так), тогда правки r214, r243 (2 места) и строки словаря; или Bucolics и правка r45.
6. **Aurora / Dawn** (вопрос 4 прохода 1) — по-прежнему не решён; в этом проходе предложено Dawn в прозе r260 по образцу r76, r78.
7. **stocco** (вопрос 5 прохода 1) — в r171 снова estoc/estoc; решение распространится и сюда.
